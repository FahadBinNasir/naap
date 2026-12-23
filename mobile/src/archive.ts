import { File, Directory, Paths, FileMode } from 'expo-file-system';
import {
  AESEncryptionKey,
  AESKeySize,
  AESSealedData,
  aesEncryptAsync,
  aesDecryptAsync,
} from 'expo-crypto';
import { Data, Fit, uid } from './model';
const bytes = (s: string) => new TextEncoder().encode(s);
const images = () => new Directory(Paths.document, 'photos');
function names(db: Data) {
  return Array.from(
    new Set([...db.fits, ...(db.draft ? [db.draft] : [])].flatMap((f) => f.photos)),
  );
}
const str = (x: unknown) => typeof x === 'string';
const id = (s: string) =>
  str(s) &&
  /^[a-zA-Z0-9_-]{1,100}$/.test(s) &&
  !['__proto__', 'constructor', 'prototype'].includes(s);
const count = (n: number) => Number.isSafeInteger(n) && n >= 0;
function check(cond: unknown) {
  if (!cond) throw Error('Invalid register');
}
const ids = (a: { id: string }[]) => {
  check(Array.isArray(a) && a.every((x) => id(x.id)));
  const set = new Set(a.map((x) => x.id));
  check(set.size === a.length);
  return set;
};
export function validate(d: Data) {
  const people = ids(d.customers),
    fields = ids(d.fields);
  ids(d.orders);
  ids(d.fits);
  check(fields.size > 0 && d.fields.every((x) => str(x.ur) && str(x.en)));
  check(
    [d.shop, d.owner, d.phone].every(str) &&
      [d.english, d.large, d.dark].every((v) => typeof v === 'boolean'),
  );
  check(d.customers.every((x) => [x.name, x.phone, x.family].every(str)));
  const fits = new Map(d.fits.map((x) => [x.id, x.customerId]));
  const fit = (x: Fit) =>
    people.has(x.customerId) &&
    id(x.id) &&
    str(x.notes) &&
    str(x.date) &&
    Array.isArray(x.styles) &&
    x.styles.every(str) &&
    Array.isArray(x.photos) &&
    x.photos.every((p) => str(p) && /^[a-zA-Z0-9_-]+\.jpg$/.test(p)) &&
    !!x.values &&
    typeof x.values === 'object' &&
    !Array.isArray(x.values) &&
    Object.entries(x.values).every(([k, v]) => fields.has(k) && count(v));
  check(d.fits.every(fit));
  check(!d.draft || (fit(d.draft) && count(d.draft.field) && d.draft.field < fields.size));
  check(
    d.orders.every(
      (x) =>
        people.has(x.customerId) &&
        fits.get(x.fitId) === x.customerId &&
        str(x.due) &&
        str(x.notes) &&
        count(x.status) &&
        x.status <= 3 &&
        count(x.qty) &&
        x.qty > 0 &&
        Number.isFinite(x.total) &&
        Number.isFinite(x.paid) &&
        x.paid >= 0 &&
        x.paid <= x.total,
    ),
  );
}
export async function makeCode() {
  const key = await AESEncryptionKey.generate(AESKeySize.AES128);
  return (await key.encoded('hex')).toUpperCase();
}
const keyFor = (code: string) => AESEncryptionKey.import(code.replace(/[\s-]/g, ''), 'hex');
const maxSize = 64 * 1024 * 1024;
// Only the register and a single photo need to be resident at a time.
export async function pack(db: Data, code: string) {
  validate(db);
  const key = await keyFor(code);
  const output = new File(Paths.cache, 'Naap-' + uid() + '.naap');
  output.create();
  const out = output.open(FileMode.WriteOnly);
  const token = uid();
  async function chunk(data: Uint8Array, tag: string) {
    check(data.length < maxSize - 28);
    const box = await aesEncryptAsync(data, key, { additionalData: bytes(tag) });
    const encrypted = await box.combined('bytes');
    const length = new Uint8Array(4);
    new DataView(length.buffer).setUint32(0, encrypted.length);
    await out.writeBytes(length);
    await out.writeBytes(encrypted);
  }
  try {
    await chunk(bytes(JSON.stringify({ version: 1, token, db })), 'naap-v1');
    for (const name of names(db))
      await chunk(await new File(images(), name).bytes(), token + ':' + name);
  } finally {
    out.close();
  }
  return output;
}
export async function unpack(input: File, code: string) {
  const key = await keyFor(code);
  const handle = input.open(FileMode.ReadOnly);
  const staged: File[] = [];
  const cleanup = () =>
    staged.forEach((f) => {
      if (f.exists) f.delete();
    });
  async function chunk(tag: string) {
    const length = await handle.readBytes(4);
    const n = new DataView(length.buffer, length.byteOffset, length.byteLength).getUint32(0);
    check(n >= 28 && n <= maxSize);
    const data = await handle.readBytes(n);
    check(data.length === n);
    return aesDecryptAsync(AESSealedData.fromCombined(data), key, { additionalData: bytes(tag) });
  }
  try {
    const header = JSON.parse(new TextDecoder().decode(await chunk('naap-v1')));
    check(header.version === 1 && id(header.token));
    const db: Data = header.db;
    validate(db);
    const paths = new Map<string, string>();
    const dir = images();
    if (!dir.exists) dir.create({ intermediates: true });
    for (const name of names(db)) {
      const content = await chunk(header.token + ':' + name);
      check(content.length > 0);
      const file = new File(dir, uid() + '.jpg');
      file.create();
      staged.push(file);
      await file.write(content);
      paths.set(name, file.name);
    }
    check(handle.offset === input.size);
    for (const f of [...db.fits, ...(db.draft ? [db.draft] : [])])
      f.photos = f.photos.map((key) => paths.get(key)!);
    return { db, cleanup };
  } catch (e) {
    cleanup();
    throw e;
  } finally {
    handle.close();
  }
}
