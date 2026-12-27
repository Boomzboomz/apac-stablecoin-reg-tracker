// Regression tests for the review Must-Fix findings (rounds 1 to 3).
// Zero dependencies: node:test + node:assert + node:vm. Run with `node --test`.
//
// app.js and suite-utils.js are loaded unmodified into a vm context with a
// minimal fake DOM, a controllable clock (Date) and controllable timers, so
// the tests drive the real browser code.

import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const APP_JS = read("app.js");
const SU_JS = read("suite-utils.js");
const INDEX_HTML = read("index.html");
const STYLES_CSS = read("styles.css");
const TOKENS_CSS = read("tokens.css");

const APPROACHING = "Approaching Effective Date";
const REACHED = "Effective Date Reached";

/* ------------------------------------------------------------ fake DOM */

class FakeEl {
  constructor(name) {
    this.name = name;
    this.innerHTML = "";
    this.children = [];
    this._text = "";
    this.hidden = false;
    this.open = false;
    this.value = "";
    this.disabled = false;
    this.dataset = {};
    this.style = {};
    this.attrs = {};
    this.listeners = {};
    this.clientWidth = 1000;
    this.classList = { toggle() {}, add() {}, remove() {}, contains() { return false; } };
  }
  // textContent clears children (as in the DOM) and reads back descendants' text.
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(" "); }
  set textContent(v) { this._text = String(v); this.children = []; }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  removeAttribute(k) { delete this.attrs[k]; }
  focus() {}
  scrollIntoView() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  appendChild(c) { this.children.push(c); return c; }
  insertBefore(c) { this.children.unshift(c); return c; }
  closest() { return null; }
  matches() { return false; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0, bottom: 0 }; }
}

function fire(target, type, eventTarget) {
  const ev = { type, target: eventTarget || target, preventDefault() {}, key: "" };
  (target.listeners[type] || []).forEach((fn) => fn.call(target, ev));
}

// A click target whose closest(selector) resolves from a map.
function clickTarget(map) { return { closest: (sel) => map[sel] || null }; }

/**
 * Boot the real app at a fake local date/time with a given query string.
 * Returns handles for inspecting rendered output and driving events.
 */
function boot({ now, search = "" }) {
  let fakeNow = now.getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...args) { if (args.length === 0) super(fakeNow); else super(...args); }
    static now() { return fakeNow; }
  }

  const timers = new Map();
  let nextTimer = 1;
  const els = new Map();
  const sel = new Map();
  const get = (map, key) => { if (!map.has(key)) map.set(key, new FakeEl(key)); return map.get(key); };

  const location = { search, hash: "", pathname: "/", origin: "http://localhost", href: "http://localhost/" + search };
  const csvExports = [];
  const printed = [];
  const shared = [];
  let printDialogs = 0;

  const document = {
    visibilityState: "visible",
    hidden: false,
    title: "test",
    body: new FakeEl("body"),
    listeners: {},
    getElementById: (id) => get(els, id),
    querySelector: (s) => get(sel, s),
    querySelectorAll: () => [],
    createElement: (t) => new FakeEl(t),
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  };
  const store = {};
  const sandbox = {
    Date: FakeDate,
    document,
    location,
    history: {
      state: null,
      replaceState(_s, _t, next) {
        const q = next.indexOf("?");
        location.search = q > -1 ? next.slice(q) : "";
      }
    },
    navigator: {},
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    innerWidth: 1280,
    innerHeight: 800,
    listeners: {},
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    print() { printDialogs++; },
    setTimeout(fn, delay) { const id = nextTimer++; timers.set(id, { fn, delay: delay || 0, at: fakeNow + (delay || 0) }); return id; },
    clearTimeout(id) { timers.delete(id); },
    URLSearchParams,
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SU_JS, sandbox, { filename: "suite-utils.js" });

  // Capture exports, share links and print metadata instead of touching
  // Blob / the clipboard. The real preparePrintHeader still runs (into the
  // fake DOM) so header and footer text can be checked; window.print is a
  // counter.
  const SU = sandbox.SuiteUtils;
  SU.downloadCsv = (name, headers, rows) => { csvExports.push({ name, headers, rows: JSON.parse(JSON.stringify(rows)) }); };
  SU.showToast = () => {};
  SU.copyShareLink = (stateObj) => { shared.push(new URLSearchParams(SU.buildShareUrl(stateObj).split("?")[1] || "")); };
  const realPrintHeader = SU.preparePrintHeader;
  SU.preparePrintHeader = (meta) => {
    printed.push(JSON.parse(JSON.stringify(meta)));
    return realPrintHeader(meta);
  };

  vm.runInContext(APP_JS, sandbox, { filename: "app.js" });

  const $ = (id) => get(els, id);
  const api = {
    $,
    sandbox,
    csvExports,
    printed,
    q: (s) => get(sel, s),
    setNow(d) { fakeNow = d.getTime(); },
    // Fires the pending midnight timer (the one scheduled furthest ahead).
    fireMidnightTimer() {
      let best = null;
      for (const [id, t] of timers) if (!best || t.at > best.t.at) best = { id, t };
      assert.ok(best, "a midnight timer is scheduled");
      timers.delete(best.id);
      fakeNow = Math.max(fakeNow, best.t.at);
      best.t.fn();
      return best.t;
    },
    pendingTimers: () => [...timers.values()],
    visibility(state) {
      document.visibilityState = state;
      document.hidden = state === "hidden";
      fire(document, "visibilitychange");
    },
    focusWindow() { fire(sandbox, "focus"); },
    clickFilter(gate, value) {
      const btn = { parentNode: { dataset: { gate } }, dataset: { value } };
      fire(get(sel, ".filters"), "click", clickTarget({ "[data-value]": btn }));
    },
    clickCell(key) {
      fire($("mx-rows"), "click", clickTarget({ "[data-cell]": { dataset: { cell: key } } }));
    },
    exportCsv() { fire($("btn-csv"), "click"); return csvExports[csvExports.length - 1]; },
    print() { fire($("btn-print"), "click"); return printed[printed.length - 1]; },
    nativePrint() { fire(sandbox, "beforeprint"); return printed[printed.length - 1]; },
    share() { fire($("btn-share"), "click"); return shared[shared.length - 1]; },
    printDialogs: () => printDialogs,
    headerText: () => get(sel, ".print-brief-header").textContent,
    footerText: () => get(sel, ".print-brief-footer").textContent,
    clickWindow(cl) { fire($("cl-window"), "click", clickTarget({ "[data-cl]": { dataset: { cl } } })); },
    openCompare() { fire($("compare-open"), "click"); },
    type(text) { $("q").value = text; fire($("q"), "input"); },
    params: () => new URLSearchParams(location.search),
    trackerStatusBadges() {
      return [...$("rows").innerHTML.matchAll(/data-label="Status"><span class="badge [^"]*">([^<]*)</g)].map((m) => m[1]);
    },
    statusPills() {
      return [...get(sel, '[data-gate="status"]').innerHTML.matchAll(/data-value="([^"]*)"[^>]*>[^<]*<span class="pill-count"[^>]*>\((\d+)\)/g)]
        .map((m) => ({ value: m[1], count: Number(m[2]) }));
    },
    usMatrixRow() {
      const rows = $("mx-rows").innerHTML.split("<tr>").filter((r) => r.indexOf("US (GENIUS Act)") > -1);
      return rows[0] || "";
    }
  };
  return api;
}

const local = (y, m, d, hh = 12, mm = 0, ss = 0) => new Date(y, m - 1, d, hh, mm, ss);

/* ============================================ 1. Status consistency */

test("1: before 18 Jan 2027 every view shows Approaching Effective Date", () => {
  const app = boot({ now: local(2027, 1, 17, 10) });
  assert.ok(app.trackerStatusBadges().includes(APPROACHING));
  assert.ok(!app.trackerStatusBadges().includes(REACHED));
  assert.deepEqual(app.statusPills().map((p) => p.value), ["In Force", "Consultation", APPROACHING]);
  assert.match(app.usMatrixRow(), new RegExp(APPROACHING));
  assert.match(app.$("deadlines").innerHTML, /Tomorrow/);
  assert.match(app.$("kpi-deadline-sub").textContent, /takes effect tomorrow/);
  assert.match(app.$("rows").innerHTML, /takes effect \(date reported by secondary sources\)/);
  const us = app.exportCsv().rows.find((r) => r.jurisdiction === "United States");
  assert.equal(us.status, APPROACHING);
  assert.doesNotMatch(us.dates, /date reached/);
});

test("1: crossing local midnight 17 -> 18 Jan 2027 updates every view in lockstep", () => {
  const app = boot({ now: local(2027, 1, 17, 23, 59, 0) });
  assert.ok(app.trackerStatusBadges().includes(APPROACHING));

  const t = app.fireMidnightTimer();
  assert.ok(t.delay > 0 && t.delay <= 2 * 60 * 1000, "timer is set for just after local midnight, got " + t.delay + "ms");

  // Tracker
  assert.ok(app.trackerStatusBadges().includes(REACHED));
  assert.ok(!app.trackerStatusBadges().includes(APPROACHING));
  assert.match(app.$("rows").innerHTML, /took effect \(date reported by secondary sources\); verify current status/);
  // Status filter options
  assert.deepEqual(app.statusPills().map((p) => p.value), ["In Force", "Consultation", REACHED]);
  // Deadline cards and KPI
  assert.match(app.$("deadlines").innerHTML, /kpi-value">Today</);
  assert.doesNotMatch(app.$("deadlines").innerHTML, /Tomorrow/);
  assert.match(app.$("kpi-deadline-sub").textContent, /takes effect today/);
  // Matrix
  assert.match(app.usMatrixRow(), new RegExp(REACHED));
  assert.doesNotMatch(app.usMatrixRow(), new RegExp(APPROACHING));
  // As-of line
  assert.match(app.$("as-of").textContent, /As of 18 Jan 2027/);
  // CSV
  const csv = app.exportCsv();
  const us = csv.rows.find((r) => r.jurisdiction === "United States");
  assert.equal(us.status, REACHED);
  assert.match(us.dates, /date reached, verify current status/);
  assert.match(csv.name, /2027-01-18\.csv$/);

  // A fresh midnight timer is scheduled for the next day.
  assert.ok(app.pendingTimers().some((p) => p.delay > 23 * 3600 * 1000));
});

test("1: returning to a visible tab on a new day refreshes; hidden or same-day does not", () => {
  const app = boot({ now: local(2027, 1, 17, 18) });
  app.setNow(local(2027, 1, 18, 9));

  app.visibility("hidden");
  assert.ok(app.trackerStatusBadges().includes(APPROACHING), "no refresh while hidden");

  app.visibility("visible");
  assert.ok(app.trackerStatusBadges().includes(REACHED));
  assert.match(app.usMatrixRow(), new RegExp(REACHED));
  assert.match(app.$("deadlines").innerHTML, /kpi-value">Today</);

  // Same day again: no change, still consistent.
  app.visibility("visible");
  assert.ok(app.trackerStatusBadges().includes(REACHED));
});

test("1: window focus on a new day refreshes too", () => {
  const app = boot({ now: local(2027, 1, 16, 20) });
  assert.match(app.$("deadlines").innerHTML, /In 2 days/);
  app.setNow(local(2027, 1, 17, 8));
  app.focusWindow();
  assert.match(app.$("deadlines").innerHTML, /Tomorrow/);
  assert.ok(app.trackerStatusBadges().includes(APPROACHING));
});

test("1: export and print re-check the date even if no timer or visibility event fired", () => {
  const app = boot({ now: local(2027, 1, 17, 22) });
  app.setNow(local(2027, 1, 18, 1));
  const us = app.exportCsv().rows.find((r) => r.jurisdiction === "United States");
  assert.equal(us.status, REACHED);
  // The on-screen tracker was refreshed with it, so screen and CSV agree.
  assert.ok(app.trackerStatusBadges().includes(REACHED));

  const app2 = boot({ now: local(2027, 1, 17, 22) });
  app2.setNow(local(2027, 1, 18, 1));
  app2.print();
  assert.match(app2.usMatrixRow(), new RegExp(REACHED));
});

/* ======================================= 2. Shared status filters */

test("2: ?st=Approaching Effective Date selects only the US regime before the date", () => {
  const app = boot({ now: local(2027, 1, 10), search: "?st=Approaching+Effective+Date" });
  assert.match(app.$("summary").textContent, /^Showing 1 of 7 regimes where status is Approaching Effective Date\./);
  assert.deepEqual(app.trackerStatusBadges(), [APPROACHING]);
});

test("2: the same link after the date keeps the filter and shows 0 regimes, not all", () => {
  const app = boot({ now: local(2027, 1, 19), search: "?st=Approaching+Effective+Date" });
  assert.match(app.$("summary").textContent, /^Showing 0 of 7 regimes where status is Approaching Effective Date\./);
  assert.deepEqual(app.trackerStatusBadges(), []);
  assert.equal(app.$("empty").hidden, false);
  assert.match(app.$("empty").textContent, /No regime passes every filter/);
  assert.equal(app.$("reg-table-wrap").hidden, true);
  assert.equal(app.$("reset").hidden, false);
  // The selected status stays visible (with a zero count) so it can be cleared.
  const pill = app.statusPills().find((p) => p.value === APPROACHING);
  assert.deepEqual(pill, { value: APPROACHING, count: 0 });
  // The URL still carries the filter.
  assert.equal(app.params().get("st"), APPROACHING);
  // Matrix is empty too, and the CSV export refuses rather than exporting all.
  assert.equal(app.$("mx-empty").hidden, false);
  assert.equal(app.exportCsv(), undefined);
});

test("2: a status selected before midnight is preserved across the rollover", () => {
  const app = boot({ now: local(2027, 1, 17, 23, 59), search: "?st=Approaching+Effective+Date" });
  assert.match(app.$("summary").textContent, /^Showing 1 of 7/);
  app.fireMidnightTimer();
  assert.match(app.$("summary").textContent, /^Showing 0 of 7 regimes where status is Approaching Effective Date\./);
  assert.ok(app.statusPills().some((p) => p.value === APPROACHING && p.count === 0));
  assert.ok(app.statusPills().some((p) => p.value === REACHED && p.count === 1));
  assert.equal(app.params().get("st"), APPROACHING);
});

test("2: ?st=Effective Date Reached is accepted before the date (0 matches, not widened)", () => {
  const app = boot({ now: local(2026, 12, 24), search: "?st=Effective+Date+Reached" });
  assert.match(app.$("summary").textContent, /^Showing 0 of 7 regimes where status is Effective Date Reached\./);
});

for (const bogus of ["bogus", "constructor", "__proto__", "toString", "hasOwnProperty", "in force"]) {
  test("2: unknown status value ?st=" + bogus + " is rejected safely", () => {
    const app = boot({ now: local(2027, 1, 19), search: "?" + new URLSearchParams({ st: bogus }) });
    assert.match(app.$("summary").textContent, /^Showing all 7 regimes/);
    assert.equal(app.params().get("st"), null);
    assert.ok(!app.statusPills().some((p) => p.value === bogus));
  });
}

test("2: valid statuses survive alongside rejected ones, without duplicates", () => {
  const app = boot({ now: local(2027, 1, 19), search: "?st=Consultation,bogus,Consultation" });
  assert.match(app.$("summary").textContent, /^Showing 1 of 7 regimes where status is Consultation\./);
});

/* ======================================== 3. Table wrapping / scroll */

function printBlocks(css) {
  const out = [];
  let i = 0;
  while ((i = css.indexOf("@media print", i)) > -1) {
    const start = css.indexOf("{", i);
    let depth = 0, j = start;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}" && --depth === 0) break;
    }
    out.push(css.slice(start + 1, j));
    i = j;
  }
  return out.join("\n");
}
function screenCss(css) {
  let s = css;
  // Strip every @media print block to leave only screen-applicable rules.
  let i;
  while ((i = s.indexOf("@media print")) > -1) {
    const start = s.indexOf("{", i);
    let depth = 0, j = start;
    for (; j < s.length; j++) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}" && --depth === 0) break;
    }
    s = s.slice(0, i) + s.slice(j + 1);
  }
  return s;
}

test("3: the regulatory table sits in a horizontally scrollable wrapper inside the card", () => {
  const card = INDEX_HTML.slice(INDEX_HTML.indexOf('id="table-card"'), INDEX_HTML.indexOf('id="empty"'));
  const wrapTag = card.match(/<div[^>]*id="reg-table-wrap"[^>]*>/);
  assert.ok(wrapTag, "wrapper exists inside #table-card");
  assert.match(wrapTag[0], /class="[^"]*\btable-wrap\b/);
  assert.match(wrapTag[0], /tabindex="0"/);
  assert.match(wrapTag[0], /role="region"/);
  assert.match(wrapTag[0], /aria-label="[^"]+"/);
  assert.ok(card.indexOf("reg-table-wrap") < card.indexOf('class="data-table reg-table"'), "table is inside the wrapper");
  assert.ok(card.indexOf("</table>") < card.lastIndexOf("</div>"), "wrapper closes after the table");
  // The wrapper scrolls on screen.
  assert.match(screenCss(TOKENS_CSS), /\.table-wrap\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(screenCss(STYLES_CSS), /\.reg-table-wrap\s*\{[^}]*overflow-x:\s*auto/);
});

test("3: status badges and key-date notes wrap on screen", () => {
  const css = screenCss(STYLES_CSS);
  assert.match(css, /\.reg-table \.badge\s*\{[^}]*white-space:\s*normal/);
  assert.match(css, /\.reg-table td\.num\s*\{[^}]*white-space:\s*normal/);
  // The rendered key-date cell for the US carries the long note inside td.num.
  const app = boot({ now: local(2026, 12, 24) });
  assert.match(app.$("rows").innerHTML, /data-label="Key date" class="num"><span><strong>18 Jan 2027<\/strong><br>takes effect/);
});

test("3: @media print enables wrapping and visible overflow for A4", () => {
  const print = printBlocks(STYLES_CSS);
  assert.match(print, /#table-card,\s*\.reg-table-wrap\s*\{[^}]*overflow:\s*visible\s*!important/);
  assert.match(print, /\.reg-table th,\s*\.reg-table td,\s*\.reg-table td\.num,\s*\.reg-table \.badge\s*\{[^}]*white-space:\s*normal\s*!important/);
  assert.match(printBlocks(TOKENS_CSS), /\.card-flush,\s*\.table-wrap\s*\{\s*overflow:\s*visible/);
});

test("3: an empty result hides the wrapper (no empty focusable scroll region)", () => {
  const app = boot({ now: local(2026, 12, 24), search: "?q=zzzznomatch" });
  assert.equal(app.$("reg-table-wrap").hidden, true);
  assert.equal(app.$("empty").hidden, false);
});

/* ============================================ 4. Matrix inspector */

test("4: inspecting a US cell then filtering to Singapore clears the inspector", () => {
  const app = boot({ now: local(2026, 12, 24) });
  app.clickCell("us:issue");
  assert.match(app.$("mx-inspect").innerHTML, /US \(GENIUS Act\) · Issue/);
  assert.equal(app.params().get("cell"), "us:issue");

  app.clickFilter("jurisdiction", "Singapore");
  assert.doesNotMatch(app.$("mx-inspect").innerHTML, /GENIUS/);
  assert.match(app.$("mx-inspect").innerHTML, /Select any cell to inspect/);
  assert.doesNotMatch(app.$("mx-rows").innerHTML, /is-selected/);
  assert.equal(app.params().get("cell"), null, "cell dropped from the shared URL");
  assert.equal(app.params().get("j"), "Singapore");
  // Print brief shows no stale cell: the hint-only inspector is hidden in print.
  assert.match(printBlocks(STYLES_CSS), /\.mx-inspect:not\(:has\(h3\)\)\s*\{\s*display:\s*none/);
});

test("4: a cell whose regime still passes the filter is kept", () => {
  const app = boot({ now: local(2026, 12, 24) });
  app.clickCell("sg:issue");
  app.clickFilter("jurisdiction", "Singapore");
  assert.match(app.$("mx-inspect").innerHTML, /MAS \(Singapore\) · Issue/);
  assert.equal(app.params().get("cell"), "sg:issue");
});

test("4: restoring ?j=Singapore&cell=us:issue drops the incompatible cell", () => {
  const app = boot({ now: local(2026, 12, 24), search: "?j=Singapore&cell=us:issue" });
  assert.doesNotMatch(app.$("mx-inspect").innerHTML, /GENIUS/);
  assert.match(app.$("mx-inspect").innerHTML, /Select any cell to inspect/);
  assert.equal(app.params().get("cell"), null);
  assert.equal(app.params().get("j"), "Singapore");
});

test("4: restoring a compatible ?j=Singapore&cell=sg:yield keeps it", () => {
  const app = boot({ now: local(2026, 12, 24), search: "?j=Singapore&cell=sg:yield" });
  assert.match(app.$("mx-inspect").innerHTML, /MAS \(Singapore\) · Earn Yield/);
});

test("4: malformed cell values are still rejected", () => {
  for (const cell of ["us", "us:bogus", "constructor:issue", "us:issue:x", "__proto__:hold"]) {
    const app = boot({ now: local(2026, 12, 24), search: "?" + new URLSearchParams({ cell }) });
    assert.match(app.$("mx-inspect").innerHTML, /Select any cell to inspect/, cell);
  }
});

test("4: when the date rollover filters the inspected regime out, the inspector clears", () => {
  const app = boot({ now: local(2027, 1, 17, 23, 59), search: "?st=Approaching+Effective+Date&cell=us:yield" });
  assert.match(app.$("mx-inspect").innerHTML, /US \(GENIUS Act\) · Earn Yield/);
  app.fireMidnightTimer();
  assert.doesNotMatch(app.$("mx-inspect").innerHTML, /GENIUS/);
  assert.equal(app.params().get("cell"), null);
});

test("4: an empty matrix hides the inspector entirely", () => {
  const app = boot({ now: local(2026, 12, 24), search: "?j=Singapore&st=In+Force" });
  assert.equal(app.$("mx-empty").hidden, false);
  assert.equal(app.$("mx-inspect").hidden, true);
  app.clickFilter("status", "In Force"); // back to Singapore only
  assert.equal(app.$("mx-inspect").hidden, false);
});

/* ============ Round 2, R1: native print rebuilds yesterday's brief metadata */

test("R2-1: native beforeprint after midnight rebuilds header/footer with today's date and changelog window", () => {
  const app = boot({ now: local(2027, 1, 17, 23, 50) });
  app.clickWindow("30");
  const first = app.print();
  assert.equal(app.printDialogs(), 1);
  assert.match(app.headerText(), /As of 17 Jan 2027/);
  assert.match(first.filters.Changelog, /since 18 Dec 2026/);
  assert.match(app.footerText(), /Printed 17 Jan 2027/);

  // Cross midnight with no timer firing, then print from the browser menu.
  app.setNow(local(2027, 1, 18, 0, 5));
  const meta = app.nativePrint();
  assert.equal(meta.print, false, "beforeprint must not reopen the print dialog");
  assert.equal(app.printDialogs(), 1);
  assert.match(app.headerText(), /As of 18 Jan 2027/);
  assert.doesNotMatch(app.headerText(), /17 Jan 2027/);
  assert.match(app.footerText(), /Printed 18 Jan 2027/);
  assert.match(meta.filters.Changelog, /since 19 Dec 2026/);
  assert.doesNotMatch(app.headerText(), /18 Dec 2026/);
  // Body agrees with the header.
  assert.match(app.usMatrixRow(), new RegExp(REACHED));
  assert.match(app.$("cl-summary").textContent, /since 19 Dec 2026/);
});

test("R2-1: print header date comes from the shared TODAY passed to preparePrintHeader", () => {
  const app = boot({ now: local(2027, 1, 17, 23, 50) });
  app.setNow(local(2027, 1, 18, 0, 5));
  const meta = app.print();
  assert.ok(meta.today, "today is passed");
  assert.equal(new Date(meta.today).getDate(), 18);
  assert.match(app.headerText(), /As of 18 Jan 2027/);
});

/* ======= Round 2, R2: date-sensitive actions re-check TODAY before rendering */

test("R2-2: selecting Last 30 days after midnight (timer not fired) renders today's countdown and window", () => {
  const app = boot({ now: local(2027, 1, 17, 22) });
  app.setNow(local(2027, 1, 18, 0, 30));
  app.clickWindow("30");
  const list = app.$("cl-list").innerHTML;
  assert.match(list, /datetime="2027-01-18"[^]*?countdown[^"]*">Today</);
  assert.doesNotMatch(list, /Tomorrow/);
  assert.match(app.$("cl-summary").textContent, /since 19 Dec 2026/);
  assert.equal(app.params().get("cl"), "30");
  // Every other view moved with it.
  assert.match(app.$("deadlines").innerHTML, /kpi-value">Today</);
  assert.ok(app.trackerStatusBadges().includes(REACHED));
});

test("R2-2: a custom changelog date after midnight also re-checks TODAY", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?cl=custom" });
  app.setNow(local(2027, 1, 18, 0, 30));
  app.$("cl-since").value = "2027-01-01";
  fire(app.$("cl-since"), "change");
  assert.match(app.$("cl-list").innerHTML, /countdown[^"]*">Today</);
  assert.doesNotMatch(app.$("cl-list").innerHTML, /Tomorrow/);
});

/* ==== Round 3, MF-1: the custom date entered after midnight is not lost */

test("R3-1: custom date chosen after midnight (timer not fired) is kept in state, list, countdown and URL", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?cl=custom&since=2026-09-01" });
  assert.equal(app.params().get("since"), "2026-09-01");
  app.setNow(local(2027, 1, 18, 0, 30));
  app.$("cl-since").value = "2027-01-01";
  fire(app.$("cl-since"), "change");
  assert.equal(app.$("cl-since").value, "2027-01-01", "input keeps the entered date");
  assert.match(app.$("cl-summary").textContent, /^Showing 1 entry dated since 1 Jan 2027/);
  const list = app.$("cl-list").innerHTML;
  assert.equal((list.match(/class="cl-entry/g) || []).length, 1);
  assert.match(list, /datetime="2027-01-18"[^]*?countdown[^"]*">Today</);
  assert.doesNotMatch(list, /Tomorrow/);
  assert.equal(app.params().get("cl"), "custom");
  assert.equal(app.params().get("since"), "2027-01-01");
  assert.equal(app.share().get("since"), "2027-01-01");
  // The rest of the page also moved to the new day.
  assert.ok(app.trackerStatusBadges().includes(REACHED));
});

test("R3-1: custom date from an empty start after midnight is kept", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?cl=custom" });
  assert.equal(app.params().get("since"), null);
  app.setNow(local(2027, 1, 18, 0, 30));
  app.$("cl-since").value = "2027-01-01";
  fire(app.$("cl-since"), "change");
  assert.equal(app.$("cl-since").value, "2027-01-01");
  assert.match(app.$("cl-summary").textContent, /^Showing 1 entry/);
  assert.equal(app.params().get("since"), "2027-01-01");
});

test("R3-1: clearing or mistyping the custom date after midnight clears the window, not restores the old date", () => {
  for (const bad of ["", "2027-13-45", "not-a-date"]) {
    const app = boot({ now: local(2027, 1, 17, 22), search: "?cl=custom&since=2027-01-01" });
    assert.match(app.$("cl-summary").textContent, /^Showing 1 entry/);
    app.setNow(local(2027, 1, 18, 0, 30));
    app.$("cl-since").value = bad;
    fire(app.$("cl-since"), "change");
    assert.equal(app.$("cl-since").value, "", `input cleared for ${JSON.stringify(bad)}`);
    assert.doesNotMatch(app.$("cl-summary").textContent, /^Showing 1 entry/, `old window not restored for ${JSON.stringify(bad)}`);
    assert.doesNotMatch(app.$("cl-summary").textContent, /1 Jan 2027/);
    assert.equal(app.params().get("cl"), "custom");
    assert.equal(app.params().get("since"), null);
    assert.doesNotMatch(app.$("cl-list").innerHTML, /Tomorrow/);
  }
});

test("R3-1: same custom date change without a rollover still works", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?cl=custom" });
  app.$("cl-since").value = "2027-01-01";
  fire(app.$("cl-since"), "change");
  assert.equal(app.params().get("since"), "2027-01-01");
  assert.match(app.$("cl-list").innerHTML, /countdown[^"]*">Tomorrow</);
});

test("R2-2: opening the comparison drawer after midnight shows today's status and countdown", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?pin=us,sg" });
  app.setNow(local(2027, 1, 18, 0, 30));
  app.$("compare-drawer").hidden = true;
  app.openCompare();
  const table = app.$("compare-table").innerHTML;
  assert.match(table, new RegExp(REACHED));
  assert.doesNotMatch(table, new RegExp(APPROACHING));
  assert.doesNotMatch(table, /Tomorrow/);
});

test("R2-2: copying a share link after midnight drops a cell that expired with the date", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?st=Approaching+Effective+Date&cell=us:yield" });
  assert.equal(app.params().get("cell"), "us:yield");
  app.setNow(local(2027, 1, 18, 0, 30));
  const link = app.share();
  assert.equal(link.get("cell"), null, "expired inspected cell not shared");
  assert.equal(link.get("st"), APPROACHING);
  assert.doesNotMatch(app.$("mx-inspect").innerHTML, /GENIUS/);
  assert.equal(app.params().get("cell"), null);
});

test("R2-2: any URL sync after midnight (e.g. role lens) re-checks TODAY first", () => {
  const app = boot({ now: local(2027, 1, 17, 22), search: "?st=Approaching+Effective+Date&cell=us:yield" });
  app.setNow(local(2027, 1, 18, 0, 30));
  fire(app.$("role-lens"), "click", clickTarget({ "[data-role]": { dataset: { role: "fi" } } }));
  assert.equal(app.params().get("cell"), null);
  assert.ok(app.statusPills().some((p) => p.value === REACHED));
});

/* ===== Round 2, R3: pending keyword debounce is flushed before output */

function typedSingapore() {
  const app = boot({ now: local(2026, 12, 24) });
  app.clickCell("us:issue");
  assert.match(app.$("mx-inspect").innerHTML, /US \(GENIUS Act\) · Issue/);
  app.type("Singapore");
  // Within the 200ms window: the debounce has not fired yet.
  assert.ok(app.pendingTimers().some((t) => t.delay === 200), "keyword debounce is pending");
  assert.match(app.$("summary").textContent, /^Showing all 7 regimes/);
  return app;
}
function assertSettledOnSingapore(app) {
  assert.ok(!app.pendingTimers().some((t) => t.delay === 200), "debounce flushed");
  assert.match(app.$("summary").textContent, /^Showing 1 of 7 regimes/);
  assert.doesNotMatch(app.$("mx-inspect").innerHTML, /GENIUS/);
  assert.doesNotMatch(app.$("mx-rows").innerHTML, /GENIUS/);
  assert.equal(app.params().get("q"), "Singapore");
  assert.equal(app.params().get("cell"), null);
}

test("R2-3: print within the debounce window flushes the keyword before building the brief", () => {
  const app = typedSingapore();
  const meta = app.print();
  assert.equal(meta.filters.Keyword, "Singapore");
  assertSettledOnSingapore(app);
});

test("R2-3: native beforeprint within the debounce window flushes the keyword", () => {
  const app = typedSingapore();
  const meta = app.nativePrint();
  assert.equal(meta.filters.Keyword, "Singapore");
  assert.match(app.headerText(), /Singapore/);
  assertSettledOnSingapore(app);
});

test("R2-3: CSV export within the debounce window exports only the filtered regimes", () => {
  const app = typedSingapore();
  const csv = app.exportCsv();
  assert.deepEqual(csv.rows.map((r) => r.jurisdiction), ["Singapore"]);
  assertSettledOnSingapore(app);
});

test("R2-3: share link within the debounce window has q=Singapore and no stale cell", () => {
  const app = typedSingapore();
  const link = app.share();
  assert.equal(link.get("q"), "Singapore");
  assert.equal(link.get("cell"), null);
  assertSettledOnSingapore(app);
});

test("R2-3: once flushed, the debounce does not re-fire; a later keystroke still debounces", () => {
  const app = typedSingapore();
  app.share();
  assert.equal(app.pendingTimers().filter((t) => t.delay === 200).length, 0);
  app.type("Singapore yield");
  assert.equal(app.pendingTimers().filter((t) => t.delay === 200).length, 1);
});

/* ================================================== hygiene checks */

test("browser JS stays ES5 (no arrow functions, let/const or template literals)", () => {
  for (const [name, src] of [["app.js", APP_JS], ["suite-utils.js", SU_JS]]) {
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    assert.doesNotMatch(code, /=>/, name + " has an arrow function");
    assert.doesNotMatch(code, /\b(let|const)\s+[A-Za-z_$]/, name + " has let/const");
    assert.doesNotMatch(code, /`/, name + " has a template literal");
  }
});

test("dated statuses are derived from one shared date, not ad hoc new Date() calls", () => {
  // Only readToday(), the log timestamp and the midnight scheduler read the clock.
  const reads = APP_JS.match(/new Date\(\)/g) || [];
  assert.equal(reads.length, 3);
  // Every SuiteUtils date helper call in app.js passes the shared TODAY.
  const calls = APP_JS.match(/SU\.(daysUntil|daysSince|formatCountdown|isStale|formatToday|formatFreshnessBadge)\([^;]*?\)/g) || [];
  assert.ok(calls.length > 5);
  for (const c of calls) assert.match(c, /TODAY/, c);
});
