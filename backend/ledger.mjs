import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(value).digest('hex');
export function ledger(path, clock = Date.now, offlineHours = 24) {
  if (!Number.isInteger(offlineHours) || offlineHours < 1 || offlineHours > 720)
    throw Error('Invalid offline hours');
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    PRAGMA synchronous=FULL;
    CREATE TABLE IF NOT EXISTS shops(
      phone TEXT PRIMARY KEY, expiry INTEGER NOT NULL DEFAULT 0,
      code TEXT UNIQUE, deadline INTEGER, token TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS receipts(
      reference TEXT PRIMARY KEY, phone TEXT NOT NULL REFERENCES shops(phone),
      approved INTEGER NOT NULL, expiry INTEGER NOT NULL);
  `);
  function atomic(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {const result=fn(); db.exec('COMMIT'); return result;}
    catch(error){db.exec('ROLLBACK');throw error;}
  }
  const phoneCheck = phone => {
    if (!/^\+923\d{9}$/.test(phone)) throw Error('Use +923XXXXXXXXX');
  };
  function approve(phone, receipt) {
    phoneCheck(phone);
    if(typeof receipt!=='string'|| !/^[A-Za-z0-9._:-]{3,100}$/.test(receipt)) throw Error('Invalid receipt');
    return atomic(()=>{
      const previous=db.prepare('SELECT * FROM receipts WHERE reference=?').get(receipt);
      if(previous){
        if(previous.phone!==phone)throw Error('Receipt belongs to another shop');
        return previous.expiry;
      }
      const now=clock();
      db.prepare('INSERT OR IGNORE INTO shops(phone) VALUES (?)').run(phone);
      const start=new Date(Math.max(now,db.prepare('SELECT expiry FROM shops WHERE phone=?').get(phone).expiry));
      const day=start.getUTCDate();
      start.setUTCMonth(start.getUTCMonth()+2,0);
      start.setUTCDate(Math.min(day,start.getUTCDate()));
      const expiry=start.getTime();
      db.prepare('UPDATE shops SET expiry=? WHERE phone=?').run(expiry,phone);
      db.prepare('INSERT INTO receipts VALUES(?,?,?,?)').run(receipt,phone,now,expiry);
      return expiry;
    });
  }
  function issue(phone){
    phoneCheck(phone);
    const code=randomBytes(8).toString('hex');
    if(!db.prepare('UPDATE shops SET code=?,deadline=? WHERE phone=? AND expiry>?')
      .run(digest(code),clock()+900000,phone,clock()).changes) throw Error('No current payment');
    return code;
  }
  function status(token){
    if(typeof token!=='string'|| !/^[a-f0-9]{64}$/.test(token))return null;
    const shop=db.prepare('SELECT phone,expiry FROM shops WHERE token=?').get(digest(token));
    if(!shop)return null;
    const now=clock();
    return {...shop,now,until:Math.min(shop.expiry,now+offlineHours*3600000)};
  }
  function pair(code){
    if(typeof code!=='string'|| !/^[a-f0-9]{16}$/.test(code))return null;
    return atomic(()=>{
      const token=randomBytes(32).toString('hex');
      const now=clock();
      if(!db.prepare('UPDATE shops SET token=?,code=NULL,deadline=NULL WHERE code=? AND deadline>? AND expiry>?')
        .run(digest(token),digest(code),now,now).changes)return null;
      return {...status(token),token};
    });
  }
  return {db,approve,issue,status,pair};
}
