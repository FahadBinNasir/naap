const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const source = require('node:fs').readFileSync('src/Access.tsx', 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.React,
  },
}).outputText;
const api = {};
let saved;
const modules = {
  './model': { today: () => '2026-12-21' },
  './store': { get: () => saved, set: (_, v) => (saved = v) },
};
new Function('exports', 'require', js)(api, (id) => modules[id] || {});
test('local register stays writable even after demo dates pass', () => {
  const local = {
    ...api.session(),
    end: '2026-12-01',
    offlineUntil: '2026-12-01',
  };
  assert.equal(api.access(local, false).locked, false);
});
test('demo renewal, expiry, grace and offline checks are independent of sign-in', () => {
  const plan = { ...api.session(), simulate: true, end: '2026-12-20' };
  saved = { ...plan, signedOut: true };
  assert.equal(api.session().end, plan.end);
  assert.equal(api.access(plan, true).locked, true);
  const grace = { ...plan, grace: '2026-12-21' };
  assert.equal(api.access(grace, false).locked, false);
  const overdue = { ...grace, offlineUntil: '2026-12-20' };
  assert.equal(api.access(overdue, false).locked, true);
  assert.equal(api.access(overdue, true).locked, false);
  assert.equal(api.access({ ...overdue, override: 'none' }, true).locked, true);
  assert.equal(api.access({ ...plan, end: '2027-01-21' }, false).locked, false);
});
