/* lessons.js: the words and the pictures of the guided tour and of the tutorials. tour.js plays them.
   The voice scripts are in DOCS/LESSON SCRIPTS: [p] first page, [0] [1].. the steps in this order, [z] last page. */
const see = q => [...document.querySelectorAll(q)].find(e => e.getClientRects().length) || null;
/* q: what to tap (a selector or a function), p: the words ({{word}} is a word on the screen), ok(): the app is where the step wants it, no(): leave the step out.
   tp: a real tap. ak: only look, any tap goes on. */
const tp = (q, p, ok, no) => ({ q, p, ok, no }), ak = (q, p, no) => ({ q, p, ack: 1, no });
const tTab = k => `#tabbar [data-tab="${k}"]`, tKey = k => `.sv-key[data-k="${k}"]`, tCalc = id => `#view [data-calc="${id}"]`;
/* typing one number: a tap for each digit, the words stay the same */
const tNum = (k, v, p) => v.split("").map((c, n) => tp(tKey(c), p, () => C && C.i[k] === v.slice(0, n + 1)));
const tpNext = (k, p) => tp(tKey("next"), p, () => C && C.f === k);

const TOUR = [
  ak(".sv-find", "This is {{Home}}. Type what you need, like drops or syrup."),
  ak("#pin-rows", "Your groups are ready: Pedia, OB, ER and ICU."),
  tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
  ak("#grp-rows", "Every row is one question. Tap one and its calculator opens."),
  tp(tTab("iv"), "Tap {{IV}}.", () => tab === "iv"),
  ak("#grp-rows", "Drops, pumps, drips and fluids are here."),
  tp(tTab("drills"), "Tap {{Drills}}.", () => tab === "drills"),
  ak(".sv-day", "Five short questions every day keep you ready."),
  tp("#fab-add", "The round button has the {{Tools}}. Tap it.", () => !!see('#sheet-root [data-do="tool-math"]')),
  ak("#sheet-root .agroup", "A plain calculator, a converter, a drop counter and a reference."),
  tp("#pill-btn", "Tap your {{Profile}}.", () => tab === "profile"),
  ak('#view [data-do="howto"]', "The tutorials are here. The first one takes a minute.")
];

const LESSONS = [
  { id: "tablet", t: "Solve a tablet dose", steps: [
    tp(tTab("dose"), "Tap {{Dose}}.", () => tab === "dose"),
    tp(tCalc("oral_dose"), "The order is 750 mg. The tablets are 250 mg. Tap this question.", () => !!C && C.id === "oral_dose"),
    ak(".sv-eq", "This is the formula. Each box is one number from the order or the label."),
    ...tNum("desired", "750", "The lit box is what the doctor ordered. Type {{750}}."),
    tpNext("have", "Tap {{Next}}."),
    ...tNum("have", "250", "Now what one tablet has. Type {{250}}."),
    tp(tKey("="), "Per 1 is filled in already. Tap {{=}}.", () => !!C && stateOf(C.r) === "ok"),
    ak(".sv-ans", "Three. Always ask yourself if that makes sense."),
    tp('.sv-ans [data-do="steps"]', "Tap {{Steps}}.", () => !!see("#st-in")),
    ak("#st-in", "Every step is here, so you can learn it and check it.")
  ] }
];

/* the picture on the first and the last page of each: f is the finished one */
const LP = (() => {
  const at = (x, y, w, h, r, d) => ` style="left:calc(${x}*var(--u));top:calc(${y}*var(--u));${w ? `width:calc(${w}*var(--u));` : ""}${h ? `height:calc(${h}*var(--u));` : ""}--r:${r || 0}deg;--d:${d || 0}ms"`;
  const LK = { cat: { skin: "cat-orange", outfit: "scrubs-blue", hat: "nurse" }, duck: { skin: "duck-white", outfit: "scrubs-green", glasses: "round" }, goat: { skin: "goat", outfit: "coat", glasses: "readers" }, kid: { skin: "goat-brown", outfit: "hoodie", hat: "cap" } };
  const cast = k => k === "me" ? '<span data-buddy="tour"></span>' : k === "sk" ? skFrame("idle", skSt()).replace(/^<span[^>]*>|<\/span>$/g, "") : PB.w5.cast(LK[k]), ok = IC.check;
  const who = (k, x, y, w, fl, d) => `<span class="lp-w${fl ? " f" : ""}${k === "me" ? " lp-me" : k === "sk" ? " lp-sk" : ""}"${at(x, y, w, w, 0, d || 140)}>${cast(k)}</span>`;
  const chip = (x, y, r, d, i, t, on) => `<div class="w5-c${on ? " on" : ""}"${at(x, y, 0, 0, r, d)}><span>${ico(i, 17)}<b>${t}</b></span></div>`;
  const pin = (x, y, d, i, c) => `<div class="lp-pin${c ? " " + c : ""}"${at(x, y, 0, 0, 0, d)}>${ico(i, 20)}</div>`;
  const pic = (x, y, w, h, r, d, i, c) => `<div class="lp-pc${c ? " " + c : ""}"${at(x, y, w, h, r, d)}><div>${i}</div></div>`;
  const gl = (x, y, w, r, d, i, c) => `<div class="lp-gl${c ? " " + c : ""}"${at(x, y, w, 0, r, d)}>${i}</div>`;
  const inr = (k, l, b, w, fl) => `<span class="lp-in${fl ? " f" : ""}" style="left:${l}%;bottom:${b}%;width:${w}%">${cast(k)}</span>`;
  const sv = (i, d) => `<svg class="lx" style="--d:${d || 0}ms" viewBox="0 0 340 372" aria-hidden="true">${i}</svg>`;
  const row = (n, t, on, j) => `<p class="lp-r${on ? " on" : ""}" style="--j:${j || 0}"><i>${on ? ico(ok, 14) : ""}</i>${n ? `<b>${n}</b>` : ""}<span>${t}</span></p>`;
  const mini = (i, t, s) => `<div class="lp-mini">${ico(i, 18)}<div><strong>${t}</strong>${s ? `<small>${s}</small>` : ""}</div></div>`;
  const lines = (n, k) => `<div class="lp-ln">${Array.from({ length: n }, (_, i) => `<u style="width:${[92, 78, 86, 60][i % 4]}%"${k && k.includes(i) ? ' class="h"' : ""}></u>`).join("")}</div>`;
  return {
    tour: { up: 1, h: "Now go|solve it.", a: f => sv(`<path d="M92 44C300 44 300 126 170 132S40 214 170 220S300 300 236 320" class="lx-tl on"/>`) + [["Home", IC.home, 10, 4, -3], ["Dose", IC.syringe, 176, 88, 3], ["IV", IC.bag, 22, 176, -3], ["Drills", IC.target, 176, 262, 3]].map(([t, i, x, y, r], j) => gl(x, y, 150, r, 80 + j * 110, mini(i, t), "up" + (f || !j ? " on" : ""))).join("") + who("me", f ? 20 : 24, 246, 132, 0, 420) },
    tablet: { h: "Three tablets,|and you know why.", a: f => who("me", 104, -6, 132, 0, 120) + gl(22, 118, 296, -2, 60, `<strong>Order: 750 mg</strong>` + row("", "Ordered 750 mg", 1) + row("", "In stock 250 mg", 1, 1) + row("", f ? "Give 3 tablets" : "How many?", f, 2), "q") + (f ? chip(210, 300, 4, 420, ok, "Checked", 1) : chip(206, 300, 4, 420, IC.pill, "250 mg each")) }
  };
})();
