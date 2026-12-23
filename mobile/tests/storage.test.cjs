// Node 24: node --test tests/storage.test.cjs
// Exercise production TS against a disposable SQLite file, memory-only photo
// storage and Node AES-GCM. This does not exercise native Expo bindings.
const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes, createCipheriv, createDecipheriv } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const ts = require('typescript');

function source(name, bindings = {}) {
  const file = path.join(__dirname, '../src', name + '.ts');
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  new Function('exports', 'require', js)(exports, (id) => {
    assert.ok(Object.hasOwn(bindings, id), 'Missing test binding for ' + id);
    return bindings[id];
  });
  return exports;
}

const model = source('model');

function database(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'naap-storage-'));
  let db;
  t.after(() => {
    db?.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const open = () => {
    db?.close();
    db = new DatabaseSync(path.join(dir, 'naap.db'));
    const adapter = {
      execSync: (sql) => db.exec(sql),
      runSync: (sql, ...args) => db.prepare(sql).run(...args),
      getFirstSync: (sql, ...args) => db.prepare(sql).get(...args),
      getAllSync: (sql, ...args) => db.prepare(sql).all(...args),
      withTransactionSync(fn) {
        db.exec('BEGIN');
        try {
          fn();
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      },
    };
    return source('store', { 'expo-sqlite': { openDatabaseSync: () => adapter }, './model': model });
  };
  return { open, sql: () => db };
}

function fixture(initial) {
  const customerId = 'one';
  const fit = {
    id: 'original',
    customerId,
    date: '2026-01-01',
    values: { length: 174, neck: 61 },
    styles: ['کالر'],
    notes: 'سادہ',
    photos: ['front.jpg'],
  };
  return {
    ...initial,
    shop: 'گل ٹیلرز',
    customers: [customerId, 'two'].map((id, i) => ({
      id,
      name: ['علی', 'عمر'][i],
      phone: '03000000000',
      family: 'گل',
    })),
    fits: [{ ...fit, id: 'updated', values: { length: 175 } }, fit],
    draft: { ...fit, id: 'draft', field: 1, photos: ['front.jpg', 'back.jpg'] },
    orders: [
      {
        id: 'order',
        customerId,
        fitId: fit.id,
        qty: 1,
        due: '2026-01-07',
        total: 1000,
        paid: 450,
        status: 1,
        notes: '',
      },
    ],
  };
}

test('restart preserves a fractional draft, independent family members and original order fit', (t) => {
  const db = database(t);
  const store = db.open();
  const before = store.load();
  const record = fixture(before);
  store.persist(before, record);
  const next = db.open().load();
  assert.deepEqual(next, record);
  assert.equal(next.draft.field, 1);
  assert.equal(model.fraction(next.draft.values.neck), '15¼');
  assert.equal(model.fraction(next.fits[0].values.length), '43¾');
  const linked = next.fits.find((f) => f.id === next.orders[0].fitId);
  assert.equal(model.fraction(linked.values.length), '43½');
});

test('outbox survives reopen and retries without duplicates; failed transactions roll back', (t) => {
  const db = database(t);
  const store = db.open();
  const before = store.load();
  const record = fixture(before);
  store.persist(before, record);
  const pending = store.pendingCount();
  assert.equal(pending, 7);
  const reopened = db.open();
  const prior = reopened.load();
  assert.equal(reopened.pendingCount(), pending);
  const edit = { ...prior, draft: { ...prior.draft, field: 2 } };
  const rev = () =>
    db.sql().prepare("SELECT revision FROM outbox WHERE kind='draft' AND id='current'").get().revision;
  const originalRevision = rev();
  db.sql().exec(
    "CREATE TRIGGER fail_save BEFORE INSERT ON outbox BEGIN SELECT RAISE(ABORT, 'simulate failure'); END",
  );
  assert.throws(() => reopened.persist(prior, edit), /simulate failure/);
  assert.deepEqual(reopened.load(), prior);
  assert.equal(rev(), originalRevision);
  db.sql().exec('DROP TRIGGER fail_save');
  reopened.persist(prior, edit);
  reopened.persist(prior, edit);
  assert.ok(rev() > originalRevision);
  assert.equal(reopened.pendingCount(), pending);
  assert.deepEqual(db.open().load(), edit);
});

function archiveHarness() {
  const files = new Map();
  class Directory {
    constructor(parent, name) {
      this.uri = parent + '/' + name;
    }
    get exists() {
      return true;
    }
  }
  class File {
    constructor(parent, name) {
      this.name = name;
      this.uri = (parent.uri ?? parent) + '/' + name;
    }
    get exists() {
      return files.has(this.uri);
    }
    get size() {
      return this.bytes().length;
    }
    create() {
      assert.equal(this.exists, false);
      this.write(Buffer.alloc(0));
    }
    delete() {
      files.delete(this.uri);
    }
    bytes() {
      assert.ok(this.exists);
      return files.get(this.uri);
    }
    write(data) {
      files.set(this.uri, Buffer.from(data));
    }
    open() {
      const file = this;
      return {
        offset: 0,
        close() {},
        readBytes(n) {
          const bytes = file.bytes().subarray(this.offset, this.offset + n);
          this.offset += bytes.length;
          return bytes;
        },
        writeBytes(bytes) {
          file.write(Buffer.concat([file.bytes(), bytes]));
          this.offset += bytes.length;
        },
      };
    }
  }
  const crypto = {
    AESKeySize: { AES128: 128 },
    AESEncryptionKey: {
      generate(bits) {
        const key = randomBytes(bits / 8);
        return { encoded: (encoding) => key.toString(encoding) };
      },
      import: (value, encoding) => Buffer.from(value, encoding),
    },
    AESSealedData: { fromCombined: (data) => data },
    aesEncryptAsync(value, key, { additionalData }) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-128-gcm', key, iv);
      cipher.setAAD(additionalData);
      const data = Buffer.concat([iv, cipher.update(value), cipher.final(), cipher.getAuthTag()]);
      return { combined: () => data };
    },
    aesDecryptAsync(data, key, { additionalData }) {
      const cipher = createDecipheriv('aes-128-gcm', key, data.subarray(0, 12));
      cipher.setAAD(additionalData);
      cipher.setAuthTag(data.subarray(-16));
      return Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]);
    },
  };
  const archive = source('archive', {
    './model': model,
    'expo-file-system': {
      File,
      Directory,
      FileMode: { ReadOnly: 'r', WriteOnly: 'w' },
      Paths: { cache: 'cache', document: 'doc' },
    },
    'expo-crypto': crypto,
  });
  files.set('doc/photos/front.jpg', Buffer.from('sample photo A'));
  files.set('doc/photos/back.jpg', Buffer.from('sample photo B'));
  return { ...archive, files };
}

test('restore rewrites shared photo references once and preserves drafts and version links', async (t) => {
  const h = archiveHarness();
  const db = database(t);
  const target = db.open();
  const initial = target.load();
  const record = fixture(initial);
  const key = await h.makeCode();
  const file = await h.pack(record, key);
  h.files.delete('doc/photos/front.jpg');
  h.files.delete('doc/photos/back.jpg');
  const restored = (await h.unpack(file, key.match(/.{4}/g).join('-'))).db;
  const [front, back] = restored.draft.photos;
  assert.equal(restored.fits[0].photos[0], front);
  assert.equal(restored.fits[1].photos[0], front);
  assert.equal(h.files.get('doc/photos/' + front).toString(), 'sample photo A');
  assert.equal(h.files.get('doc/photos/' + back).toString(), 'sample photo B');
  target.persist(initial, restored, true);
  assert.deepEqual(db.open().load(), restored);
});

test('reject invalid records, wrong recovery codes, truncation, damaged photos and extra bytes', async (t) => {
  const h = archiveHarness();
  const store = database(t).open();
  const record = fixture(store.load());
  for (const edit of [
    (d) => d.customers.push(d.customers[0]),
    (d) => (d.orders[0].customerId = 'two'),
    (d) => (d.fits[0].photos = ['../invalid.jpg']),
    (d) => (d.draft.field = 200),
    (d) => (d.orders[0].paid = d.orders[0].total + 1),
  ]) {
    const copy = structuredClone(record);
    edit(copy);
    assert.throws(() => h.validate(copy));
  }
  const key = await h.makeCode();
  const file = await h.pack(record, key);
  const original = file.bytes();
  const before = [...h.files.keys()];
  await assert.rejects(h.unpack(file, await h.makeCode()));
  const damaged = Buffer.from(original);
  damaged[damaged.length - 1] ^= 1;
  for (const payload of [
    original.subarray(0, 2),
    original.subarray(0, -1),
    damaged,
    Buffer.concat([original, Buffer.from('x')]),
  ]) {
    file.write(payload);
    await assert.rejects(h.unpack(file, key));
    assert.deepEqual([...h.files.keys()], before);
  }
  file.write(original);
  const staged = await h.unpack(file, key);
  staged.cleanup();
  assert.deepEqual([...h.files.keys()], before);
});
