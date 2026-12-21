(function () {
  "use strict";

  /* ------------------------------------------------------------------ data
     Everything below is transcribed from the project's public source file.
     null means the cited sources do not state it. */

  var ND = "Not publicly disclosed";

  // kind: official (regulator, standard-setter, industry body), issuer, secondary
  var SOURCES = {
    mas: ["MAS media release: consultation on stablecoin legislative amendments", "1 Sep 2026", "official", "https://www.mas.gov.sg/news/media-releases/2026/mas-consults-on-legislative-amendments-to-implement-stablecoin-regulatory-framework"],
    sgRulebook: ["Stablecoin Rulebook: Singapore framework and MAS consultation", "", "secondary", "https://stablecoinrulebook.com/singapore-stablecoin-framework-mas-consultation/"],
    rsm: ["RSM Singapore: what P015-2026 proposes", "", "secondary", "https://www.rsm.global/singapore/insights/mas-regulated-stablecoins-what-p015-2026-proposes-and-what-prepare"],
    hkRulebook: ["Stablecoin Rulebook: Hong Kong ordinance and first licences", "updated 15 Dec 2026", "secondary", "https://stablecoinrulebook.com/hong-kong-stablecoins-ordinance-first-licences/"],
    lawasia: ["Law.asia: Hong Kong stablecoin licensing regime", "", "secondary", "https://law.asia/hong-kong-stablecoin-licensing-regime/"],
    anchorpoint: ["Anchorpoint / ChinaAMC: HKDAP digital fund announcement (PDF)", "18 Sep 2026", "issuer", "https://anchorpoint.hk/uploads/2026/09/ChinaAMC-Completes-Hong-Kongs-First-Investment-Use-Case-Enabled-by-HKDAP-for-Digital-Fund-Transactions.pdf"],
    jpRoutes: ["Pro-Innovation: Japan stablecoin issuer routes", "23 Sep 2026", "secondary", "https://www.pro-innovation.net/blogs/posts/japan-stablecoin-issuer-routes-2026"],
    theblock: ["The Block: Japan tax reporting for trust-type stablecoins", "18 Dec 2026", "secondary", "https://www.theblock.co/news/regulation/2026-12-18-japan-tax-reporting-trust-type-stablecoins-456092"],
    achivx: ["Achivx: Japan Payment Services Act register overview", "Nov 2026", "secondary", "https://achivx.org/regulation/japan/"],
    amlzone: ["AML Zone: UAE stablecoin licensing guide", "updated 26 Nov 2026", "secondary", "https://amlzone.com/blog/stablecoin-licence-uae"],
    regalert: ["RegAlert: UAE stablecoin guide", "2026", "secondary", "https://regalert.today/guides/stablecoins/AE"],
    regwatch: ["RegWatch: GENIUS Act implementation tracker", "2 Oct 2026", "secondary", "https://www.regwatch.io/blog/genius-act-implementation-tracker"],
    gid: ["Global Investor Daily: 18 Jan 2027 effective date", "", "secondary", "https://globalinvestordaily.com/688/"],
    fdic: ["FDIC board memo on permitted payment stablecoin issuers (PDF)", "", "official", "https://www.fdic.gov/board/board-memo-genius-ppsi.pdf"],
    fti: ["FTI Treasury: stablecoins and treasury policy", "", "secondary", "https://www.ftitreasury.com/stablecoins-treasury-policy/"],
    insider: ["Stablecoin Insider: stablecoin corridors in Asia 2026", "6 Oct 2026", "secondary", "https://stablecoininsider.org/stablecoin-corridors-in-asia/"],
    migration: ["The Migration: USDC market cap", "20 Dec 2026", "secondary", "https://themigration.org/assets/usdc/"],
    maxbit: ["MaxBit / DefiLlama: stablecoin supply snapshot", "20 Dec 2026", "secondary", "https://maxbit.cc/stablecoin-market-cap"],
    usyc: ["Crypto Briefing: Circle USYC", "", "secondary", "https://cryptobriefing.com/circle-usyc-largest-tokenized-treasury-product/"],
    usdg: ["Stable Registry: USDC and USDG compared", "", "secondary", "https://stableregistry.com/compare/usdc-vs-usdg/"],
    cryptoeconomy: ["Crypto Economy: EBA data on Europe’s regulated stablecoins", "", "secondary", "https://crypto-economy.com/circles-usdc-holds-95-of-europes-regulated-stablecoin-market-eba-data-shows/"],
    xusd: ["CryptoCoin.news: StraitsX XUSD", "", "secondary", "https://cryptocoin.news/stablecoins/straitsx-xusd/"],
    xsgd: ["CryptoCoin.news: XSGD", "", "secondary", "https://cryptocoin.news/stablecoins/xsgd/"],
    straitsx: ["Fintech News Singapore: StraitsX expansion to Monad", "", "secondary", "https://fintechnews.sg/138322/digitalassets/straitsx-xsgd-xusd-monad-2027/"],
    benji: ["Crypto Briefing: Franklin Templeton tokenised T-bills", "", "secondary", "https://cryptobriefing.com/franklin-templeton-tokenized-t-bills-3-3-billion/"],
    ftsg: ["Franklin Templeton: tokenised retail fund with DBS", "announced 10 Nov 2025", "issuer", "https://www.franklintempleton.com.sg/press-releases/franklin-templeton-collaborates-with-dbs-bank-to-launch-singapores-first-tokenized-retail-fund"],
    castle: ["Castle Labs: tokenised Treasuries", "", "secondary", "https://castlelabs.io/research/tokenized-treasuries"],
    cryptonews: ["CryptoNews.net: tokenised fund coverage", "", "secondary", "https://cryptonews.net/news/finance/33900244/"],
    rwatracker: ["RWA Tracker", "", "secondary", "https://www.rwatracker.app/"],
    rwaf: ["RWAF: Ondo Finance and RWA issuers", "Dec 2026", "secondary", "https://www.rwaf.xyz/research/ondo-finance-rwa-issuers-dec-2026/"],
    ledger: ["Ledger Insights: 24/7 trading of retail tokenised MMFs in Hong Kong", "", "secondary", "https://www.ledgerinsights.com/hong-kong-launches-regulated-24-7-trading-of-retail-tokenized-money-market-funds/"],
    catalyx: ["Catalyx: Standard Chartered tokenised money market funds", "", "secondary", "https://tokenization.catalyx.solutions/use-cases/standard-chartered-tokenized-money-market-funds"],
    cammf: ["RWA.xyz: CAMMF asset page", "", "secondary", "https://app.rwa.xyz/assets/CAMMF"],
    remit: ["RemitRoutes: World Bank remittance cost report", "Issue 54, Q3 2025", "secondary", "https://remitroutes.com/blog/world-bank-remittance-cost-report-2026"],
    bis: ["BIS Working Paper 1385: competing rails for crossborder payments", "19 Oct 2026", "official", "https://www.bis.org/publications/working-paper-1385-competing-rails-crossborder-payments-banks-fintechs-and-stablecoins"],
    dollars: ["Dollars and Sense: overseas PayNow transfers", "", "secondary", "https://dollarsandsense.sg/duitnow-promptpay-upi-guide-overseas-paynow-transfers/"],
    abs: ["Association of Banks in Singapore: overview of e-payment methods (PDF)", "", "official", "https://abs.org.sg/docs/library/overview-of-all-e-payment-methods.pdf"],
    hitpay: ["HitPay: PromptPay", "", "issuer", "https://hitpayapp.com/sg/promptpay"]
  };

  var SOURCE_GROUPS = [
    ["Singapore", ["mas", "sgRulebook", "rsm"]],
    ["Hong Kong", ["hkRulebook", "lawasia", "anchorpoint"]],
    ["Japan", ["jpRoutes", "theblock", "achivx"]],
    ["United Arab Emirates", ["amlzone", "regalert"]],
    ["United States", ["regwatch", "gid", "fdic", "fti"]],
    ["Volumes, flows and supply", ["insider", "migration", "maxbit"]],
    ["Payment institution licences in Singapore", ["usyc", "usdg", "cryptoeconomy", "xusd", "xsgd", "straitsx"]],
    ["Wider research file: tokenised funds (no figures used on this page)", ["benji", "ftsg", "castle", "cryptonews", "rwatracker", "rwaf", "ledger", "catalyx", "cammf"]],
    ["Wider research file: cross-border payment costs (no figures used on this page)", ["remit", "bis", "dollars", "abs", "hitpay"]]
  ];

  var JURISDICTIONS = ["Singapore", "Hong Kong", "Japan", "UAE", "United States"];
  var STATUSES = ["In Force", "Consultation", "Approaching Effective Date"];
  var PILLARS = ["Licensing", "Reserves & MMF", "Redemption & Yield", "Distribution & Tax"];
  var BADGE = { "In Force": "badge-live", "Consultation": "badge-consult", "Approaching Effective Date": "badge-upcoming" };

  var REGIMES = [
    {
      id: "sg-mas", jurisdiction: "Singapore", authority: "MAS", name: "MAS-regulated stablecoins (MAS-SCS)",
      status: "Consultation", keyDate: "1 Sep 2026", keyDateNote: "consultation published",
      issue: "Licensed issuers only, for SGD or G10-pegged coins issued in Singapore",
      reserves: "Segregated reserve assets", redemption: "Redemption at par",
      summary: "Consultation Paper P015-2026 proposes amendments to the Payment Services Act 2019 to put the single-currency stablecoin (SCS) framework into law. Only licensed issuers could label a token a “MAS-regulated stablecoin”. Stablecoins outside the framework stay regulated as Digital Payment Tokens.",
      entities: ["No issuer licensed under the proposed framework is named in the cited sources.", "Major Payment Institution licence holders (a separate, existing licence): Circle, Paxos Digital Singapore Pte. Ltd. and StraitsX."],
      reserveDetail: "The proposal covers reserve asset segregation, prudential capital and disclosure. Eligible reserve assets and any money market fund treatment: not publicly disclosed in the cited sources.",
      redemptionDetail: "Redemption at par. Treatment of yield: not publicly disclosed in the cited sources.",
      distribution: null,
      pillars: ["Licensing", "Reserves & MMF", "Redemption & Yield"],
      sources: ["mas", "sgRulebook", "rsm", "usyc", "usdg", "straitsx"]
    },
    {
      id: "hk-hkma", jurisdiction: "Hong Kong", authority: "HKMA", name: "Stablecoins Ordinance",
      status: "In Force", keyDate: "1 Aug 2025", keyDateNote: "in force",
      issue: "HKMA licensees, for issuance in Hong Kong or HKD-referenced coins issued anywhere",
      reserves: null, redemption: null,
      summary: "A mandatory licence applies to anyone issuing a fiat-referenced stablecoin in Hong Kong, or an HKD-referenced one anywhere. Licensees appear on a public register under section 21, and the HKMA supervises them under a supervision guideline and an AML guideline. It has said the total number of licences will remain “very limited”.",
      entities: ["Anchorpoint Financial Limited (HKDAP): licensed 10 Apr 2026.", "The Hongkong and Shanghai Banking Corporation Limited (HSBC RedCoin): licensed 10 Apr 2026."],
      reserveDetail: null, redemptionDetail: null,
      distribution: "HKDAP opened to institutions in beta on 12 Aug 2026 and settled a ChinaAMC digital fund transaction in Sep 2026. HSBC RedCoin opened to retail users on PayMe on 23 Oct 2026.",
      pillars: ["Licensing", "Distribution & Tax"],
      sources: ["hkRulebook", "lawasia", "anchorpoint"]
    },
    {
      id: "jp-fsa", jurisdiction: "Japan", authority: "FSA", name: "Payment Services Act: Electronic Payment Instruments",
      status: "In Force", keyDate: "18 Dec 2026", keyDateNote: "tax proposal",
      issue: "Banks, trust companies and registered fund transfer service providers",
      reserves: null, redemption: null,
      summary: "The amended Payment Services Act gives issuers three routes: banks, trust companies (through a specified trust beneficial interest, Art. 2(9)) and fund transfer service providers. The regime is live and expanding. In August 2026 the FSA set up a dedicated division for crypto-assets and stablecoins.",
      entities: ["JPYC: registered as a Fund Transfer Service Provider on 18 Aug 2025, issuing since 27 Oct 2025.", "A Japanese trust bank issued the first trust-type yen stablecoin in June 2026. Its name is not publicly disclosed in the cited sources.", "Two exchanges are registered to distribute USDC, the second since August 2026."],
      reserveDetail: null, redemptionDetail: null,
      distribution: "USDC is distributed through registered exchanges. On 18 Dec 2026 the ruling parties proposed easing tax reporting rules for trust-type stablecoins so they can circulate openly on-chain. This is a proposal, not law.",
      pillars: ["Licensing", "Distribution & Tax"],
      sources: ["jpRoutes", "theblock", "achivx"]
    },
    {
      id: "ae-cbuae", jurisdiction: "UAE", authority: "CBUAE", name: "Payment Token Services Regulation",
      status: "In Force", keyDate: null,
      issue: "UAE licensees for AED-pegged tokens; foreign-currency issuers must register",
      reserves: null, redemption: null,
      summary: "The Central Bank of the UAE has sole authority over AED-pegged payment tokens, which only UAE licensees may issue. It also registers issuers of foreign-currency payment tokens used for UAE payments.",
      entities: null, reserveDetail: null, redemptionDetail: null,
      distribution: "Foreign-currency payment tokens can be used for UAE payments through issuer registration with the CBUAE.",
      pillars: ["Licensing", "Distribution & Tax"], sources: ["amlzone", "regalert"]
    },
    {
      id: "ae-vara", jurisdiction: "UAE", authority: "VARA (Dubai)", name: "Fiat-Referenced Virtual Assets rules",
      status: "In Force", keyDate: null,
      issue: "Covers non-AED fiat-referenced tokens in Dubai, excluding the DIFC",
      reserves: null, redemption: null,
      summary: "VARA’s rules cover tokens referenced to fiat currencies other than the dirham in Dubai, excluding the DIFC. AED-pegged issuance is reserved to the CBUAE.",
      entities: null, reserveDetail: null, redemptionDetail: null, distribution: null,
      pillars: ["Licensing"], sources: ["amlzone", "regalert"]
    },
    {
      id: "ae-adgm", jurisdiction: "UAE", authority: "ADGM (FSRA)", name: "Fiat-Referenced Tokens framework",
      status: "In Force", keyDate: null,
      issue: "Covers non-AED fiat-referenced tokens issued or used in ADGM",
      reserves: null, redemption: null,
      summary: "The FSRA’s framework covers fiat-referenced tokens issued or used in Abu Dhabi Global Market, other than those pegged to the dirham. AED-pegged issuance is reserved to the CBUAE.",
      entities: null, reserveDetail: null, redemptionDetail: null,
      distribution: "The framework reaches tokens used in ADGM, not only those issued there.",
      pillars: ["Licensing", "Distribution & Tax"], sources: ["amlzone", "regalert"]
    },
    {
      id: "us-genius", jurisdiction: "United States", authority: "OCC, FDIC, Federal Reserve, NCUA", name: "GENIUS Act (Public Law 119-27)",
      status: "Approaching Effective Date", keyDate: "18 Jan 2027", keyDateNote: "takes effect",
      issue: "Holders of a federal or qualified state licence",
      reserves: "1:1 in cash, short-dated Treasuries, overnight repo or qualifying Treasury MMFs",
      redemption: "Redemption at par; limits on paying yield or interest",
      summary: "Enacted on 18 July 2025. Under Section 20 the Act takes effect on the earlier of 18 months after enactment or 120 days after the primary federal regulators issue final rules. None of the four had issued a final rule by 2 Oct 2026, and the US Treasury confirmed 18 January 2027 as the effective date.",
      entities: null,
      reserveDetail: "From 18 January 2027, 1:1 backing in high-quality liquid assets: cash, short-dated US Treasuries, and overnight repo or qualifying Treasury money market funds. Monthly reserve attestations are required.",
      redemptionDetail: "Redemption at par, with restrictions on paying yield or interest on payment stablecoins.",
      distribution: null,
      pillars: ["Licensing", "Reserves & MMF", "Redemption & Yield"],
      sources: ["regwatch", "gid", "fdic", "fti"]
    }
  ];

  // month:true means the source gives only a month; plotted mid-month as a hollow marker
  var EVENTS = [
    ["2025-08-01", "1 Aug 2025", "Hong Kong", "Stablecoins Ordinance comes into force"],
    ["2025-08-18", "18 Aug 2025", "Japan", "JPYC registered as a Fund Transfer Service Provider"],
    ["2025-10-27", "27 Oct 2025", "Japan", "JPYC begins issuing its yen stablecoin"],
    ["2026-04-10", "10 Apr 2026", "Hong Kong", "First two issuer licences granted, to Anchorpoint and HSBC"],
    ["2026-06-15", "Jun 2026", "Japan", "First trust-type yen stablecoin issued by a Japanese trust bank", true],
    ["2026-08-12", "12 Aug 2026", "Hong Kong", "Anchorpoint opens HKDAP to institutions in beta"],
    ["2026-08-15", "Aug 2026", "Japan", "Second exchange registered to distribute USDC; FSA sets up a crypto-asset and stablecoin division", true],
    ["2026-09-01", "1 Sep 2026", "Singapore", "MAS publishes Consultation Paper P015-2026"],
    ["2026-09-15", "Sep 2026", "Hong Kong", "HKDAP settles a ChinaAMC digital fund transaction", true],
    ["2026-10-02", "2 Oct 2026", "United States", "No final GENIUS Act rule from any of the four federal regulators by this date"],
    ["2026-10-23", "23 Oct 2026", "Hong Kong", "HSBC RedCoin launches for retail users on PayMe"],
    ["2026-12-18", "18 Dec 2026", "Japan", "Ruling parties propose easier tax reporting for trust-type stablecoins"],
    ["2027-01-18", "18 Jan 2027", "United States", "GENIUS Act takes effect, including its reserve and MMF requirements"]
  ].map(function (e, i) { return { i: i, t: Date.parse(e[0]), label: e[1], place: e[2], text: e[3], month: !!e[4] }; });

  var CHARTS = [
    {
      id: "enduser", tab: "Genuine end-user payments", title: "APAC accounts for ~$245B of ~$390B in end-user payments",
      sub: "US$ billions, annualised, as of Dec 2025", max: 250, step: 50, fmt: function (v) { return "$" + v + "B"; },
      bars: [
        ["Asia-Pacific", 245, "~$245B", "62.8% of the global total (derived)", true],
        ["North America", 95, "~$95B", "24.4% of the global total (derived)"],
        ["Europe", 50, "~$50B", "12.8% of the global total (derived)"]
      ],
      facts: [["Global total", "~$390B"], ["Of which B2B", "~$226B"], ["B2B growth, year on year", "+733%"], ["Stablecoin-linked card spend", "$4.5B"], ["Card spend growth, year on year", "+673%"]],
      notes: ["The narrowest measure: payments by end users, equal to 0.02% of global payments.", "B2B and card spend cut the same total by type, so do not add them to the regional bars."],
      by: "McKinsey & Artemis Analytics"
    },
    {
      id: "tracker", tab: "Quarterly payments-tracker volume", title: "Nearly two-thirds of Q1 2026 volume originated in Asia",
      sub: "Approximate share of ~$4.5T global volume, Q1 2026", max: 80, step: 20, fmt: function (v) { return v + "%"; },
      bars: [
        ["Asia", 65, "~65%", "Primarily Singapore, Hong Kong and Japan", true],
        ["North America", 25, "~25%", "Approximate share as published"],
        ["Europe", 13, "~13%", "Approximate share as published"]
      ],
      facts: [["Global total, one quarter", "~$4.5T"], ["Asia", "~65%"], ["North America", "~25%"], ["Europe", "~13%"]],
      notes: ["The published shares are approximate and add up to about 103%. They are shown as published, not rescaled.", "Asian volume is primarily from Singapore, Hong Kong and Japan. This is one quarter, not a year."],
      by: "a16z crypto"
    },
    {
      id: "onchain", tab: "Adjusted on-chain volume", title: "June 2026 set a monthly record of $1.79T",
      sub: "US$ trillions, global", max: 12, step: 3, fmt: function (v) { return v ? "$" + v + "T" : "$0"; },
      bars: [
        ["12 months to Jun 2026", 10.2, "$10.2T", "Trailing 12 months, global"],
        ["June 2026 alone", 1.79, "$1.79T", "Record month, up 125% year on year; USDC share 67%"]
      ],
      facts: [["12 months to June 2026", "$10.2T"], ["June 2026", "$1.79T"], ["June growth, year on year", "+125%"], ["USDC share, June 2026", "67%"], ["APAC share", ND]],
      notes: ["Strips out bot and wash activity but still includes trading and treasury transfers, so it is much larger than end-user payments.", "The cited source gives no regional split for this measure."],
      by: "Visa Onchain Analytics"
    }
  ];

  var MEASURES = [
    ["Genuine end-user payments", "~$390B", "Annualised, as of Dec 2025", "62.8%", "End-user payments only", "McKinsey & Artemis Analytics"],
    ["Quarterly payments-tracker volume", "~$4.5T", "Q1 2026, one quarter", "~65% (Asia)", "Payments-tracker volume, by region of origin", "a16z crypto"],
    ["Adjusted on-chain volume", "$10.2T", "12 months to Jun 2026", ND, "On-chain transfers less bot and wash activity; includes trading and treasury", "Visa Onchain Analytics"]
  ];

  var FLOWS = [
    ["APAC cross-border payments"],
    ["Outbound cross-border payments", "$13.5T", "2025", "FXC Intelligence", "insider"],
    ["Outbound cross-border payments, projected", "$24T", "2035", "FXC Intelligence", "insider"],
    ["Remittances"],
    ["India, inward remittances", "$135.46B", "FY2024–25", "Economic Survey", "insider"],
    ["India, net private transfers", "$144.8B", "FY2025–26", ND, "insider"],
    ["Philippines, cash remittances", "$35.63B", "2025", "BSP", "insider"],
    ["Philippines, cash remittances, forecast", "$36.7B", "2026", ND, "insider"],
    ["Growth in APAC-origin flows"],
    ["APAC to MENA", "+604%", "2025", "Triple-A", "insider"],
    ["APAC to Europe", "+205%", "2025", "Triple-A", "insider"],
    ["Stablecoin supply"],
    ["Global stablecoin market cap", "$308.0B", "13 Aug 2026", "Reap / DefiLlama / rwa.xyz", "insider"],
    ["Global stablecoin market cap", "$281.09B", "20 Dec 2026", "DefiLlama", "maxbit"],
    ["USDC market cap, 16 chains", "$68.84B", "20 Dec 2026", "The Migration", "migration"]
  ];

  /* --------------------------------------------------------------- helpers */

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
  }
  function nd(v) { return v ? esc(v) : '<span class="undisclosed">' + ND + "</span>"; }
  function ndMaybe(v) { return v === ND ? nd(null) : esc(v); }
  function listOr(items, word) {
    return items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + " " + word + " " + items[items.length - 1];
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function link(id, text) {
    return '<a href="' + esc(SOURCES[id][3]) + '" target="_blank" rel="noopener noreferrer">' + esc(text || SOURCES[id][0]) + "</a>";
  }
  function sourceItem(id, showUrl) {
    var s = SOURCES[id], kind = { official: "Official", issuer: "Issuer", secondary: "Secondary" }[s[2]];
    return "<li>" + link(id) + '<span class="kind kind-' + s[2] + '">' + kind + (s[1] ? ", " + esc(s[1]) : "") + "</span>" +
      (showUrl ? '<span class="url">' + esc(s[3]) + "</span>" : "") + "</li>";
  }

  /* ------------------------------------------------- local interaction log */

  var LOG_KEY = "apac-reg-tracker-log";
  function readLog() {
    try { var v = JSON.parse(localStorage.getItem(LOG_KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function log(type, detail) {
    var entries = readLog();
    entries.push({ at: new Date().toISOString(), type: type, detail: detail });
    try { localStorage.setItem(LOG_KEY, JSON.stringify(entries.slice(-200))); } catch (e) { /* storage blocked: skip logging */ }
    renderLog();
  }
  function nameOf(id) {
    var r = REGIMES.filter(function (x) { return x.id === id; })[0];
    return r ? r.authority : id;
  }
  function renderLog() {
    if (!$("log").open) return;
    var entries = readLog();
    $("log-count").textContent = entries.length ? plural(entries.length, "entry").replace("entrys", "entries") + ". Latest 20:" : "Nothing recorded.";
    $("log-list").innerHTML = entries.slice(-20).reverse().map(function (e) {
      var ids = Array.isArray(e.detail) ? e.detail.map(nameOf).join("; ") : String(e.detail);
      return "<li>" + esc(String(e.at).slice(0, 19).replace("T", " ")) + " UTC, " + esc(e.type) + ": " + esc(ids || "none") + "</li>";
    }).join("");
    $("log-clear").hidden = !entries.length;
  }

  /* ---------------------------------------------------------------- filters */

  var state = { jurisdiction: [], status: [], pillar: [], q: "", open: {}, event: null, chart: "enduser" };

  // Only stated facts are searchable, so "Not publicly disclosed" never creates a match.
  var SEARCH_FIELDS = [
    ["regime name", function (r) { return r.name + " " + r.authority + " " + r.jurisdiction; }],
    ["status", function (r) { return r.status + " " + (r.keyDate || ""); }],
    ["who can issue", function (r) { return r.issue; }],
    ["summary", function (r) { return r.summary; }],
    ["entities", function (r) { return (r.entities || []).join(" "); }],
    ["reserves", function (r) { return (r.reserves || "") + " " + (r.reserveDetail || ""); }],
    ["redemption and yield", function (r) { return (r.redemption || "") + " " + (r.redemptionDetail || ""); }],
    ["distribution and tax", function (r) { return r.distribution || ""; }]
  ];
  function words(q) { return q.toLowerCase().split(/\s+/).filter(Boolean); }

  // Each gate returns pass/fail plus the sentence that explains it. No scores.
  function evaluate(r) {
    var pass = [], fail = [];
    function gate(ok, yes, no) { (ok ? pass : fail).push(ok ? yes : no); }

    if (state.jurisdiction.length) {
      gate(state.jurisdiction.indexOf(r.jurisdiction) > -1, "jurisdiction is " + r.jurisdiction,
        "jurisdiction is " + r.jurisdiction + ", not " + listOr(state.jurisdiction, "or"));
    }
    if (state.status.length) {
      gate(state.status.indexOf(r.status) > -1, "status is " + r.status,
        "status is " + r.status + ", not " + listOr(state.status, "or"));
    }
    if (state.pillar.length) {
      var hits = state.pillar.filter(function (p) { return r.pillars.indexOf(p) > -1; });
      gate(hits.length, "sources describe " + listOr(hits, "and"),
        "cited sources describe no " + listOr(state.pillar, "or") + " provision");
    }
    words(state.q).forEach(function (w) {
      var fields = SEARCH_FIELDS.filter(function (f) { return f[1](r).toLowerCase().indexOf(w) > -1; }).map(function (f) { return f[0]; });
      gate(fields.length, "“" + w + "” appears in " + listOr(fields, "and"), "“" + w + "” does not appear in its text");
    });
    return { pass: pass, fail: fail };
  }
  function isFiltering() { return !!(state.jurisdiction.length || state.status.length || state.pillar.length || words(state.q).length); }

  function sentence(parts) {
    var s = parts.join("; ");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }

  function detailHtml(r) {
    function block(title, html) { return "<section><h3>" + title + "</h3>" + html + "</section>"; }
    function para(v) { return "<p>" + nd(v) + "</p>"; }
    return '<div class="detail"><div>' +
      block("Regulatory summary", para(r.summary)) +
      block("Licensed and registered entities", r.entities ? "<ul>" + r.entities.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>" : para(null)) +
      block("Sources", '<ul class="source-list">' + r.sources.map(function (s) { return sourceItem(s); }).join("") + "</ul>") +
      "</div><div>" +
      block("Reserve and MMF requirements", para(r.reserveDetail)) +
      block("Redemption and yield", para(r.redemptionDetail)) +
      block("Distribution and tax", para(r.distribution)) +
      "</div></div>";
  }

  function renderPills() {
    [["jurisdiction", JURISDICTIONS], ["status", STATUSES], ["pillar", PILLARS]].forEach(function (g) {
      document.querySelector('[data-gate="' + g[0] + '"]').innerHTML = g[1].map(function (v) {
        return '<button type="button" class="filter-pill" aria-pressed="false" data-value="' + esc(v) + '">' + esc(v) + "</button>";
      }).join("");
    });
  }

  function renderTracker() {
    document.querySelectorAll("[data-gate] button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(state[b.parentNode.dataset.gate].indexOf(b.dataset.value) > -1));
    });
    var filtering = isFiltering();
    var results = REGIMES.map(function (r) { return { r: r, e: evaluate(r) }; });
    var shown = results.filter(function (x) { return !x.e.fail.length; });
    var out = results.filter(function (x) { return x.e.fail.length; });
    var selectedPlace = state.event === null ? null : EVENTS[state.event].place;

    $("rows").innerHTML = shown.map(function (x) {
      var r = x.r, open = !!state.open[r.id];
      return '<tr role="row" id="row-' + r.id + '"' + (r.jurisdiction === selectedPlace ? ' class="is-highlighted"' : "") + ">" +
        '<th role="rowheader" scope="row" class="regime-cell"><button type="button" class="expander" data-id="' + r.id + '" aria-expanded="' + open + '" aria-controls="detail-' + r.id + '">' +
        '<svg class="chevron" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "<span><strong>" + esc(r.jurisdiction) + "</strong>" + esc(r.name) + "<small>" + esc(r.authority) + "</small></span></button>" +
        (filtering ? '<p class="why">Matches: ' + esc(x.e.pass.join("; ")) + ".</p>" : "") + "</th>" +
        '<td role="cell" data-label="Status"><span class="badge ' + BADGE[r.status] + '">' + esc(r.status) + "</span></td>" +
        '<td role="cell" data-label="Who can issue"><span>' + esc(r.issue) + "</span></td>" +
        '<td role="cell" data-label="Reserves &amp; MMF"><span>' + nd(r.reserves) + "</span></td>" +
        '<td role="cell" data-label="Redemption &amp; yield"><span>' + nd(r.redemption) + "</span></td>" +
        '<td role="cell" data-label="Key date" class="num"><span>' + (r.keyDate ? "<strong>" + esc(r.keyDate) + "</strong><br>" + esc(r.keyDateNote) : nd(null)) + "</span></td></tr>" +
        '<tr role="row" class="detail-row" id="detail-' + r.id + '"' + (open ? "" : " hidden") + '><td role="cell" colspan="6">' + detailHtml(r) + "</td></tr>";
    }).join("");

    var conditions = [];
    if (state.jurisdiction.length) conditions.push("jurisdiction is " + listOr(state.jurisdiction, "or"));
    if (state.status.length) conditions.push("status is " + listOr(state.status, "or"));
    if (state.pillar.length) conditions.push("pillar is " + listOr(state.pillar, "or"));
    if (words(state.q).length) conditions.push("the text contains " + listOr(words(state.q).map(function (w) { return "“" + w + "”"; }), "and"));

    $("summary").textContent = filtering
      ? "Showing " + shown.length + " of " + REGIMES.length + " regimes where " + listOr(conditions, "and") + "."
      : "Showing all " + REGIMES.length + " regimes across 5 jurisdictions. No filters set.";
    $("reset").hidden = !filtering;
    document.querySelector(".reg-table").hidden = !shown.length;
    $("empty").hidden = !!shown.length;
    $("empty").textContent = shown.length ? "" : "No regime passes every filter. The list below shows which filter each one fails; clear one to widen the results.";
    $("excluded").hidden = !out.length;
    if (!shown.length) $("excluded").open = true;
    $("excluded-h").textContent = "Why " + plural(out.length, "regime") + (out.length === 1 ? " is" : " are") + " filtered out";
    $("excluded-list").innerHTML = out.map(function (x) {
      return "<li><strong>" + esc(x.r.jurisdiction + ", " + x.r.authority) + ".</strong> " + esc(sentence(x.e.fail)) + "</li>";
    }).join("");
    return { shown: shown.map(function (x) { return x.r.id; }), out: out.map(function (x) { return x.r.id; }) };
  }

  function applyFilters() {
    var res = renderTracker();
    log("shown", res.shown);
    if (res.out.length) log("filtered", res.out);
  }

  /* --------------------------------------------------------------- timeline */

  function renderTimeline() {
    var box = $("lanes"), W = box.clientWidth;
    var sel = state.event === null ? null : EVENTS[state.event];
    box.classList.toggle("has-sel", !!sel);
    if (W) {
      var L = 120, R = 24, top = 12, lane = 40, H = top + lane * JURISDICTIONS.length + 28;
      var t0 = Date.parse("2025-08-01"), t1 = Date.parse("2027-02-01");
      var x = function (t) { return L + (t - t0) / (t1 - t0) * (W - L - R); };
      var s = '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="group" aria-label="Milestones by jurisdiction and date">';
      for (var m = 0; m <= 18; m += 3) {
        var d = new Date(Date.UTC(2025, 7 + m, 1)), gx = x(+d).toFixed(1);
        s += '<line x1="' + gx + '" x2="' + gx + '" y1="' + top + '" y2="' + (H - 24) + '" stroke="#E4DDD0"/>' +
          '<text x="' + gx + '" y="' + (H - 6) + '" text-anchor="' + (m === 18 ? "end" : m ? "middle" : "start") + '">' +
          d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) + "</text>";
      }
      JURISDICTIONS.forEach(function (j, i) {
        var y = top + lane * i + lane / 2;
        s += '<text class="lane-name" x="0" y="' + (y + 4) + '">' + j + '</text><line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#CFC5B4"/>';
        if (j === "UAE") s += '<rect x="' + (L + 8) + '" y="' + (y - 9) + '" width="222" height="18" fill="#FFFFFF"/><text x="' + (L + 14) + '" y="' + (y + 4) + '">In force; no dated milestone in sources</text>';
      });
      var ax = x(Date.parse("2026-12-21")).toFixed(1);
      s += '<line x1="' + ax + '" x2="' + ax + '" y1="' + top + '" y2="' + (H - 24) + '" stroke="#5A626A" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<text x="' + (ax - 6) + '" y="' + (top + 4) + '" text-anchor="end">As of 21 Dec 2026</text>';
      EVENTS.forEach(function (e) {
        var y = top + lane * JURISDICTIONS.indexOf(e.place) + lane / 2, cx = x(e.t).toFixed(1);
        s += '<g class="lane-dot' + (sel && sel.place === e.place ? " on" : "") + (sel === e ? " sel" : "") + '" data-event="' + e.i + '" tabindex="0" role="button" aria-pressed="' + (sel === e) +
          '" aria-label="' + esc(e.label + ", " + e.place + ": " + e.text) + '" data-tip="' + esc(e.label + ", " + e.place) + '" data-tip2="' + esc(e.text) + '">' +
          '<circle class="hit" cx="' + cx + '" cy="' + y + '" r="13"/><circle' + (e.month ? ' class="month"' : "") + ' cx="' + cx + '" cy="' + y + '" r="' + (e.month ? 5.5 : 7) + '"/></g>';
      });
      box.innerHTML = s + '</svg><p class="table-note">Hollow markers: the source gives the month only, plotted mid-month.</p>';
    }
    $("milestones").innerHTML = EVENTS.map(function (e) {
      return "<li" + (sel && sel.place === e.place ? ' class="on"' : "") + '><button type="button" data-event="' + e.i + '" aria-pressed="' + (sel === e) + '">' +
        '<span class="m-date">' + esc(e.label) + '</span><span class="m-place">' + esc(e.place) + '</span><span class="m-text">' + esc(e.text) + "</span></button></li>";
    }).join("");
    $("tl-state").innerHTML = sel
      ? "<span>" + esc(sel.place) + " is highlighted.</span>" +
        '<button type="button" class="text-button" data-act="filter">Show only ' + esc(sel.place) + " in the tracker</button>" +
        '<button type="button" class="text-button" data-act="clear">Clear highlight</button>'
      : "";
  }

  function selectEvent(i, container) {
    state.event = state.event === i ? null : i;
    renderTimeline();
    renderTracker();
    var el = container.querySelector('[data-event="' + i + '"]');
    if (el) el.focus({ preventScroll: true });
  }

  /* ----------------------------------------------------------------- charts */

  function renderChart() {
    var c = CHARTS.filter(function (x) { return x.id === state.chart; })[0];
    document.querySelectorAll("#chart-toggle button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.chart === c.id)); });
    $("chart-title").textContent = c.title;
    $("chart-sub").textContent = c.sub;
    var W = Math.max($("chart").clientWidth, 240), narrow = W < 460;
    var L = narrow ? 0 : 150, R = 64, rowH = narrow ? 62 : 52, top = 8, H = top + rowH * c.bars.length + 28;
    var plot = W - L - R, x = function (v) { return L + v / c.max * plot; };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="group" aria-label="' + esc(c.title + ". " + c.sub) + '">';
    for (var v = 0; v <= c.max; v += c.step) {
      s += '<line class="' + (v ? "grid" : "base") + '" x1="' + x(v) + '" x2="' + x(v) + '" y1="' + top + '" y2="' + (H - 24) + '"/>' +
        '<text x="' + x(v) + '" y="' + (H - 6) + '" text-anchor="' + (v || !narrow ? "middle" : "start") + '">' + c.fmt(v) + "</text>";
    }
    c.bars.forEach(function (b, i) {
      var y = top + rowH * i, by = y + (narrow ? 28 : (rowH - 24) / 2), x1 = x(b[1]);
      s += '<g class="bar' + (b[4] ? " focus" : "") + '" tabindex="0" role="img" aria-label="' + esc(b[0] + ": " + b[2] + ". " + b[3]) + '" data-tip="' + esc(b[0] + ": " + b[2]) + '" data-tip2="' + esc(b[3]) + '">' +
        '<rect class="hit" x="1" y="' + (y + 1) + '" width="' + (W - 2) + '" height="' + (rowH - 2) + '" rx="6"/>' +
        '<path class="fill" d="M' + L + " " + by + "H" + (x1 - 4) + "a4 4 0 0 1 4 4v16a4 4 0 0 1 -4 4H" + L + 'Z"/>' +
        '<text class="bar-label" x="' + (narrow ? 0 : L - 12) + '" y="' + (narrow ? y + 19 : by + 17) + '" text-anchor="' + (narrow ? "start" : "end") + '">' + esc(b[0]) + "</text>" +
        '<text class="bar-value" x="' + (x1 + 8) + '" y="' + (by + 17) + '">' + esc(b[2]) + "</text></g>";
    });
    $("chart").innerHTML = s + "</svg>";
    $("chart-notes").innerHTML = "<dl>" + c.facts.map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + ndMaybe(f[1]) + "</dd></div>"; }).join("") + "</dl>" +
      c.notes.map(function (n) { return "<p>" + esc(n) + "</p>"; }).join("") +
      "<p>" + esc(c.by) + ", via " + link("insider", "Stablecoin Insider") + ", 6 Oct 2026.</p>";
  }

  function renderStatic() {
    $("chart-toggle").innerHTML = CHARTS.map(function (c) { return '<button type="button" class="filter-pill" data-chart="' + c.id + '">' + esc(c.tab) + "</button>"; }).join("");
    $("measures").innerHTML = MEASURES.map(function (m) {
      return '<tr><th scope="row">' + esc(m[0]) + '</th><td class="num">' + esc(m[1]) + "</td><td>" + esc(m[2]) + '</td><td class="num">' + ndMaybe(m[3]) + "</td><td>" + esc(m[4]) + "</td><td>" + esc(m[5]) + ", via " + link("insider", "Stablecoin Insider") + "</td></tr>";
    }).join("");
    $("flows").innerHTML = FLOWS.map(function (f) {
      if (f.length === 1) return '<tr class="group-row"><th scope="colgroup" colspan="5">' + esc(f[0]) + "</th></tr>";
      var names = { insider: "Stablecoin Insider, 6 Oct 2026", maxbit: "MaxBit, 20 Dec 2026", migration: "The Migration, 20 Dec 2026" };
      return '<tr><th scope="row">' + esc(f[0]) + '</th><td class="num">' + esc(f[1]) + "</td><td>" + esc(f[2]) + "</td><td>" + ndMaybe(f[3]) + "</td><td>" + link(f[4], names[f[4]]) + "</td></tr>";
    }).join("");
    $("source-groups").innerHTML = SOURCE_GROUPS.map(function (g) {
      return "<section><h3>" + esc(g[0]) + "</h3><ul>" + g[1].map(function (id) { return sourceItem(id, true); }).join("") + "</ul></section>";
    }).join("");
  }

  /* ---------------------------------------------------------------- tooltip */

  var tip = $("tooltip");
  function showTip(el, px, py) {
    tip.innerHTML = "<strong>" + esc(el.dataset.tip) + "</strong>" + esc(el.dataset.tip2);
    tip.hidden = false;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(px + 14, window.innerWidth - w - 8)) + "px";
    tip.style.top = (py + 16 + h > window.innerHeight ? py - h - 12 : py + 16) + "px";
  }
  function hideTip() { tip.hidden = true; }
  function tipTarget(e) { return e.target.closest ? e.target.closest("[data-tip]") : null; }
  document.addEventListener("pointermove", function (e) { var el = tipTarget(e); if (el) showTip(el, e.clientX, e.clientY); else hideTip(); });
  document.addEventListener("focusin", function (e) {
    var el = tipTarget(e);
    if (el && el.matches(":focus-visible")) { var b = el.getBoundingClientRect(); showTip(el, b.left + Math.min(b.width / 2, 160), b.bottom - 12); } else hideTip();
  });
  document.addEventListener("focusout", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ----------------------------------------------------------------- events */

  document.querySelector(".filters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-value]");
    if (!b) return;
    var list = state[b.parentNode.dataset.gate], i = list.indexOf(b.dataset.value);
    if (i > -1) list.splice(i, 1); else list.push(b.dataset.value);
    applyFilters();
  });
  var searchTimer;
  $("q").addEventListener("input", function () {
    state.q = this.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 200);
  });
  function clearFilters() {
    clearTimeout(searchTimer);
    state.jurisdiction = []; state.status = []; state.pillar = []; state.q = ""; $("q").value = "";
  }
  $("reset").addEventListener("click", function () { clearFilters(); applyFilters(); $("q").focus(); });

  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest(".expander");
    if (!b) return;
    var id = b.dataset.id, open = !state.open[id];
    state.open[id] = open;
    b.setAttribute("aria-expanded", String(open));
    $("detail-" + id).hidden = !open;
    if (open) log("opened", [id]);
  });

  [$("lanes"), $("milestones")].forEach(function (box) {
    box.addEventListener("click", function (e) {
      var el = e.target.closest("[data-event]");
      if (el) selectEvent(+el.dataset.event, box);
    });
  });
  $("lanes").addEventListener("keydown", function (e) {
    var el = e.target.closest("[data-event]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectEvent(+el.dataset.event, $("lanes")); }
  });
  $("tl-state").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "filter") {
      var place = EVENTS[state.event].place;
      clearFilters();
      state.jurisdiction = [place];
      applyFilters();
      $("tracker").scrollIntoView();
      document.querySelector('[data-value="' + place + '"]').focus({ preventScroll: true });
    } else {
      state.event = null; renderTimeline(); renderTracker();
    }
  });

  $("chart-toggle").addEventListener("click", function (e) {
    var b = e.target.closest("[data-chart]");
    if (b) { state.chart = b.dataset.chart; renderChart(); }
  });
  $("log").addEventListener("toggle", renderLog);
  $("log-clear").addEventListener("click", function () {
    try { localStorage.removeItem(LOG_KEY); } catch (e) { /* storage blocked */ }
    renderLog();
  });

  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    renderTimeline(); renderChart();
  });

  renderPills();
  renderStatic();
  applyFilters();
  renderTimeline();
  renderChart();
})();
