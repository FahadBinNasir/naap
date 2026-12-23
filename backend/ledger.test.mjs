import test from 'node:test';
import assert from 'node:assert/strict';
import { ledger } from './ledger.mjs';
const phone = '+923000000000';
test('receipt replay, calendar rollover and early renewal', () => {
  const l = ledger(':memory:', () => Date.UTC(2028, 0, 31));
  assert.throws(() => l.issue(phone));
  assert.equal(l.approve(phone, 'abc'), Date.UTC(2028, 1, 29));
  assert.equal(l.approve(phone, 'abc'), Date.UTC(2028, 1, 29));
  assert.throws(() => l.approve('+923000000001', 'abc'));
  assert.equal(l.approve(phone, 'def'), Date.UTC(2028, 2, 29));
  l.db.close();
});
test('expiry, one-time codes and device replacement preserve the paid term', () => {
  let now = Date.UTC(2027, 0, 1);
  const l = ledger(':memory:', () => now);
  const expiry = l.approve(phone, 'pay1');
  const stale = l.issue(phone);
  now += 900001;
  assert.equal(l.pair(stale), null);
  const code = l.issue(phone),
    first = l.pair(code);
  assert.equal(l.pair(code), null);
  assert.equal(first.until, now + 86400000);
  now = expiry - 100;
  const second = l.pair(l.issue(phone));
  assert.equal(l.status(first.token), null);
  assert.equal(second.until, expiry);
  now += 200;
  assert.ok(l.status(second.token).until < now);
  assert.throws(() => l.issue(phone));
  l.db.close();
});
