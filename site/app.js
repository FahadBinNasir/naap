const $ = (s) => document.querySelector(s);
let en = false,
  elapsed = 0,
  last = 0,
  frame = -1,
  raf = 0,
  visible = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
const t = (u, e) => (en ? e : u);
const labels = [...document.querySelectorAll('[data-en]')].map((el) => [el, el.textContent]);
const marks = [
  0, 1100, 1460, 1780, 2070, 2500, 2820, 3240, 3650, 4020, 4600, 4950, 5230, 5580, 6200, 6780, 7340,
  7750, 8180, 8730, 10000,
];
function render(n) {
  const name = t('علی احمد', 'Ali Ahmed'),
    length = t('لمبائی', 'Length'),
    sleeve = t('بازو', 'Sleeve');
  const img = (s) => '<img src="art/' + s + '.svg" alt="">';
  const row = (a, b = '') => '<div class="row"><span>' + a + '</span><span>' + b + '</span></div>';
  const hit = (idx) => (idx === n ? ' tap' : '');
  const tile = (s, title, i) =>
    '<div class="tile' + hit(i) + '">' + img(s) + title + '<b>' + t('‹', '›') + '</b></div>';
  const top = (title) => row(t('› ', '‹ ') + title, '⌂');
  const cta = (label, i) => '<div class="solid' + hit(i) + '">' + label + '</div>';
  const field = (label, value) => label + '<div class="field">' + value + '</div>';
  const person = '<div class="person">' + name + '</div>';
  const data = [
    [length, '43½″'],
    [sleeve, '25″'],
  ]
    .map(([title, value]) => '<div class="entry">' + title + '<b>' + value + '</b></div>')
    .join('');
  let html;
  if (n < 2 || n === 16 || n === 17) {
    html =
      '<div class="row"><div class="entry" style="padding:0;border:0">' +
      img('logo') +
      t('ناپ', 'Naap') +
      '</div><small>☰ ' +
      t('مزید', 'More') +
      '</small></div>' +
      '<div class="banner"><div><small>' +
      t('السلام علیکم', 'Welcome') +
      '</small><strong>' +
      t('ناپ رجسٹر', 'Naap register') +
      '</strong></div>' +
      img('machine') +
      '</div>' +
      tile('shirt', t('نیا ناپ', 'New fit'), 1) +
      tile('book', t('پرانا ناپ', 'Find a fit'), 17) +
      tile('camera', t('تصویر لیں', 'Take photo'), -1) +
      '<div class="hint">' +
      t('صرف اس فون پر • نقل بنائیں', 'On this device · Back up') +
      '</div>';
  } else if (n <= 5) {
    html =
      top(t('نیا ناپ', 'New fit')) +
      '<br>' +
      field(t('گاہک کا نام', 'Customer name'), n === 2 ? '' : n === 3 ? t('علی', 'Ali') : name) +
      field(t('فون نمبر', 'Phone number'), '') +
      cta(t('ناپ لکھیں', 'Enter measurements'), 5);
  } else if (n <= 13) {
    const keys = [
      '1',
      '2',
      '3',
      '¼',
      '4',
      '5',
      '6',
      '½',
      '7',
      '8',
      '9',
      '¾',
      t('صاف', 'C'),
      '0',
      '⌫',
      t('اگلا', 'Next'),
    ];
    const input = ['', '4', '43', '43½', '43½', '', '2', '25'][n - 6];
    const selected = [-1, 4, 2, 7, 15, -1, 1, 4][n - 6];
    html =
      top(name) +
      '<div class="hint">' +
      t('سب ناپ', 'Fields') +
      ' ' +
      (n < 11 ? '1' : '2') +
      '/10 ▾</div><div class="metric">' +
      img('shirt') +
      '<div>' +
      (n < 11 ? length : sleeve) +
      '<strong dir="ltr">' +
      (input || '—') +
      '</strong></div></div><div class="keys" dir="ltr">' +
      keys
        .map((k, i) => '<b class="' + (selected === i ? 'tap' : '') + '">' + k + '</b>')
        .join('') +
      '</div>' +
      cta(t('ناپ دیکھیں', 'Review'), -1);
  } else if (n <= 15) {
    html =
      top(t('ناپ چیک کریں', 'Review')) +
      person +
      data +
      cta(t('ناپ محفوظ کریں', 'Save measurements'), 15);
  } else if (n === 18) {
    html =
      top(t('رجسٹر', 'Customers')) +
      '<br>' +
      field(t('نام، خاندان یا فون نمبر', 'Name, family or phone'), t('علی', 'Ali')) +
      '<div class="field tap">' +
      person +
      '</div>';
  } else {
    html =
      top(t('گاہک', 'Profile')) +
      person +
      '<div class="ok">✓ ' +
      t('ناپ محفوظ ہو گیا', 'Measurements saved') +
      '</div>' +
      data +
      cta(t('ناپ بدلیں', 'Update measurements'), -1);
  }
  const stage = $('#stage');
  stage.innerHTML = html;
  if ([2, 6, 11, 14, 16, 18, 19].includes(n) && !reduced.matches)
    stage.animate(
      [
        { opacity: 0.35, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 185, easing: 'ease-out' },
    );
}
function draw() {
  const n = marks.findIndex((m) => m > elapsed) - 1;
  if (frame !== n) {
    frame = n;
    render(n);
  }
  $('#progress').style.transform = 'scaleX(' + elapsed / 10000 + ')';
  $('#timer').textContent = '0:0' + Math.floor(elapsed / 1000) + ' / 0:10';
}
function tick(now) {
  if (last) elapsed = (elapsed + Math.max(0, now - last)) % 10000;
  last = now;
  draw();
  raf = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(raf);
  last = 0;
  $('#toggle use').setAttribute('href', playing ? '#pause' : '#play');
  $('#toggle').setAttribute(
    'aria-label',
    playing ? t('ڈیمو روکیں', 'Pause demo') : t('ڈیمو چلائیں', 'Play demo'),
  );
  if (playing && visible && !document.hidden) raf = requestAnimationFrame(tick);
}
function language(english) {
  en = english;
  document.documentElement.lang = en ? 'en' : 'ur';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  document.title = t('ناپ — درزی کا رجسٹر', 'Naap — A tailoring register for Android');
  for (const [el, u] of labels) el.textContent = t(u, el.dataset.en);
  const switcher = $('#language span');
  switcher.textContent = t('English', 'اردو');
  switcher.lang = t('en', 'ur');
  $('#demo').setAttribute('aria-label', t('ناپ کی جھلک', 'Naap demo'));
  frame = -1;
  draw();
  sync();
}
$('#language').onclick = () => {
  language(!en);
  try {
    history.replaceState(
      null,
      '',
      location.pathname + '?lang=' + document.documentElement.lang + location.hash,
    );
    localStorage.setItem('naap-lang', en ? 'en' : 'ur');
  } catch {}
};
$('#toggle').onclick = () => {
  playing = !playing;
  sync();
};
$('#watch').onclick = () => {
  elapsed = 0;
  playing = true;
  draw();
  sync();
  $('#toggle').focus({ preventScroll: true });
  $('#demo').scrollIntoView({ block: 'center' });
};
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe($('#demo'));
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    playing = false;
    sync();
  }
});
let lang;
try {
  lang = localStorage.getItem('naap-lang');
} catch {}
language((new URLSearchParams(location.search).get('lang') || lang) === 'en');
