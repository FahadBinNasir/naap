const $ = (s) => document.querySelector(s);
let en = false,
  elapsed = 0,
  last = 0,
  frame = -1,
  raf = 0,
  visible = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = false;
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
  updatePart();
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
const collars = [
  'M176 38Q210 54 244 38L253 55 233 97 210 73 187 97 167 55Z M176 38L210 73 244 38',
  'M176 38Q210 54 244 38L253 55Q210 95 167 55Z M210 47V75',
  'M172 43Q210 55 248 43L253 55Q210 121 167 55Z M167 55Q210 105 253 55',
];
const marksSVG = [
  'M16 56V392 M7 56H25 M7 392H25',
  'M82 72L14 267 M73 69L92 76 M5 264L24 270',
  'M104 20H316 M104 10V30 M316 10V30',
  'M165 54Q210 108 255 54 M161 46L168 61M251 61L259 46',
  'M127 167H293 M127 156V178 M293 156V178',
  'M335 297L386 279 M332 289L338 305 M383 271L389 287',
];
const vals = ['43½', '25', '20', '15', '21', '10'];
function highlight() {
  const sel = $('.selection');
  if (!sel) return;
  const dash = [
    'M24 56H165 M24 392H114',
    'M82 72L104 77M14 267L38 271',
    'M104 30V77M316 30V77',
    '',
    '',
    '',
  ][focusPart];
  const shape = [
    '',
    'M104 77L38 271 78 285 126 167Q144 119 104 77Z',
    'M104 77L167 55 253 55 316 77 302 97 122 97Z',
    collars[collar],
    'M126 143H294V189H126Z',
    'M342 285L382 271 374 247 332 261Z',
  ][focusPart];
  $('.neck').innerHTML = '<path d="' + collars[collar] + '" fill="#fff9de"/>';
  sel.innerHTML =
    (shape ? '<path fill="#c13822" opacity=".18" stroke="none" d="' + shape + '"/>' : '') +
    (dash ? '<path stroke-width="1.4" stroke-dasharray="4 5" d="' + dash + '"/>' : '') +
    '<path d="' +
    marksSVG[focusPart] +
    '"/>';
}

let focusPart = 0,
  collar = 0;
const parts = [...document.querySelectorAll('[data-part]')];
const kinds = [...document.querySelectorAll('[data-kind]')];
const film = $('#film');

function updatePart() {
  highlight();
  for (const el of parts) el.setAttribute('aria-pressed', Number(el.dataset.part) === focusPart);
  for (const el of kinds) el.setAttribute('aria-pressed', Number(el.dataset.kind) === collar);
  $('.kinds').hidden = focusPart !== 3;
  $('.large').textContent = vals[focusPart] + '″';
  $('#partNo').textContent = '0' + (focusPart + 1);
  $('#part-name').textContent = parts[focusPart].querySelector('span').textContent;
  $('#description').textContent = [
    t('کندھے سے دامن تک۔', 'From the shoulder to the hem.'),
    t('کندھے کی سلائی سے کف تک۔', 'From the shoulder seam to the cuff.'),
    t('ایک کندھے سے دوسرے کندھے تک۔', 'From one shoulder seam to the other.'),
    t('گلے کا انداز بدل کر دیکھیں۔', 'Try a different neckline.'),
    t('بغل کے نیچے سے قمیص کی چوڑائی۔', 'Measured flat, just below the armholes.'),
    t('کف کھول کر ایک سرے سے دوسرے تک۔', 'From edge to edge with the cuff open.'),
  ][focusPart];
  $('#prev').textContent = t('→', '←');
  $('#next').textContent = t('←', '→');
  $('#prev').setAttribute('aria-label', t('پچھلا ناپ', 'Previous measurement'));
  $('#next').setAttribute('aria-label', t('اگلا ناپ', 'Next measurement'));
  film.setAttribute('aria-label', t('ناپ کی جھلک', 'Naap demo'));
  $('.close').setAttribute('aria-label', t('بند کریں', 'Close'));
}
function selectPart(i) {
  focusPart = (i + parts.length) % parts.length;
  updatePart();
}
// The SVG regions mirror the keyboard-accessible measurement buttons.
$('.hits').onclick = (event) => {
  if (event.target.hasAttribute('data-zone')) selectPart(Number(event.target.dataset.zone));
};
parts.forEach((part, i) => (part.onclick = () => selectPart(i)));
kinds.forEach(
  (kind, i) =>
    (kind.onclick = () => {
      collar = i;
      updatePart();
    }),
);
$('#prev').onclick = () => selectPart(focusPart - 1);
$('#next').onclick = () => selectPart(focusPart + 1);

for (const trigger of document.querySelectorAll('.watch,.preview')) {
  trigger.onclick = () => {
    film.showModal();
    last = elapsed = 0;
    frame = -1;
    visible = playing = true;
    draw();
    sync();
  };
}
$('.close').onclick = () => film.close();
film.onclick = (e) => {
  if (e.target === film) film.close();
};
film.onclose = () => {
  visible = playing = false;
  sync();
};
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
