// Run from mobile with node --test tests/flows.test.cjs.
// Executes screen handlers with an in-memory Props adapter. No Metro, Android or test dependencies.
// This harness checks interactions and state changes, not native layout, storage or the App shell.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');

function harness() {
  const slots = [];
  let cursor = 0;
  function useState(initial) {
    const i = cursor++;
    if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial;
    return [
      slots[i],
      (v) => {
        slots[i] = typeof v === 'function' ? v(slots[i]) : v;
      },
    ];
  }
  const modules = {
    react: { ...React, useState, useRef: (v) => useState({ current: v })[0], useMemo: (fn) => fn() },
    'react/jsx-runtime': require('react/jsx-runtime'),
    'react-native': {
      View: 'View',
      Modal: 'Modal',
      ScrollView: 'ScrollView',
      Pressable: 'Pressable',
      StyleSheet: { create: (s) => s },
      useWindowDimensions: () => ({ width: 320, height: 640 }),
    },
    'react-native-svg': { __esModule: true, default: 'Svg', Path: 'Path', SvgXml: 'SvgXml' },
    '../artwork': {},
    './ui': {
      Button: 'Button',
      Input: 'Input',
      Label: 'Label',
      Card: 'Card',
      useTheme: () => ({ english: false, large: false, dark: false }),
    },
  };
  for (const file of ['model.ts', 'Measurements.tsx', 'Customers.tsx', 'Orders.tsx']) {
    const source = fs.readFileSync(path.join(__dirname, '../src', file), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      fileName: file,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    });
    const exports = {};
    new Function('exports', 'require', outputText)(exports, (key) => {
      assert.ok(key in modules, 'Unexpected screen dependency ' + key);
      return modules[key];
    });
    modules['./' + file.split('.')[0]] = exports;
  }
  const model = modules['./model'];
  const props = {
    db: {
      customers: [],
      fits: [],
      orders: [],
      english: false,
      dark: false,
      large: false,
      fields: [
        { id: 'length', ur: 'لمبائی', en: 'Length' },
        { id: 'sleeve', ur: 'بازو', en: 'Sleeve' },
      ],
    },
    route: {},
    readonly: false,
    t: (ur, en) => (props.db.english ? en : ur),
    save(patch) {
      props.db = { ...props.db, ...patch };
      return true;
    },
    go(screen, args = {}) {
      slots.length = 0;
      props.route = { screen, ...args };
    },
    notify(text) {
      props.message = text;
    },
    start(customerId, fitId) {
      const record = props.db.fits.find((f) => f.id === fitId);
      props.save({
        draft: {
          id: model.uid(),
          customerId,
          field: 0,
          date: model.today(),
          values: {},
          styles: [],
          notes: '',
          photos: [],
          ...structuredClone(record),
        },
      });
      props.go('measure', { customerId });
    },
  };

  // Screens use state and refs. Reset slots on navigation and replay the current screen after each input.
  function render() {
    cursor = 0;
    const screen = props.route.screen;
    const name = ['measure', 'review', 'details'].includes(screen)
      ? 'Measurements'
      : ['order', 'orders', 'ticket'].includes(screen)
        ? 'Orders'
        : 'Customers';
    const controls = [];
    function walk(element) {
      if (Array.isArray(element)) return element.map(walk).join('');
      if (!React.isValidElement(element))
        return ['string', 'number'].includes(typeof element) ? String(element) : '';
      const { type, props: p } = element;
      if (typeof type === 'function') return walk(type(p));
      if (type === 'Modal' && !p.visible) return '';
      const text = walk(p.children);
      if (p.onPress || p.onChangeText) controls.push({ ...p, text: p.label ?? text });
      return text;
    }
    const text = walk(React.createElement(modules['./' + name].default, props));
    return { text, controls };
  }
  function find(label, index = 0) {
    const controls = render().controls;
    const result = controls.filter(
      (c) =>
        c.text === label ||
        c.accessibilityLabel === label ||
        (label instanceof RegExp && label.test(c.text)),
    )[index];
    assert.ok(
      result,
      'Missing control ' + label + ' on ' + props.route.screen + ': ' + controls.map((c) => c.text),
    );
    assert.ok(!result.disabled, 'Disabled ' + label);
    return result;
  }
  return {
    p: props,
    render,
    press: (...labels) => labels.forEach((label) => find(label).onPress()),
    input: (label, value) => find(label).onChangeText(value),
    find,
  };
}

test('Urdu customer, fractions, draft resume, stitching, fit history and order delivery', () => {
  const { p, press, input, find, render } = harness();
  p.go('add');
  press('ناپ لکھیں');
  assert.equal(p.db.customers.length, 0);
  input('گاہک کا نام', 'علی');
  input('فون نمبر (اختیاری)', '۰۳۰۰۰۰۰۰۰۰۰');
  press('ناپ لکھیں');
  const customerId = p.db.customers[0].id;
  assert.equal(p.db.customers[0].phone, '03000000000');
  press('4', '3', '½', 'اگلا', '2', '5', '¼', 'بعد میں');
  assert.equal(p.route.screen, 'home');
  assert.deepEqual(p.db.draft.values, { length: 174, sleeve: 101 });
  p.go('measure', { customerId });
  assert.match(render().text, /25¼/);
  press('سلائی کی تفصیل', 'کالر', 'بین');
  input('خاص ہدایات', 'لمبا کف');
  press('ناپ دیکھیں', 'ناپ محفوظ کریں');
  assert.equal(p.route.screen, 'profile');
  assert.equal(p.db.draft, undefined);
  const original = structuredClone(p.db.fits[0]);
  assert.deepEqual(original.styles, ['بین']);
  assert.equal(original.notes, 'لمبا کف');
  press('اسی ناپ پر آرڈر');
  input('کل رقم (روپے)', '۲۰۰۰');
  input('وصول رقم (روپے)', '۲۱۰۰');
  press('آرڈر محفوظ کریں');
  assert.equal(p.db.orders.length, 0);
  input('وصول رقم (روپے)', '۵۰۰');
  press('آرڈر محفوظ کریں');
  assert.equal(p.db.orders[0].fitId, original.id);
  assert.equal(p.db.orders[0].paid, 500);
  press('گاہک دیکھیں', 'ناپ بدلیں', '4', '4', 'ناپ دیکھیں', 'ناپ محفوظ کریں');
  assert.equal(p.db.fits.length, 2);
  assert.equal(p.db.fits[0].values.length, 176);
  assert.deepEqual(p.db.fits[1], original);
  press('پرانے ناپ');
  find('اس ناپ سے شروع کریں', 1).onPress();
  assert.deepEqual(p.db.draft.values, original.values);
  p.go('ticket', { orderId: p.db.orders[0].id });
  assert.match(render().text, /43½/);
  assert.equal(p.db.orders[0].fitId, original.id);
  press('سلائی شروع کریں', 'تیار ہے', 'گاہک کو دے دیا', 'پوری رقم', 'رقم محفوظ کریں');
  assert.equal(p.db.orders[0].status, 3);
  assert.equal(p.db.orders[0].paid, 2000);
  p.readonly = true;
  assert.ok(!render().controls.some((c) => c.onChangeText));
});

test('Family members share a phone number and remain separately searchable', () => {
  const { p, press, input, render } = harness();
  p.go('add');
  input('گاہک کا نام', 'احمد');
  input('فون نمبر (اختیاری)', '0300-0000000');
  press('تفصیل محفوظ کریں', 'گھر کا فرد شامل کریں');
  input('گاہک کا نام', 'سلیم');
  press('تفصیل محفوظ کریں');
  const [second, first] = p.db.customers;
  assert.notEqual(second.id, first.id);
  assert.equal(second.family, first.family);
  assert.equal(second.phone, first.phone);
  p.go('people');
  input('نام، خاندان یا فون نمبر', '+92 300 0000000');
  assert.match(render().text, /سلیم/);
  assert.match(render().text, /احمد/);
  input('نام، خاندان یا فون نمبر', 'سليم');
  assert.equal(render().controls.filter((c) => c.onPress && !c.label).length, 1);
  press(/سلیم/);
  assert.equal(p.route.customerId, second.id);
  p.readonly = true;
  assert.ok(!render().controls.some((c) => c.label === 'ناپ لکھیں' || c.label === 'تفصیل بدلیں'));
});
