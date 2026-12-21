const $ = (id) => document.getElementById(id),
  icons = naapIcons,
  photo = "sample.svg";
const ic = (k, s = 22) =>
  '<svg aria-hidden="true" width="' +
  s +
  '" height="' +
  s +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  icons[k] +
  "</svg>";
const art = `<svg class="art" aria-hidden="true" viewBox="0 0 360 290" xmlns="http://www.w3.org/2000/svg">
<circle cx="180" cy="142" r="127" fill="#daf0e5"/><circle cx="180" cy="142" r="116" fill="none" stroke="#80b9a4" stroke-dasharray="4 5"/>
<ellipse cx="182" cy="248" rx="158" ry="13" fill="#18382d" opacity=".11"/>
<g fill="#ea9731"><path id="star" d="M46 68q1 13 12 14-11 1-12 14-2-13-12-14 10-1 12-14"/><use href="#star" x="231" y="-39"/><use href="#star" x="266" y="66"/></g>
<g stroke="#103e36" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path fill="none" d="M220 70V34H108L91 79M92 132v67m12-58v45h10"/>
<rect x="207" y="30" width="26" height="42" rx="5" fill="#ffad43"/><path stroke="#bc601a" stroke-width="2" d="M210 40h20l-20 7h20l-20 8h20"/>
<path d="M199 29h41m-41 40h41" stroke-width="6"/>
<rect x="249" y="84" width="35" height="69" rx="14" fill="#ffb74b"/><path d="M272 88v61"/>
<rect x="80" y="113" width="32" height="43" rx="5" fill="#9dbbb1"/>
<path fill="#007464" d="M70 133V93Q70 64 100 65H237Q260 65 260 92V206H182Q207 179 198 144Q193 124 174 124H131V141H70Z"/>
<path fill="none" stroke="#62b6a3" d="M80 128V92Q80 75 100 75h134"/><path d="M124 66v71M70 118h53M172 124q49-2 36 64h51" fill="none"/>
<circle cx="225" cy="102" r="16" fill="#fff3d6"/><path d="M225 102l6-8"/>
<path d="M148 97h37m-29-7h21m-21 14h21" stroke="#fed07b"/>
<path fill="#123e35" d="M44 205H286V229H44Z"/><rect x="40" y="199" width="250" height="20" rx="7" fill="#208c78"/>
<path fill="#fa8c69" d="M114 196H65Q42 195 38 213L26 239Q50 250 78 239L92 213Q95 203 114 196Z"/>
<path d="M43 234l12-23q3-8 23-8" stroke-dasharray="3 5" fill="none" stroke="#fff4d7"/>
<path d="M130 235Q181 256 235 232T315 244" fill="none" stroke-width="21"/><path d="M130 235Q181 256 235 232T315 244" fill="none" stroke-width="16" stroke="#ffc655"/>
<path d="M140 232l-2 8m13-6-1 5m12-3-1 9m13-9v5m11-5 1 8m10-10 1 5m10-8 2 8m9-12 2 5m8-10 4 8m8-12 2 5m10-8 2 8m10-10v5m12-5-2 8m14-5-2 5m13 0-4 7" stroke-width="2"/>
</g></svg>`;

let en = false,
  screen = "welcome",
  id = 0,
  oi = 0,
  field = 0,
  query = "",
  mode = "",
  auth = {},
  filter = 0,
  source = "",
  record,
  buf = "",
  replace = true,
  notice,
  prior = "home";
const t = (u, e) => (en ? e : u),
  esc = (v) =>
    String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
const b = (a, u, e, k = "", c = "") =>
    `<button type="button" class="${c}" data-a="${a}">${k ? ic(k) : ""}${t(u, e)}</button>`,
  go = (s, u, e, k, c) => b("go:" + s, u, e, k, c),
  P = (a, u, e, k) => b(a, u, e, k, "primary"),
  S = (a, u, e, k) => b(a, u, e, k, "secondary"),
  note = (u, e) => '<div class="muted">' + t(u, e) + "</div>",
  input = (key, u, e, v = "", attrs = "") =>
    `<label>${t(u, e)}<input id="${key}" value="${esc(v)}" ${attrs}></label>`,
  ico = (k, c = "") => '<span class="ico ' + c + '">' + ic(k, 24) + "</span>",
  item = (a, k, title, sub = "", c = "") =>
    `<button class="item" data-a="${a}">${ico(k, c)}<span class="grow">${title}<small>${sub}</small></span>${ic(en ? "chevron-right" : "chevron-left", 18)}</button>`;
const day = (d = 0) => {
  let x = new Date();
  x.setDate(x.getDate() + d);
  return new Date(x - x.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const names = [
  ["لمبائی", "Length"],
  ["بازو", "Sleeve"],
  ["تیرا", "Shoulder"],
  ["گلا", "Neck"],
  ["شلوار", "Shalwar"],
  ["پائنچہ؟", "Opening?"],
  ["اضافی", "Extra"],
  ["کف", "Cuff"],
  ["چھاتی", "Chest"],
  ["گھیرا", "Hem"],
];
const seed = () => ({
  shop: "",
  owner: "",
  phone: "",
  big: false,
  custom: [],
  people: [
    ["علی", "Ali", ["41", "24", "18", "15", "39", "10", "14"]],
    ["عمر", "Umar", ["42", "24½", "19", "16", "40", "11", "15"]],
    ["حسن", "Hasan", ["36", "21", "16", "13", "35", "9", "12"]],
  ].map(([name, alias, v]) => ({
    name,
    alias,
    phone: "03000000000",
    family: "گل",
    history: [{ date: day(-7), v, style: [], notes: "", image: "sample" }],
  })),
  orders: [
    {
      person: 0,
      due: day(),
      qty: 1,
      total: 2200,
      paid: 1000,
      status: 1,
      version: 0,
      notes: "",
    },
    {
      person: 1,
      due: day(3),
      qty: 2,
      total: 4000,
      paid: 4000,
      status: 0,
      version: 0,
      notes: "",
    },
  ],
});
let db = seed(),
  draft = null,
  failed = false;
try {
  db = JSON.parse(localStorage.naapRepo || "null") || db;
  draft = JSON.parse(localStorage.naapRepoDraft || "null");
} catch {
  failed = true;
}
function toast(msg) {
  $("toast").textContent = msg;
  clearTimeout(notice);
  notice = setTimeout(() => ($("toast").textContent = ""), 3000);
}
function save() {
  try {
    localStorage.naapRepo = JSON.stringify(db);
    localStorage.naapRepoDraft = JSON.stringify(draft);
    failed = false;
    return true;
  } catch {
    failed = true;
    toast(
      t(
        "فون پر محفوظ نہیں ہوا۔ نقل بنائیں",
        "Local save failed. Export a copy.",
      ),
    );
    return false;
  }
}
const person = () => db.people[id],
  latest = () => person().history.at(-1),
  who = (p) => esc(en && p.alias ? p.alias : p.name),
  labels = () =>
    names
      .map((a, i) => db.custom[i] || t(...a))
      .concat(db.custom.slice(names.length)),
  stage = () => [
    t("نیا", "New"),
    t("سلائی جاری", "Sewing"),
    t("تیار", "Ready"),
    t("دے دیا", "Delivered"),
  ];
const tour = [
  ["welcome", "تعارف", "Welcome"],
  ["signup", "اکاؤنٹ بنائیں", "Create account"],
  ["login", "لاگ اِن", "Sign in"],
  ["home", "ہوم", "Shop home"],
  ["add", "نیا گاہک", "New customer"],
  ["measure", "ناپ لکھیں", "Record measurements"],
  ["people", "رجسٹر", "Customer register"],
  ["orders", "آرڈر", "Orders & delivery"],
  ["backup", "نقل اور بحالی", "Backup & recovery"],
  ["settings", "ترتیبات", "Settings & help"],
];
const brand =
  '<span class="logo" aria-hidden="true">' +
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="26" fill="#006653"/><g fill="#ffd078"><rect x="59" y="13" width="13" height="11" rx="3"/><rect x="83" y="34" width="6" height="20" rx="3"/><path d="M23 49h6v9h-6zM25 57h2v11h-2z"/><circle cx="20" cy="66" r="3"/></g><path fill="#fff9e9" d="M16 48V36Q16 26 27 26H70Q80 26 80 36V69H55V57Q55 43 42 43H35V51H16Z"/><rect x="11" y="71" width="77" height="10" rx="5" fill="#fff9e9"/><circle cx="67" cy="40" r="7" fill="#006653"/><path d="M67 40l3-3" stroke="#ffd078" stroke-width="3" stroke-linecap="round"/><path d="M19 76H80" stroke="#006653" stroke-width="2" stroke-dasharray="5 4"/></svg>' +
  "</span>";
function show(s, title = "", body = "", back = "", tab = "") {
  if (screen !== s && !failed) $("toast").textContent = "";
  screen = s;
  tab = "";
  shell();
  $("view").innerHTML =
    (title
      ? `<header>${back ? b("go:" + back, "", "", en ? "arrow-left" : "arrow-right") : '<span class="line">' + brand + "</span>"}<b class="grow">${title}</b>${b("lang", "EN", "اردو")}</header>`
      : "") +
    '<main tabindex="-1" class="' +
    (s === "welcome" ? "welcome" : "") +
    '">' +
    (failed ? note("محفوظ نہیں ہوا", "Storage unavailable") : "") +
    body +
    "</main>" +
    (tab
      ? "<nav>" +
        [
          ["home", "گھر", "Home", "house"],
          ["people", "رجسٹر", "Register", "book-open"],
          ["orders", "آرڈر", "Orders", "clipboard-list"],
          ["backup", "نقل", "Backup", "hard-drive-download"],
          ["settings", "مزید", "More", "menu"],
        ]
          .map(([a, u, e, k]) => go(a, u, e, k, tab === a ? "active" : ""))
          .join("") +
        "</nav>"
      : "");
  document.querySelectorAll("button").forEach((x) => {
    if (!x.textContent.trim()) x.ariaLabel = t("واپس", "Back");
  });
  document.querySelector("main").focus({ preventScroll: true });
}
const authNote = () =>
  note(
    "یہ مشق ہے۔ فرضی نمبر استعمال کریں۔ کوئی پیغام نہیں بھیجا جائے گا۔",
    "Preview only. Use a dummy number. No SMS will be sent.",
  );
function legacy(s) {
  const p = person(),
    nm = who(p),
    r = latest(),
    o = db.orders[oi],
    head = t("ناپ", "Naap"),
    cust = t("گاہک", "Customers");
  switch (s) {
    case "welcome":
      return show(
        s,
        "",
        `<div class="row"><span class="line word">${brand} ${head}</span>${b("lang", "English", "اردو", "globe")}</div>${art}<div><h1>${t("آپ کا ناپ رجسٹر", "Your tailoring register")}</h1><p>${t("ہر گاہک کا ناپ فون میں لکھیں، نام یا نمبر سے ڈھونڈیں اور الگ نقل رکھیں۔", "Save measurements, find a customer by name or phone, and keep a spare copy.")}</p></div>` +
          P("go:signup", "نیا اکاؤنٹ بنائیں", "Create account", "user-plus") +
          S("go:login", "لاگ اِن کریں", "Sign in", "log-in") +
          b("go:home", "پہلے ایپ دیکھیں", "Explore sample shop", "eye"),
      );
    case "flow":
      return show(
        s,
        t("تمام مراحل", "Preview menu"),
        authNote() + tour.map(([a, u, e]) => S("jump:" + a, u, e)).join(""),
        "welcome",
      );
    case "signup":
    case "login":
    case "recover": {
      let up = s === "signup",
        rec = s === "recover";
      return show(
        s,
        rec
          ? t("اکاؤنٹ واپس لیں", "Recover account")
          : up
            ? t("نیا اکاؤنٹ", "Create account")
            : t("لاگ اِن", "Sign in"),
        art +
          authNote() +
          input(
            "tel",
            "موبائل نمبر",
            "Mobile number",
            db.phone || "03000000000",
            "dir=ltr inputmode=tel maxlength=15",
          ) +
          P("verify:" + s, "کوڈ حاصل کریں", "Get code", "message-square") +
          (s === "login"
            ? S("go:recover", "نمبر بدل گیا؟", "Changed your number?")
            : "") +
          go("home", "نمونہ دیکھیں", "Explore sample shop"),
        "welcome",
      );
    }
    case "otp":
      return show(
        s,
        t("نمبر کی تصدیق", "Verify number"),
        "<h2 dir=ltr>" +
          auth.phone +
          "</h2>" +
          note("مشق کا کوڈ 1234 ہے۔", "Demo code is 1234.") +
          input(
            "code",
            "چار ہندسوں کا کوڈ",
            "4-digit code",
            "",
            "dir=ltr inputmode=numeric maxlength=4 autocomplete=one-time-code",
          ) +
          P("confirm", "تصدیق کریں", "Verify", "check") +
          S("resend", "دوبارہ کوڈ لیں", "Resend code"),
        mode,
      );
    case "setup":
    case "account":
      return show(
        s,
        t("دکان کی معلومات", "Shop details"),
        input("shop", "دکان کا نام", "Shop name", db.shop, "maxlength=60") +
          input("owner", "آپ کا نام", "Your name", db.owner, "maxlength=55") +
          input(
            "mobileNumber",
            "موبائل نمبر",
            "Mobile number",
            s === "setup" ? auth.phone : db.phone,
            "dir=ltr inputmode=tel",
          ) +
          P("shop", "محفوظ کریں", "Save shop", "check"),
        s === "setup" ? "signup" : "settings",
      );
    case "home":
      return show(
        s,
        esc(db.shop) || t("ناپ رجسٹر", "Naap"),
        `<div class="hero row"><div class="grow"><p>${t("السلام علیکم", "Welcome")} ${esc(db.owner)}</p><h1>${db.people.length} ${cust}</h1><p>${db.orders.filter((x) => x.status < 3 && x.due <= day()).length} ${t("آرڈر آج تک دینے ہیں", "orders due by today")}</p></div>${art}</div>` +
          S(
            "go:people",
            "نام یا نمبر سے تلاش کریں",
            "Search name or number",
            "search",
          ) +
          (draft
            ? item(
                "resume",
                "pencil",
                t("ادھورا ناپ مکمل کریں", "Resume draft"),
                who(db.people[draft.id]),
                "gold",
              )
            : "") +
          '<div class="grid">' +
          [
            ["go:add", "user-plus", "نیا گاہک", "New customer", ""],
            ["pick", "ruler", "ناپ لکھیں", "Take measurements", "gold"],
            [
              "go:orders",
              "clipboard-list",
              "آرڈر دیکھیں",
              "View orders",
              "blue",
            ],
            [
              "go:backup",
              "hard-drive-download",
              "نقل بنائیں",
              "Make backup",
              "pink",
            ],
          ]
            .map(
              ([a, k, u, e, c]) =>
                `<button class="tile" data-a="${a}">${ico(k, c)}${t(u, e)}</button>`,
            )
            .join("") +
          "</div><h2>" +
          t("حالیہ گاہک", "Recent customers") +
          "</h2>" +
          db.people
            .map((x, i) => i)
            .reverse()
            .slice(0, 3)
            .map(row)
            .join("") +
          "<p>" +
          t(
            "پہلے تین ریکارڈ نمونے ہیں۔",
            "The first three records are examples.",
          ) +
          "</p>",
        "",
        "home",
      );
    case "people":
      return show(
        s,
        cust,
        (pick ? note("گاہک منتخب کریں", "Select a customer") : "") +
          input(
            "search",
            "نام، خاندان یا فون نمبر",
            "Name, family or phone",
            query,
            "type=search",
          ) +
          P("go:add", "نیا گاہک", "New customer", "user-plus") +
          '<div id="list">' +
          results() +
          "</div>",
        "home",
        "people",
      );
    case "add":
    case "edit":
    case "family": {
      let edit = s === "edit",
        f = s === "family";
      return show(
        s,
        edit
          ? t("تفصیل بدلیں", "Edit details")
          : f
            ? t("گھر کا فرد شامل کریں", "Add family member")
            : t("نیا گاہک", "New customer"),
        input(
          "name",
          "گاہک کا نام",
          "Customer name",
          edit ? p.name : "",
          "maxlength=55",
        ) +
          input(
            "mobileNumber",
            "موبائل نمبر (اختیاری)",
            "Phone (optional)",
            edit || f ? p.phone : "",
            "dir=ltr inputmode=tel",
          ) +
          input(
            "family",
            "خاندان یا شناخت",
            "Family or identifier",
            edit || f ? p.family : "",
            "maxlength=60",
          ) +
          "<p>" +
          t(
            "گھر کے سب افراد کے لیے ایک ہی نمبر لکھ سکتے ہیں۔",
            "Family members can share a number.",
          ) +
          "</p>" +
          (!edit
            ? P("customer:measure", "ناپ لکھیں", "Take measurements", "ruler")
            : "") +
          S("customer:save", "محفوظ کریں", "Save details", "check"),
        edit || f ? "profile" : "people",
      );
    }
    case "profile":
      return show(
        s,
        nm,
        '<div class="row"><div><bdi>' +
          esc(p.phone) +
          "</bdi><p>" +
          esc(p.family) +
          "</p></div>" +
          go("edit", "تبدیل کریں", "Edit", "pencil") +
          "</div>" +
          P(
            "start",
            r ? "ناپ بدلیں" : "ناپ لکھیں",
            r ? "Update measurements" : "Record measurements",
            "ruler",
          ) +
          (r
            ? S(
                "go:order",
                "اسی ناپ پر آرڈر",
                "Order with this fit",
                "clipboard-plus",
              ) +
              summary(r) +
              go("history", "پرانے ناپ", "Measurement history", "rewind")
            : "") +
          item(
            "go:family",
            "users",
            t("گھر کا فرد شامل کریں", "Add family member"),
          ) +
          db.people
            .map((x, i) =>
              i !== id &&
              ((p.phone && x.phone === p.phone) ||
                (p.family && p.family === x.family))
                ? row(i)
                : "",
            )
            .join("") +
          tickets(id),
        "people",
        "people",
      );
    case "history":
      return show(
        s,
        nm,
        p.history
          .map(
            (x, i) =>
              "<h2>#" +
              (i + 1) +
              " · " +
              x.date +
              "</h2>" +
              summary(x) +
              S("reuse:" + i, "اس ناپ سے شروع کریں", "Use as starting point"),
          )
          .reverse()
          .join(""),
        "profile",
      );
    case "image":
      return show(
        s,
        t("رجسٹر کی تصویر", "Register photo"),
        '<img class="picture" alt="Register" src="' +
          (source === "sample" ? photo : source) +
          '">',
        prior,
      );
    case "measure":
      id = draft.id;
      return measure();
    case "details":
      return details();
    case "review":
      return show(
        s,
        t("ناپ چیک کریں", "Check measurements"),
        "<h2>" +
          nm +
          "</h2>" +
          summary(draft.r) +
          P("finish", "ناپ محفوظ کریں", "Save measurements", "check") +
          S("go:measure", "درست کریں", "Correct measurements"),
        "details",
      );

    case "order":
      return show(
        s,
        t("نیا آرڈر", "New order"),
        "<h2>" +
          nm +
          "</h2><p>" +
          t("شلوار قمیض", "Shalwar kameez") +
          " · " +
          r.date +
          "</p>" +
          input(
            "qty",
            "جوڑوں کی تعداد",
            "Number of suits",
            1,
            "type=number min=1",
          ) +
          input("due", "دینے کی تاریخ", "Delivery date", day(7), "type=date") +
          input(
            "total",
            "کل رقم (روپے)",
            "Total (Rs)",
            0,
            "type=number min=0",
          ) +
          input("paid", "وصول رقم", "Received", 0, "type=number min=0") +
          input("notes", "کپڑا اور ہدایات", "Fabric and instructions") +
          P("place", "آرڈر محفوظ کریں", "Save order", "check"),
        "profile",
      );
    case "orders":
      return show(
        s,
        t("آرڈر", "Orders"),
        P("orderpick", "نیا آرڈر", "New order", "plus") +
          "<label>" +
          t("حالت", "Status") +
          '<select id="filter">' +
          [t("تمام", "All"), ...stage(), t("آج تک", "Due by today")]
            .map(
              (v, i) =>
                '<option value="' +
                i +
                '" ' +
                (i === filter ? "selected" : "") +
                ">" +
                v +
                "</option>",
            )
            .join("") +
          "</select></label>" +
          (tickets() || "<p>" + t("کوئی آرڈر نہیں", "No orders") + "</p>"),
        "home",
        "orders",
      );
    case "ticket":
      return show(
        s,
        t("آرڈر", "Order") + " #" + (oi + 1),
        '<div class="hero"><p>' +
          stage()[o.status] +
          "</p><h1>" +
          nm +
          "</h1><bdi>" +
          o.due +
          "</bdi> · " +
          o.qty +
          " " +
          t("جوڑے", "suits") +
          "<p>" +
          esc(o.notes) +
          "</p></div>" +
          (o.status < 3
            ? P(
                "nextstage",
                stage()[o.status + 1] + " کریں",
                "Mark " + stage()[o.status + 1],
                "check",
              )
            : "") +
          (o.status
            ? b("prevstage", "پچھلی حالت", "Undo status", "undo-2")
            : "") +
          "<h2>" +
          t("باقی رقم", "Balance") +
          " · Rs " +
          (o.total - o.paid) +
          "</h2><p>" +
          t("کل رقم", "Total") +
          " " +
          o.total +
          "</p>" +
          input(
            "received",
            "اب تک وصول رقم",
            "Total received",
            o.paid,
            "type=number",
          ) +
          S("pay", "رقم محفوظ کریں", "Update payment", "banknote") +
          summary(p.history[o.version]) +
          go("profile", "گاہک دیکھیں", "Customer details", "user"),
        "orders",
      );
    case "backup":
      return show(
        s,
        t("رجسٹر کی نقل", "Backup & recovery"),
        '<div class="hero">' +
          ic("hard-drive-download", 34) +
          "<h2>" +
          db.people.length +
          " " +
          cust +
          " · " +
          db.orders.length +
          " " +
          t("آرڈر", "orders") +
          "</h2><p>" +
          t(
            "ریکارڈ صرف اس براؤزر میں ہے۔",
            "Records are local to this browser.",
          ) +
          "</p></div>" +
          note(
            "کلاؤڈ بند ہے۔ فون کھو جانے سے پہلے نقل کسی دوسری محفوظ جگہ رکھیں۔ فائل پر پاس ورڈ نہیں ہے۔",
            "No cloud sync. Store the file somewhere safe off this phone. The file is unencrypted.",
          ) +
          P("export", "نقل ڈاؤن لوڈ کریں", "Download backup", "download") +
          item(
            "go:restore",
            "upload",
            t("نقل سے واپس لائیں", "Restore a backup"),
            t(
              "نئے فون پر پرانا رجسٹر کھولیں",
              "Open your register on a new phone",
            ),
            "blue",
          ) +
          "<p>" +
          t(
            "تصاویر، پرانے ناپ اور آرڈر بھی نقل میں شامل ہیں۔",
            "Includes photos, measurement history and orders.",
          ) +
          "</p>",
        "home",
        "backup",
      );
    case "restore":
      return show(
        s,
        t("رجسٹر واپس لائیں", "Restore register"),
        note(
          "پہلے موجودہ ریکارڈ کی نقل بنا لیں۔",
          "Back up current data first.",
        ) +
          S("export", "موجودہ نقل بنائیں", "Export current data", "download") +
          input(
            "file",
            "ناپ کی فائل چنیں",
            "Select Naap backup",
            "",
            'type=file accept=".json"',
          ) +
          '<div id="preview"></div>',
        "backup",
      );
    case "settings":
      return show(
        s,
        t("مزید", "More"),
        item(
          "go:account",
          "store",
          t("دکان کی معلومات", "Shop details"),
          esc(db.shop),
        ) +
          item(
            "lang",
            "globe",
            "اردو / English",
            t("زبان بدلیں", "Change language"),
            "blue",
          ) +
          item(
            "big",
            "type",
            t("بڑی لکھائی", "Large type"),
            db.big ? t("چالو", "On") : t("بند", "Off"),
            "gold",
          ) +
          item("go:template", "ruler", t("ناپ کے خانے", "Measurement fields")) +
          item(
            "go:help",
            "circle-question-mark",
            t("مدد اور رازداری", "Help & privacy"),
          ) +
          item("go:flow", "layout-grid", t("تمام مراحل", "Preview menu")) +
          S("logout", "لاگ آؤٹ", "Sign out", "log-out"),
        "home",
        "settings",
      );
    case "template":
      return show(
        s,
        t("ناپ کے خانے", "Measurement fields"),
        note(
          "نام بدلنے سے پرانے ناپ کا عنوان بھی بدل جائے گا۔ ترتیب وہی رکھیں۔",
          "Labels also change on older records. Keep the same meaning.",
        ) +
          labels()
            .map((l, i) =>
              input(
                "l" + i,
                "خانہ " + (i + 1),
                "Field " + (i + 1),
                l,
                "maxlength=24",
              ),
            )
            .join("") +
          input("extra", "ایک نیا خانہ", "Add a field", "", "maxlength=24") +
          P("template", "محفوظ کریں", "Save", "check"),
        "settings",
      );
    case "help":
      return show(
        s,
        t("مدد", "Help"),
        [
          [
            "گاہک کیسے ڈھونڈیں؟",
            "Find a customer",
            "رجسٹر میں نام یا فون نمبر لکھیں۔",
            "Search the register by name or phone.",
          ],
          [
            "ناپ کیسے لکھیں؟",
            "Enter a measurement",
            "پہلے عدد لکھیں، پھر کسر دبائیں، مثلاً 43 اور ½۔ خانہ بدلنے کے لیے اگلا دبائیں۔",
            "Tap 43 then ½. Choose Next or tap any field.",
          ],
          [
            "پرانا ناپ کیسے رکھیں؟",
            "Reuse measurements",
            "گاہک کھول کر اسی ناپ پر آرڈر دبائیں۔",
            "Open a profile and choose Order with this fit.",
          ],
          [
            "ریکارڈ کہاں ہے؟",
            "Privacy",
            "یہ نمونہ ہے۔ اصل معلومات نہ لکھیں۔ لاگ آؤٹ سے ریکارڈ بند نہیں ہوتا۔ براؤزر صاف کرنے سے ریکارڈ مٹ سکتا ہے۔",
            "Demo only. Avoid real data. Sign-out does not secure local records. Clearing browser data can erase them.",
          ],
        ]
          .map(
            ([u, e, a, z]) =>
              '<div class="card"><b>' +
              t(u, e) +
              "</b><p>" +
              t(a, z) +
              "</p></div>",
          )
          .join("") + S("go:backup", "نقل بنائیں", "Make backup"),
        "settings",
      );
  }
}
function row(i) {
  let x = db.people[i];
  return item(
    "person:" + i,
    "user-round",
    who(x),
    "<bdi>" + esc(x.phone) + "</bdi> · " + esc(x.family),
    ["", "gold", "blue", "pink"][i % 4],
  );
}
function results() {
  return (
    db.people
      .map((x, i) =>
        [x.name, x.phone, x.alias, x.family]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())
          ? row(i)
          : "",
      )
      .reverse()
      .join("") || note("گاہک نہیں ملا", "No matches")
  );
}
function tickets(i) {
  return db.orders
    .map((x, j) =>
      (
        i !== undefined
          ? x.person === i
          : !filter ||
            filter === x.status + 1 ||
            (filter === 5 && x.due <= day() && x.status < 3)
      )
        ? item(
            "ticket:" + j,
            "clipboard-list",
            who(db.people[x.person]) + " #" + (j + 1),
            x.due + " · " + stage()[x.status],
            ["gold", "blue", "", "pink"][x.status],
          )
        : "",
    )
    .reverse()
    .join("");
}
const styles = [
  ["چورس دامن", "Straight hem"],
  ["گول دامن", "Round hem"],
  ["کالر", "Collar"],
  ["بین", "Band"],
  ["کف", "Cuffs"],
  ["جیب", "Pocket"],
];
function summary(r) {
  return (
    '<div class="card"><p>' +
    t("شلوار قمیض · انچ", "Shalwar kameez · inches") +
    "</p>" +
    r.v
      .map((v, i) =>
        v
          ? '<div class="row"><span>' +
            esc(labels()[i]) +
            "</span><bdi>" +
            esc(v) +
            "</bdi></div>"
          : "",
      )
      .join("") +
    "<b>" +
    r.style.map((i) => t(...styles[i])).join(" · ") +
    "</b><p>" +
    esc(r.notes) +
    "</p>" +
    (r.image
      ? S(
          "image:" + person().history.indexOf(r),
          "رجسٹر کی تصویر",
          "View register photo",
          "image",
        )
      : "") +
    (r.image === "sample"
      ? note("یہ فرضی ناپ ہیں۔", "Fictional sample measurements.")
      : "") +
    "</div>"
  );
}
function begin(base) {
  draft = {
    id,
    r: base
      ? structuredClone(base)
      : { v: [], notes: "", style: [], image: "" },
  };
  draft.r.date = day();
  save();
  select(0);
}
function select(i) {
  field = i;
  draft.field = i;
  buf = draft.r.v[i] || "";
  replace = true;
  measure();
}
function details() {
  let r = draft.r;
  show(
    "details",
    t("سلائی کی تفصیل", "Stitching details"),
    "<h2>" +
      who(person()) +
      '</h2><div class="grid">' +
      styles
        .map(([u, e], i) =>
          b(
            "style:" + i,
            u,
            e,
            r.style.includes(i) ? "check" : "",
            r.style.includes(i) ? "selected" : "field",
          ),
        )
        .join("") +
      "</div><label>" +
      t("خاص ہدایات", "Special instructions") +
      '<textarea id="memo" rows=3>' +
      esc(r.notes) +
      "</textarea></label>" +
      input(
        "pic",
        "رجسٹر کی تصویر لگائیں",
        "Attach register photo",
        "",
        'type=file accept="image/jpeg,image/png,image/webp"',
      ) +
      (r.image
        ? '<img alt="Register" class="picture" style="max-height:160px;object-fit:contain" src="' +
          (r.image === "sample" ? photo : r.image) +
          '">' +
          b("remove", "تصویر ہٹائیں", "Remove photo", "x")
        : "") +
      P("check", "ناپ چیک کریں", "Review measurements", "check"),
    "measure",
  );
}

let pick = "",
  pending,
  imported;
const val = (k) => $(k).value.trim(),
  bad = () => toast(t("درست معلومات لکھیں", "Check your entries"));
function start(base) {
  if (draft) {
    if (draft.id === id && base === latest()) return act("resume");
    if (
      !confirm(
        t("ادھورا ناپ ہٹا کر نیا ناپ لکھیں؟", "Replace the unfinished draft?"),
      )
    )
      return page("profile");
  }
  begin(base);
}
function legacyAction(action) {
  const [a, x] = action.split(":"),
    i = Number(x);
  switch (a) {
    case "jump":
      pick = "";
      query = "";
      if (x === "measure") {
        if (draft) return act("resume");
        id = 0;
        return begin(latest());
      }
      return page(x);
    case "go":
      if (x === "people") {
        query = "";
        pick = "";
      }
      if (x === "home") pick = "";
      if (x === "orders") filter = 0;
      return page(x);
    case "lang": {
      const vals = [
        ...document.querySelectorAll("main input:not([type=file]),textarea"),
      ].map((n) => [n.id, n.value]);
      en = !en;
      page(screen);
      for (let [k, v] of vals) if ($(k)) $(k).value = v;
      return;
    }
    case "verify":
      auth.phone = val("tel").replace(/[ -]/g, "");
      if (!/^(03\d{9}|\+923\d{9})$/.test(auth.phone))
        return toast(
          t(
            "نمبر 03 سے شروع کریں، کل 11 ہندسے",
            "Use 11 digits starting with 03",
          ),
        );
      mode = x;
      return page("otp");
    case "resend":
      return toast(t("مشق کا کوڈ 1234", "Demo code 1234"));
    case "confirm":
      if (val("code") !== "1234")
        return toast(t("کوڈ درست نہیں", "Incorrect code"));
      return page(
        mode === "signup" ? "setup" : mode === "recover" ? "restore" : "home",
      );
    case "shop":
      if (!val("shop")) return bad();
      db.shop = val("shop");
      db.owner = val("owner");
      db.phone = val("mobileNumber");
      save();
      return page("home");
    case "pick":
    case "orderpick":
      pick = a;
      query = "";
      return page("people");
    case "person":
      id = i;
      {
        let w = pick;
        pick = "";
        if (w === "pick") return start(latest());
        if (w === "orderpick" && latest()) return page("order");
        return page("profile");
      }
    case "customer": {
      let name = val("name"),
        phone = val("mobileNumber"),
        family = val("family");
      if (!name) return toast(t("نام لکھیں", "Enter a name"));
      if (screen === "edit")
        Object.assign(person(), { name, phone, family, alias: "" });
      else id = db.people.push({ name, phone, family, history: [] }) - 1;
      pick = "";
      save();
      return x === "measure" ? start() : page("profile");
    }
    case "start":
      return start(latest());
    case "reuse":
      return start(person().history[i]);
    case "resume":
      id = draft.id;
      return select(draft.field || 0);
    case "pause":
      draft.field = field;
      save();
      return page("home");
    case "field":
      return select(i);
    case "key": {
      if (x === "→") {
        if (field === labels().length - 1) return details();
        return select(field + 1);
      }
      if (x === "C") buf = "";
      else if (x === "⌫") buf = buf.slice(0, -1);
      else if ("¼½¾".includes(x)) buf = buf.replace(/[¼½¾]/, "") + x;
      else if (replace || /[¼½¾]/.test(buf)) buf = x;
      else if (buf.length < 3) buf += x;
      replace = false;
      draft.r.v[field] = buf;
      draft.field = field;
      save();
      $("val").textContent = $("v" + field).textContent = buf || "—";
      return;
    }
    case "style": {
      let a = draft.r.style;
      if (a.includes(i)) a.splice(a.indexOf(i), 1);
      else {
        if (i < 4) draft.r.style = a.filter((n) => n !== (i ^ 1));
        draft.r.style.push(i);
      }
      save();
      return details();
    }
    case "remove":
      draft.r.image = "";
      save();
      return details();
    case "check":
      if (!draft.r.v.some(Boolean) && !draft.r.image)
        return toast(t("ناپ یا تصویر شامل کریں", "Add a measurement or photo"));
      return page("review");
    case "finish":
      person().history.push(draft.r);
      draft = null;
      save();
      page("profile");
      if (!failed) toast(t("ناپ محفوظ ہو گیا", "Measurements saved"));
      return;
    case "image":
      source = (i < 0 ? draft.r : person().history[i]).image;
      prior = screen;
      return page("image");
    case "place": {
      let qty = +val("qty"),
        due = val("due"),
        paid = +val("paid"),
        total = +val("total");
      if (
        !Number.isInteger(qty) ||
        qty < 1 ||
        !due ||
        paid < 0 ||
        paid > total ||
        ![paid, total].every(Number.isSafeInteger)
      )
        return bad();
      oi =
        db.orders.push({
          qty,
          due,
          paid,
          total,
          notes: val("notes"),
          person: id,
          version: person().history.length - 1,
          status: 0,
        }) - 1;
      save();
      return page("ticket");
    }
    case "ticket":
      oi = i;
      id = db.orders[i].person;
      return page("ticket");
    case "nextstage":
    case "prevstage":
      db.orders[oi].status += a === "nextstage" ? 1 : -1;
      save();
      return page("ticket");
    case "pay": {
      let n = +val("received");
      if (!Number.isSafeInteger(n) || n < 0 || n > db.orders[oi].total)
        return bad();
      db.orders[oi].paid = n;
      save();
      page("ticket");
      return toast(t("رقم درج ہو گئی", "Payment updated"));
    }
    case "template": {
      let a = labels().map((l, i) => val("l" + i) || l);
      if (val("extra")) a.push(val("extra"));
      db.custom = a.map((l, i) => (names[i]?.includes(l) ? "" : l));
      save();
      return page("settings");
    }
    case "big":
      db.big = !db.big;
      save();
      return page("settings");
    case "logout":
      pick = "";
      query = "";
      return page("welcome");
    case "export": {
      let l = document.createElement("a");
      l.href = URL.createObjectURL(
        new Blob([JSON.stringify({ naap: 1, db, draft })], {
          type: "application/json",
        }),
      );
      l.download = "Naap-" + day() + ".json";
      l.click();
      setTimeout(() => URL.revokeObjectURL(l.href), 5000);
      return;
    }
    case "restore":
      if (
        imported &&
        confirm(
          t(
            "موجودہ ریکارڈ کی جگہ یہ نقل لگائیں؟",
            "Replace current data with this backup?",
          ),
        )
      ) {
        db = imported.db;
        draft = imported.draft;
        id = oi = 0;
        imported = null;
        save();
        return page("home");
      }
  }
}
document.addEventListener("click", (e) => {
  let z = e.target.closest("button[data-a]");
  if (z) act(z.dataset.a);
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    query = e.target.value;
    $("list").innerHTML = results();
  }
  if (e.target.id === "memo") {
    draft.r.notes = e.target.value;
    save();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    screen === "measure" &&
    !e.ctrlKey &&
    !e.metaKey &&
    (/^[0-9]$/.test(e.key) || e.key === "Backspace" || e.key === "ArrowRight")
  ) {
    e.preventDefault();
    act("key:" + ({ Backspace: "⌫", ArrowRight: "→" }[e.key] || e.key));
  }
});
function valid(z) {
  let d = z.db,
    str = (v) => typeof v === "string",
    idx = (a, i) => Number.isInteger(i) && !!a[i],
    rec = (r) =>
      Array.isArray(r.v) &&
      r.v.every((v) => v === null || str(v)) &&
      str(r.date) &&
      /^\d{4}-\d\d-\d\d$/.test(r.date) &&
      Array.isArray(r.style) &&
      r.style.every((i) => idx(styles, i)) &&
      str(r.image) &&
      (!r.image ||
        r.image === "sample" ||
        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r.image));
  return (
    z.naap === 1 &&
    Array.isArray(d.people) &&
    d.people.length &&
    d.people.every(
      (p) => str(p.name) && Array.isArray(p.history) && p.history.every(rec),
    ) &&
    Array.isArray(d.custom) &&
    d.custom.every(str) &&
    Array.isArray(d.orders) &&
    d.orders.every(
      (o) =>
        idx(d.people, o.person) &&
        idx(d.people[o.person].history, o.version) &&
        idx(stage(), o.status) &&
        [o.qty, o.total, o.paid].every(Number.isSafeInteger) &&
        str(o.due) &&
        /^\d{4}-\d\d-\d\d$/.test(o.due),
    ) &&
    (!z.draft ||
      (idx(d.people, z.draft.id) &&
        rec(z.draft.r) &&
        (!z.draft.field ||
          (Number.isInteger(z.draft.field) &&
            z.draft.field > 0 &&
            z.draft.field < Math.max(10, d.custom.length)))))
  );
}
document.addEventListener("change", async (e) => {
  let n = e.target;
  if (n.id === "jump") return act("jump:" + n.value);
  if (n.id === "filter") {
    filter = +n.value;
    return page("orders");
  }
  let f = n.files?.[0];
  if (!f) return;
  if (n.id === "pic") {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 2000000)
      return toast(
        t("دو ایم بی تک JPG یا PNG منتخب کریں", "Choose JPG or PNG under 2 MB"),
      );
    let rd = new FileReader(),
      d = draft;
    rd.onload = () => {
      if (d === draft) {
        draft.r.image = rd.result;
        save();
        if (screen === "details") details();
      }
    };
    rd.readAsDataURL(f);
  }
  if (n.id === "file") {
    imported = null;
    try {
      let z = JSON.parse(await f.text());
      if (!valid(z)) throw Error();
      imported = z;
      $("preview").innerHTML =
        note(
          z.db.people.length + " گاہک، " + z.db.orders.length + " آرڈر",
          z.db.people.length + " customers, " + z.db.orders.length + " orders",
        ) +
        b(
          "restore",
          "موجودہ ریکارڈ بدلیں",
          "Replace current records",
          "upload",
          "danger",
        );
    } catch {
      $("preview").innerHTML = note("فائل درست نہیں", "Invalid backup file");
    }
  }
});
const routes = [
  ["home", "house", "گھر", "Home"],
  ["add", "ruler", "نیا ناپ", "New measurement"],
  ["people", "book-open", "رجسٹر", "Find a customer"],
  ["capture", "camera", "تصویر", "Register photo"],
  ["welcome", "log-in", "اکاؤنٹ", "Sign up & login"],
  ["plan", "calendar-days", "ماہانہ فیس", "Monthly plan"],
  ["device", "smartphone", "فون بدلیں", "Device & activity"],
  ["backup", "hard-drive-download", "نقل", "Backup & restore"],
  ["more", "menu", "مزید", "More options"],
];
const states = [
  ["online", "انٹرنیٹ چل رہا ہے", "Online · active"],
  ["offline", "انٹرنیٹ بند ہے", "Offline · 3 days left"],
  ["sms", "صرف موبائل سگنل", "SMS only · check due"],
  ["none", "سگنل نہیں", "No signal · check due"],
  ["expired", "فیس باقی ہے", "Plan expired"],
  ["grace", "فیس کی مہلت", "Payment grace period"],
  ["new", "نیا فون", "New phone / reinstall"],
  ["trial", "مفت آزمائش", "Free trial"],
];
let scenario = "online",
  net = "online",
  expiry = day(22),
  until = day(7),
  logged = true,
  trial = false,
  grace = false,
  amount = 299,
  paidDate = "",
  smsOk = false,
  priorDemo = "home",
  eventLog = [],
  payment = "EasyPaisa",
  demoNumber = "03000000000",
  newPhone = false,
  photoMode = false,
  lockedFrom = "home",
  previous = "home";
const expired = () => expiry < day() && !grace,
  locked = () => expired() || until < day(),
  online = () => net === "online",
  linkIcon = () => (online() ? "wifi" : net === "none" ? "wifi-off" : "signal"),
  linkName = () =>
    online()
      ? t("انٹرنیٹ موجود", "Online")
      : net === "none"
        ? t("سگنل نہیں", "No signal")
        : t("انٹرنیٹ بند", "Offline");
function log(u, e) {
  eventLog.unshift([
    u,
    e,
    new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  ]);
}
function simulate(x) {
  scenario = x;
  net = ["offline", "sms", "none"].includes(x) ? x : "online";
  trial = x === "trial";
  grace = x === "grace";
  newPhone = x === "new";
  logged = !newPhone;
  smsOk = false;
  paidDate = "";
  expiry = day(trial ? 14 : grace ? -1 : x === "expired" ? -5 : 22);
  until = day(
    ["sms", "none"].includes(x) ? -1 : x === "offline" ? 3 : grace ? 2 : 7,
  );
  log("نمونہ بدلا", "Demo changed");
  page(newPhone ? "login" : locked() ? "gate" : "home");
}
try {
  const x = JSON.parse(localStorage.naapRepoScenario || "null");
  if (x)
    ({
      scenario,
      net,
      expiry,
      until,
      logged,
      trial,
      grace,
      paidDate,
      smsOk,
      eventLog,
      payment,
      demoNumber,
      newPhone,
      en,
    } = x);
} catch {}
function remember() {
  try {
    localStorage.naapRepoScenario = JSON.stringify({
      scenario,
      net,
      expiry,
      until,
      logged,
      trial,
      grace,
      paidDate,
      smsOk,
      eventLog: eventLog.slice(0, 50),
      payment,
      demoNumber,
      newPhone,
      en,
    });
  } catch {}
}
function shell() {
  remember();
  let active =
    {
      measure: "add",
      details: "add",
      review: "add",
      edit: "people",
      family: "people",
      profile: "people",
      image: "people",
      history: "people",
      signup: "welcome",
      recover: "welcome",
      otp: "welcome",
      login: "welcome",
      setup: "welcome",
      checkout: "plan",
      receipt: "plan",
      gate: "plan",
      sms: "plan",
      events: "device",
      restore: "backup",
      orders: "more",
      help: "more",
      template: "more",
    }[screen] || screen;
  document.querySelector("aside").innerHTML =
    '<div class="line word">' +
    brand +
    ' Naap</div><div class="eyebrow">MOBILE PREVIEW</div>' +
    routes
      .map(([a, k, u, e]) =>
        b("jump:" + a, e, e, k, active === a ? "active" : ""),
      )
      .join("") +
    '<div class="eyebrow">TEST A SCENARIO</div><select aria-label="Test a scenario" id="state">' +
    states
      .map(
        ([a, u, e]) =>
          '<option value="' +
          a +
          '" ' +
          (a === scenario ? "selected" : "") +
          ">" +
          e +
          "</option>",
      )
      .join("") +
    "</select><p>Demo only. SMS, billing and device checks are simulated.</p>";
  $("mobile").innerHTML =
    '<button data-a="demo"><span>' +
    ic("layout-grid", 17) +
    t("نمونہ آزمائیں", "Preview menu") +
    "</span><span>" +
    linkName() +
    ic(linkIcon(), 16) +
    "</span></button>";
  $("phone").dir = en ? "ltr" : "rtl";
  $("phone").lang = en ? "en" : "ur";
  $("phone").className = db.big ? "big" : "";
}
const drawings = [
  '<path d="M19 21 36 12H52L69 21 81 46 68 52 62 39V76H25V39L19 52 6 46Z" fill="#fffefa"/><path d="M36 12Q43 31 52 12M44 22V39M26 66H61" fill="none"/><path d="M13 56 65 30 71 43 19 69Z" fill="#ffbb4f"/><path d="m23 51 3 6m5-10 2 4m6-8 3 6m5-10 2 4m6-8 3 6"/>',
  '<rect x="12" y="10" width="52" height="65" rx="6" fill="#df8543"/><rect x="17" y="8" width="50" height="62" rx="5" fill="#fffef6"/><path d="M26 9V70M11 21H20M11 33H20M11 45H20M11 57H20M34 22H56M34 31H52M34 40H45"/><path d="m65 61 13 13" stroke-width="9"/><circle cx="56" cy="51" r="16" fill="#abe1d6"/><path d="M46 51q0-9 10-10" stroke="white" stroke-width="4" fill="none"/>',
  '<path d="M16 16 66 8 74 61 24 69Z" fill="#fffefa"/><rect x="9" y="29" width="70" height="45" rx="9" fill="#83abd9"/><path d="M26 29 31 20H52L58 29M11 41H78" fill="#83abd9"/><circle cx="44" cy="51" r="17" fill="white"/><circle cx="44" cy="51" r="11" fill="#325579"/><circle cx="40" cy="47" r="4" fill="white" stroke="none"/><path d="M65 35H70" stroke="#ffdc74" stroke-width="4"/>',
];
function choice(a, i, u, e, v, w) {
  return (
    '<button class="choice" data-a="' +
    a +
    '"><svg class="draw" viewBox="0 0 88 86" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">' +
    drawings[i] +
    '</svg><span class="grow">' +
    t(u, e) +
    "</span>" +
    ic(en ? "chevron-right" : "chevron-left") +
    "</button>"
  );
}
function guide() {
  if (field === 6 || field > 9 || db.custom[field]) return ic("ruler", 44);
  const pants = field === 4 || field === 5;
  const paths = [
    "M30 15V90",
    "M70 15 94 57",
    "M30 15H70",
    "M41 10Q50 31 59 10",
    "M77 10V90",
    "M58 90H79",
    "",
    "M82 63 94 57",
    "M30 41H70",
    "M27 90H73",
  ];
  return (
    '<svg aria-hidden="true" width="85" height="85" viewBox="0 0 100 100" fill="#fffef7" stroke="#166657" stroke-width="2.4" stroke-linejoin="round">' +
    (pants
      ? '<path d="M23 10H77L83 51 79 90H58L50 48 42 90H21L17 51Z"/><path d="M23 18H77M21 84H42M58 84H79"/>'
      : '<path d="M30 15 41 10H59L70 15 94 57 82 63 70 37 73 90H27L30 37 18 63 6 57Z"/><path d="M41 10Q50 31 59 10M50 21V33M29 82H71M80 58 91 52M9 52 20 58" fill="none"/>') +
    '<path stroke="#bb471b" stroke-width="6" stroke-linecap="round" fill="none" d="' +
    paths[field] +
    '"/></svg>'
  );
}
function toolsGrid() {
  return (
    '<div class="toolgrid">' +
    [
      ["go:plan", "calendar-days", "ماہانہ فیس", "Plan", "gold"],
      ["go:backup", "hard-drive-download", "نقل بنائیں", "Backup", ""],
      ["go:orders", "clipboard-list", "آرڈر", "Orders", "blue"],
      ["go:device", "smartphone", "میرا فون", "My phone", "pink"],
      ["go:settings", "settings", "ترتیبات", "Settings", ""],
      ["lang", "globe", "English", "اردو", "gold"],
    ]
      .map(
        ([a, k, u, e, c]) =>
          '<button data-a="' +
          a +
          '"><span class="ico ' +
          c +
          '">' +
          ic(k, 32) +
          "</span>" +
          t(u, e) +
          "</button>",
      )
      .join("") +
    "</div>" +
    b("logout", "لاگ آؤٹ", "Sign out", "log-out", "foot")
  );
}

function landing() {
  show(
    "home",
    "",
    '<div class="row top"><strong class="line">' +
      brand +
      t("ناپ", "Naap") +
      "</strong>" +
      b("go:more", "مزید", "More", "menu") +
      '</div><div class="banner"><div class="grow"><span>' +
      t("السلام علیکم", "Welcome") +
      "</span><h1>" +
      (esc(db.shop) || t("گل ٹیلرز", "Gul Tailors")) +
      "</h1></div>" +
      art +
      "</div>" +
      (draft
        ? item(
            "resume",
            "pencil",
            t("ادھورا ناپ", "Resume draft"),
            who(db.people[draft.id]),
          )
        : "") +
      (locked() || grace
        ? b(
            "go:gate",
            expired()
              ? "فیس باقی ہے • صرف دیکھیں"
              : grace
                ? "فیس کی مہلت • ادا کریں"
                : "تصدیق کریں • صرف دیکھیں",
            expired()
              ? "Expired · Read only"
              : grace
                ? "Grace period · Pay now"
                : "Verify · Read only",
            "lock-keyhole",
            "foot warn",
          )
        : "") +
      '<div class="choices">' +
      choice(
        "go:add",
        0,
        "نیا ناپ",
        "New fit",
        "نیا گاہک شامل کریں",
        "Add a customer",
      ) +
      choice(
        "go:people",
        1,
        "پرانا ناپ",
        "Find a fit",
        "نام یا نمبر سے تلاش کریں",
        "Search by name or phone",
      ) +
      choice(
        "go:capture",
        2,
        "تصویر لیں",
        "Take photo",
        "کاغذ والا ناپ رکھیں",
        "Keep a paper record",
      ) +
      "</div>" +
      b(
        online() ? "go:backup" : "go:plan",
        online()
          ? "صرف اس فون پر • نقل بنائیں"
          : smsOk
            ? "میسج سے تصدیق ہو گئی"
            : "انٹرنیٹ بند • تفصیل دیکھیں",
        online()
          ? "On this device · Back up"
          : smsOk
            ? "Verified by SMS"
            : "Offline · View details",
        online() ? "hard-drive-download" : "wifi-off",
        "foot",
      ),
  );
  document.querySelector("main").className = "landing";
}
const dateText = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString(en ? "en-GB" : "ur-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
function measure() {
  let l = labels(),
    k = [
      "1",
      "2",
      "3",
      "¼",
      "4",
      "5",
      "6",
      "½",
      "7",
      "8",
      "9",
      "¾",
      "C",
      "0",
      "⌫",
      "→",
    ];
  show(
    "measure",
    who(person()),
    '<div class="row">' +
      b("pause", "بعد میں", "Pause", "pause") +
      "<bdi>" +
      (field + 1) +
      " / " +
      l.length +
      "</bdi>" +
      b("prev", "پچھلا", "Previous") +
      '</div><div class="focusbox"><div class="row">' +
      guide() +
      "<h1>" +
      esc(l[field]) +
      '</h1><bdi id="val" class="num" aria-live="polite">' +
      esc(buf || "—") +
      "</bdi></div><small>" +
      t("انچ", "Inches") +
      '</small></div><div class="keys">' +
      k
        .map(
          (x) =>
            '<button data-a="key:' +
            x +
            '" ' +
            (x === "⌫" ? 'aria-label="' + t("مٹائیں", "Delete") + '"' : "") +
            ">" +
            (x === "→"
              ? t("اگلا", "Next")
              : x === "C"
                ? t("صاف", "Clear")
                : x) +
            "</button>",
        )
        .join("") +
      "</div>" +
      P("quick", "ناپ دیکھیں", "Review", "check") +
      S("go:details", "سلائی اور تصویر", "Details & photo", "camera") +
      "<details><summary>" +
      t("تمام خانے دیکھیں", "All fields") +
      '</summary><div class="compact">' +
      l
        .map(
          (v, i) =>
            '<button class="field" data-a="field:' +
            i +
            '">' +
            esc(v) +
            '<bdi id="v' +
            i +
            '">' +
            esc(draft.r.v[i] || "—") +
            "</bdi></button>",
        )
        .join("") +
      "</div></details>",
    "profile",
  );
}
const intro = (k, u, e, v, w) =>
  '<div class="intro">' +
  ico(k) +
  "<h2>" +
  t(u, e) +
  "</h2><p>" +
  t(v, w) +
  "</p></div>";
const price = () =>
  '<div class="hero"><p>' +
  t("ماہانہ فیس", "Monthly plan") +
  '</p><bdi class="mainNum">Rs ' +
  amount +
  "</bdi><p>" +
  t("ایک دکان، ایک فون • نمونہ قیمت", "One shop, one phone · Sample price") +
  "</p></div>";
function page(s) {
  if (s === "home" && logged && locked() && screen === "welcome") s = "gate";
  let back = "more",
    onlineOnly = () =>
      note(
        "انٹرنیٹ آن کریں۔ نیا لاگ اِن میسج سے نہیں ہو سکتا۔",
        "Connect to the internet. SMS alone cannot start a new login.",
      );
  if (
    !logged &&
    ![
      "demo",
      "welcome",
      "login",
      "signup",
      "recover",
      "otp",
      "setup",
      "transfer",
    ].includes(s)
  )
    s = "login";
  if (
    locked() &&
    [
      "measure",
      "details",
      "review",
      "capture",
      "add",
      "edit",
      "family",
      "order",
      "template",
    ].includes(s)
  )
    s = "gate";
  switch (s) {
    case "home":
      return landing();
    case "demo":
      return show(
        s,
        t("نمونہ آزمائیں", "Preview menu"),
        note(
          "یہ صرف نمونہ ہے۔ پیسے نہیں کٹیں گے، میسج نہیں جائے گا۔",
          "Simulation only. No charges or texts.",
        ) +
          "<h2>" +
          t("حالت چنیں", "Test a scenario") +
          "</h2>" +
          states.map(([a, u, e]) => S("sim:" + a, u, e)).join("") +
          "<h2>" +
          t("حصہ چنیں", "Jump to") +
          "</h2>" +
          routes.map(([a, k, u, e]) => S("jump:" + a, u, e, k)).join(""),
        priorDemo,
      );
    case "more":
      return show(s, t("مزید", "More"), toolsGrid(), "home");
    case "add":
      return show(
        s,
        t("نیا ناپ", "New measurement"),
        input("name", "گاہک کا نام", "Customer name", "", "maxlength=55") +
          input(
            "mobileNumber",
            "فون نمبر (اختیاری)",
            "Phone (optional)",
            "",
            "inputmode=tel dir=ltr",
          ) +
          "<details><summary>" +
          t("خاندان کا نام", "Family name") +
          "</summary>" +
          input("family", "خاندان", "Family", "", "maxlength=60") +
          "</details>" +
          P("customer:measure", "ناپ لکھیں", "Enter measurements", "ruler") +
          S("go:people", "پہلے سے گاہک ہیں؟", "Existing customer?", "search"),
        "home",
      );
    case "capture":
      return show(
        s,
        t("رجسٹر کی تصویر", "Register photo"),
        input("name", "گاہک کا نام", "Customer name", "", "maxlength=55") +
          input(
            "mobileNumber",
            "فون نمبر (اختیاری)",
            "Phone (optional)",
            "",
            "dir=ltr inputmode=tel",
          ) +
          '<label class="secondary line" style="padding:12px;border-radius:14px;cursor:pointer">' +
          ic("camera") +
          t("کیمرہ کھولیں", "Open camera") +
          '<input id="shot" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;min-height:1px;opacity:0"></label>' +
          input(
            "library",
            "یا تصویر چنیں",
            "Or choose a photo",
            "",
            'type=file accept="image/png,image/jpeg,image/webp"',
          ) +
          S("sample", "نمونے کی تصویر لگائیں", "Use sample photo", "image") +
          '<div id="snap"></div>' +
          P("savephoto", "تصویر محفوظ کریں", "Save photo", "check"),
        "home",
      );
    case "plan":
      return show(
        s,
        t("ماہانہ فیس", "Monthly plan"),
        price() +
          '<div class="status"><b>' +
          (expired()
            ? t("فیس باقی ہے", "Payment overdue")
            : grace
              ? t("مہلت جاری ہے", "Grace period")
              : trial
                ? t("مفت آزمائش", "Free trial")
                : t("سروس جاری ہے", "Active")) +
          "</b><p>" +
          t("آخری تاریخ", "Plan ends") +
          " · " +
          dateText(expiry) +
          "</p><p>" +
          linkName() +
          " · " +
          (locked()
            ? t("صرف دیکھ سکتے ہیں", "Read only")
            : t("آف لائن اجازت تا ", "Offline until ") + dateText(until)) +
          "</p></div>" +
          (locked() && !expired()
            ? P("go:gate", "تصدیق کریں", "Verify access", "shield-check")
            : "") +
          P("go:checkout", "فیس ادا کریں", "Pay monthly fee", "credit-card") +
          (paidDate ? S("go:receipt", "رسید دیکھیں", "View receipt") : "") +
          item(
            "go:events",
            "clock-3",
            t("تصدیق کا ریکارڈ", "Verification history"),
          ) +
          note(
            "یہ نمونہ ہے۔ اجازت سات دن تک یا فیس کی آخری تاریخ تک ہے۔ فیس کی مہلت الگ ہے۔",
            "Preview. Offline access lasts up to 7 days or the paid end date. Grace is separate.",
          ),
        "more",
      );

    case "gate":
      return show(
        s,
        t("سروس", "Service"),
        intro(
          "lock-keyhole",
          expired()
            ? "فیس باقی ہے"
            : grace
              ? "فیس ادا کرنے کی مہلت"
              : "انٹرنیٹ آن کریں",
          expired()
            ? "Payment overdue"
            : grace
              ? "Payment grace period"
              : "Connect to verify",
          grace
            ? "مزید دو دن کام کر سکتے ہیں۔"
            : "پرانے ناپ دیکھ سکتے ہیں اور نقل بنا سکتے ہیں۔",
          grace
            ? "You have two more days to work."
            : "You can still view and export records.",
        ) +
          (expired() || grace
            ? P("go:checkout", "فیس ادا کریں", "Pay monthly fee", "credit-card")
            : P("retry", "دوبارہ کوشش کریں", "Try again", "refresh-cw") +
              (net === "sms"
                ? S(
                    "go:sms",
                    "میسج سے تصدیق کریں",
                    "Verify by SMS",
                    "message-square",
                  )
                : note(
                    "موبائل سگنل بھی نہیں ہے۔",
                    "There is no mobile signal either.",
                  ))) +
          S("go:people", "پرانا ناپ دیکھیں", "View measurements", "book-open") +
          S("go:backup", "نقل بنائیں", "Back up", "download") +
          b(
            "connect",
            "نمونہ • انٹرنیٹ بحال کریں",
            "Demo · Reconnect",
            "wifi",
            "foot",
          ),
        "home",
      );
    case "sms":
      return show(
        s,
        t("میسج سے تصدیق", "Verify by SMS"),
        intro(
          "message-square",
          "اسی فون کی تصدیق",
          "Verify this phone",
          "پہلے سے لاگ اِن فون پر سروس چیک کریں۔",
          "Check access for this signed-in phone.",
        ) +
          note(
            "اصل سروس پر میسج کا خرچ ہو سکتا ہے۔ نمونے میں کوئی میسج نہیں جائے گا۔",
            "A real SMS may cost money. This preview sends nothing.",
          ) +
          P(
            "smsok",
            "نمونہ میسج بھیجیں",
            "Simulate SMS reply",
            "message-square",
          ) +
          S("smsfail", "جواب نہ آئے تو؟", "Simulate no reply"),
        "gate",
      );
    case "checkout":
      return show(
        s,
        t("فیس ادا کریں", "Payment"),
        price() +
          (online()
            ? "<label>" +
              t("طریقہ چنیں", "Choose payment method") +
              '<select id="method"><option>EasyPaisa</option><option>JazzCash</option><option>Google Play</option></select></label>' +
              note(
                "صرف نمونہ ہے، پیسے نہیں کٹیں گے۔",
                "Simulation only. No payment is taken.",
              ) +
              P(
                "paydemo",
                "ایک ماہ کی فیس • 299 روپے",
                "Simulate payment · Rs 299",
                "check",
              ) +
              S(
                "payfail",
                "ادائیگی ناکام ہونے کی مثال",
                "Simulate failed payment",
              )
            : note("فیس کے لیے انٹرنیٹ آن کریں۔", "Connect to pay.") +
              S("connect", "نمونہ • انٹرنیٹ آن کریں", "Demo · Reconnect")),
        "plan",
      );
    case "receipt":
      return show(
        s,
        t("رسید", "Receipt"),
        intro(
          "circle-check-big",
          "نمونہ ادائیگی مکمل",
          "Demo payment complete",
          "ایک ماہ کی فیس درج ہو گئی۔",
          "One month credited.",
        ) +
          '<div class="card"><bdi class="mainNum">Rs 299</bdi>' +
          payment +
          "<p>" +
          dateText(paidDate) +
          "</p><h3>" +
          t("اگلی تاریخ", "Next payment") +
          " · " +
          dateText(expiry) +
          "</h3></div>" +
          P("go:home", "گھر واپس جائیں", "Back to home", "house"),
        "plan",
      );
    case "device":
      return show(
        s,
        t("میرا فون", "My phone"),
        intro(
          "smartphone",
          "یہ فون",
          "Current phone",
          "ایک وقت میں ایک فون پر سروس چلتی ہے۔",
          "One active phone per shop.",
        ) +
          '<div class="card"><bdi>' +
          esc(demoNumber) +
          "</bdi><p>" +
          linkName() +
          "</p></div>" +
          S("go:events", "تصدیق کی تفصیل", "Verification activity", "clock-3") +
          S("switch", "نئے فون کی مثال", "Try a new phone", "smartphone") +
          note(
            "نئے فون پر انٹرنیٹ سے لاگ اِن کریں۔ پرانے فون کی آف لائن اجازت ختم ہونے تک چل سکتی ہے۔",
            "New phones require online login. The old phone may work offline until its permission expires.",
          ),
        "more",
      );
    case "events":
      return show(
        s,
        t("تصدیق کی تفصیل", "Verification activity"),
        note("صرف اس نمونے کی سرگرمی", "Events from this demo session only") +
          (eventLog
            .map(
              ([u, e, d]) =>
                '<div class="card row">' +
                t(u, e) +
                "<bdi>" +
                d +
                "</bdi></div>",
            )
            .join("") ||
            "<p>" + t("کوئی نئی سرگرمی نہیں", "No events yet") + "</p>"),
        "more",
      );
    case "login":
    case "signup":
    case "recover":
      return show(
        s,
        s === "signup" ? t("نیا اکاؤنٹ", "Sign up") : t("لاگ اِن", "Sign in"),
        intro(
          "smartphone",
          newPhone ? "نیا فون یا دوبارہ انسٹال" : "فون نمبر لکھیں",
          newPhone ? "New phone or reinstall" : "Enter your phone number",
          "اسی نمبر پر پرانی فیس کی تاریخ برقرار رہے گی۔",
          "Your existing plan stays linked to your number.",
        ) +
          (online()
            ? input(
                "tel",
                "موبائل نمبر",
                "Mobile number",
                demoNumber,
                "inputmode=tel dir=ltr maxlength=15",
              ) +
              P("verify:" + s, "کوڈ لیں", "Get code", "message-square") +
              authNote()
            : onlineOnly() +
              S("connect", "نمونہ • انٹرنیٹ آن کریں", "Demo · Reconnect")),
        "welcome",
      );
    case "transfer":
      return show(
        s,
        t("نیا فون", "New phone"),
        intro(
          "smartphone",
          "یہ فون استعمال کریں؟",
          "Use this phone?",
          "پرانے فون کو نئی اجازت نہیں ملے گی۔ فیس کی تاریخ نہیں بدلے گی۔",
          "The old phone cannot renew its access. Your plan date stays the same.",
        ) +
          "<b>" +
          dateText(expiry) +
          "</b>" +
          P("approve", "یہ فون چنیں", "Use this device", "check") +
          note(
            "یہ صرف مثال ہے، فون تبدیل نہیں ہو رہا۔",
            "Demo only. No actual device is changed.",
          ),
        "login",
      );
    default:
      legacy(s);
      if (s === "settings") {
        let z = document.querySelector('[data-a="go:flow"]');
        if (z) z.dataset.a = "demo";
      }
      if (
        locked() &&
        [
          "profile",
          "history",
          "people",
          "ticket",
          "orders",
          "settings",
        ].includes(s)
      ) {
        document.querySelectorAll("main button").forEach((el) => {
          if (
            /^(start|reuse|go:(order|add|edit|family|template)|orderpick|nextstage|prevstage|pay$)/.test(
              el.dataset.a,
            )
          )
            el.remove();
        });
        document
          .querySelector("main")
          .insertAdjacentHTML(
            "afterbegin",
            b(
              "go:gate",
              "صرف دیکھیں • سروس بحال کریں",
              "Read only · Restore access",
              "lock-keyhole",
              "foot warn",
            ),
          );
      }
  }
}
let pendingPhoto = "";
function snap(v) {
  pendingPhoto = v;
  $("snap").innerHTML =
    '<img class="picture" style="max-height:190px;object-fit:contain" alt="Register" src="' +
    (v === "sample" ? photo : v) +
    '">';
}
function act(action) {
  let [a, x] = action.split(":");
  if (
    locked() &&
    /^(customer|start|resume|reuse|savephoto|finish|place|pay$|nextstage|prevstage|template|key|field|style|quick|orderpick)/.test(
      action,
    )
  )
    return page("gate");
  switch (a) {
    case "demo":
      if (screen !== "demo") priorDemo = screen;
      return page("demo");
    case "sim":
      return simulate(x);
    case "jump":
      if (x === "welcome") logged = false;
      query = "";
      pick = "";
      pendingPhoto = "";
      return page(x);
    case "go":
      if (screen === "welcome" && x === "home") {
        if (!online()) return page("login");
        logged = true;
      }
      if (x === "capture") pendingPhoto = "";
      if (x === "welcome") logged = false;
      if (x === "home" && !logged) return page("login");
      if (x === "flow") return act("demo");
      break;
    case "prev":
      return select(Math.max(0, field - 1));
    case "quick":
      if (!draft.r.v.some(Boolean) && !draft.r.image)
        return toast(t("پہلے ناپ لکھیں", "Enter a measurement first"));
      return page("review");
    case "sample":
      return snap("sample");
    case "savephoto":
      if (!pendingPhoto || !val("name"))
        return toast(
          t("نام اور تصویر ضروری ہیں", "Enter a name and select a photo"),
        );
      id =
        db.people.push({
          name: val("name"),
          phone: val("mobileNumber"),
          family: "",
          history: [
            { v: [], image: pendingPhoto, style: [], notes: "", date: day() },
          ],
        }) - 1;
      pendingPhoto = "";
      save();
      return page("profile");
    case "lang":
      legacyAction(action);
      if (screen === "capture" && pendingPhoto) snap(pendingPhoto);
      return;
    case "verify":
      if (!online()) return page("login");
      legacyAction(action);
      if (screen === "otp") log("کوڈ بھیجنے کی مثال", "Demo code issued");
      remember();
      return;
    case "resend":
      log("نیا کوڈ", "Code resent");
      break;
    case "confirm":
      if (val("code") !== "1234") {
        log("غلط کوڈ", "Invalid code");
        return bad();
      }
      demoNumber = auth.phone;
      log("کوڈ درست", "Code verified");
      if (newPhone) return page("transfer");
      logged = true;
      return page(expired() ? "gate" : "home");
    case "approve":
      logged = true;
      newPhone = false;
      scenario = expired() ? "expired" : trial ? "trial" : "online";
      log("نیا فون منتخب ہوا", "New device selected");
      return page("backup");
    case "switch":
      newPhone = true;
      logged = false;
      return page("login");
    case "logout":
      logged = false;
      break;
    case "retry":
      if (!online()) return toast(t("انٹرنیٹ نہیں ہے", "Still offline"));
      return page("home");
    case "connect":
      net = "online";
      scenario = expired()
        ? "expired"
        : grace
          ? "grace"
          : trial
            ? "trial"
            : "online";
      if (!expired())
        until = grace ? day(2) : expiry < day(7) ? expiry : day(7);
      log("انٹرنیٹ بحال", "Reconnected");
      return page(
        !logged
          ? "login"
          : screen === "checkout"
            ? "checkout"
            : expired()
              ? "gate"
              : "home",
      );
    case "smsok":
      if (!logged || net !== "sms" || expired()) return page("gate");
      until = expiry < day(7) ? expiry : day(7);
      smsOk = true;
      log("میسج کی تصدیق", "Demo SMS verified");
      page("home");
      return toast(t("تصدیق ہو گئی", "Verified"));
    case "smsfail":
      log("میسج کا جواب نہیں آیا", "No SMS reply");
      page("gate");
      return toast(t("جواب نہیں ملا", "No reply received"));
    case "payfail":
      log("ادائیگی ناکام", "Demo payment failed");
      return toast(
        t("ادائیگی نہیں ہوئی۔ دوبارہ کوشش کریں۔", "Payment failed. Try again."),
      );
    case "paydemo":
      if (!online()) return page("checkout");
      payment = val("method");
      paidDate = day();
      let d = new Date((expiry > day() ? expiry : day()) + "T12:00:00Z"),
        n = d.getUTCDate();
      d.setUTCMonth(d.getUTCMonth() + 1);
      if (d.getUTCDate() !== n) d.setUTCDate(0);
      expiry = d.toISOString().slice(0, 10);
      grace = trial = false;
      until = day(7);
      scenario = "online";
      log("فیس درج ہو گئی", "Demo payment recorded");
      return page("receipt");
  }
  return legacyAction(action);
}
document.addEventListener("change", (e) => {
  let n = e.target;
  if (n.id === "state") return simulate(n.value);
  if (!["shot", "library"].includes(n.id) || !n.files[0]) return;
  let f = n.files[0];
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 2000000)
    return toast(
      t("دو ایم بی تک JPG یا PNG منتخب کریں", "Choose JPG or PNG under 2 MB"),
    );
  let rd = new FileReader();
  rd.onload = () => {
    if (screen === "capture") snap(rd.result);
  };
  rd.readAsDataURL(f);
});

page(!logged ? "login" : locked() ? "gate" : "home");
