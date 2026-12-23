import { openDatabaseSync } from 'expo-sqlite';
import { Data, Field } from './model';
const fields: Field[] = [
  ['length', 'لمبائی', 'Length'],
  ['sleeve', 'بازو', 'Sleeve'],
  ['shoulder', 'تیرا', 'Shoulder'],
  ['neck', 'گلا', 'Neck'],
  ['shalwar', 'شلوار', 'Shalwar'],
  ['opening', 'پائنچہ', 'Opening'],
  ['extra', 'اضافی', 'Extra'],
  ['cuff', 'کف', 'Cuff'],
  ['chest', 'چھاتی', 'Chest'],
  ['hem', 'گھیرا', 'Hem'],
].map(([id, ur, en]) => ({ id, ur, en }));
export const initial: Data = {
  customers: [],
  fits: [],
  orders: [],
  fields,
  owner: '',
  shop: '',
  phone: '',
  english: false,
  large: false,
  dark: false,
};
const sql = openDatabaseSync('naap.db');
const groups = ['customers', 'fits', 'orders'] as const;
type Group = (typeof groups)[number];
export function get<T>(key: string, fallback: T): T {
  const row = sql.getFirstSync<{ value: string }>('SELECT value FROM meta WHERE key=?', key);
  return row ? JSON.parse(row.value) : fallback;
}
export function set(key: string, value: unknown) {
  sql.runSync(
    'INSERT OR REPLACE INTO meta(key,value) VALUES (?,?)',
    key,
    JSON.stringify(value ?? null),
  );
}
function rows<K extends Group>(group: K): Data[K] {
  return sql
    .getAllSync<{ value: string }>(
      'SELECT value FROM records WHERE kind=? ORDER BY seq DESC',
      group,
    )
    .map((r) => JSON.parse(r.value)) as Data[K];
}
export function load(): Data {
  sql.execSync('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;');
  const version = sql.getFirstSync<{ user_version: number }>('PRAGMA user_version')!.user_version;
  if (version > 1) throw Error('Newer version required');
  if (version === 0)
    sql.withTransactionSync(() =>
      sql.execSync(`
 CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS records(seq INTEGER PRIMARY KEY, kind TEXT NOT NULL, id TEXT NOT NULL,value TEXT NOT NULL,UNIQUE(kind,id));
 CREATE INDEX IF NOT EXISTS recordList ON records(kind,seq);
 CREATE TABLE IF NOT EXISTS outbox(kind TEXT,id TEXT,revision INTEGER,PRIMARY KEY(kind,id));
 PRAGMA user_version=1;`),
    );
  return {
    ...initial,
    ...get('prefs', {}),
    draft: get('draft', undefined) ?? undefined,
    customers: rows('customers'),
    fits: rows('fits'),
    orders: rows('orders'),
  };
}
export function persist(before: Data, next: Data, reset = false) {
  sql.withTransactionSync(() => {
    const rev = get('revision', 0) + 1;
    if (reset) sql.execSync('DELETE FROM records; DELETE FROM outbox;');
    const dirty = (kind: string, id: string) =>
      sql.runSync('INSERT OR REPLACE INTO outbox VALUES(?,?,?)', kind, id, rev);
    for (const kind of groups) {
      if (!reset && before[kind] === next[kind]) continue;
      const old = new Map<string, unknown>();
      if (!reset) for (const row of before[kind]) old.set(row.id, row);
      for (const row of [...next[kind]].reverse()) {
        if (old.get(row.id) !== row) {
          sql.runSync(
            'INSERT INTO records(kind,id,value) VALUES (?,?,?) ON CONFLICT(kind,id) DO UPDATE SET value=excluded.value',
            kind,
            row.id,
            JSON.stringify(row),
          );
          dirty(kind, row.id);
        }
        old.delete(row.id);
      }
      for (const id of old.keys()) {
        sql.runSync('DELETE FROM records WHERE kind=? AND id=?', kind, id);
        dirty(kind, id);
      }
    }
    const { draft, customers, fits, orders, ...prefs } = next;
    if (reset || draft !== before.draft) {
      set('draft', draft);
      dirty('draft', 'current');
    }
    if (
      reset ||
      Object.keys(prefs).some((k) => before[k as keyof Data] !== next[k as keyof Data])
    ) {
      set('prefs', prefs);
      dirty('prefs', 'current');
    }
    set('revision', rev);
  });
}
export function pendingCount() {
  return sql.getFirstSync<{ n: number }>('SELECT count(*) AS n FROM outbox')!.n;
}
