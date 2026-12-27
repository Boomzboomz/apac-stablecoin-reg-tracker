(function () {
  "use strict";

  /* ------------------------------------------------------------------ data
     Everything below is transcribed from the project's public source file.
     null means the cited sources do not state it. */

  var SU = window.SuiteUtils;
  var ND = "Not stated in cited sources";

  /* Status that depends on a dated effective date is derived at runtime from
     one shared "today" (TODAY, local midnight on the viewer's device). Every
     date calculation on the page reads TODAY, and applyToday() recomputes the
     dated statuses from it, so the tracker badge, Status filter, deadlines,
     matrix, CSV and print brief always agree. TODAY is refreshed at local
     midnight and whenever the page becomes visible on a new day. */
  var GENIUS_EFFECTIVE = "2027-01-18";
  var ST_APPROACHING = "Approaching Effective Date", ST_REACHED = "Effective Date Reached";
  // Every status the page can ever show, whatever today's date. Shared links
  // are validated against this list, not against today's statuses.
  var ALL_STATUSES = ["In Force", "Consultation", ST_APPROACHING, ST_REACHED];
  var TODAY = null, TODAY_KEY = "";
  function readToday() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function effectiveReached(iso) { var n = SU.daysUntil(iso, TODAY); return n !== null && n <= 0; }
  function statusFromEffective(iso) { return effectiveReached(iso) ? ST_REACHED : ST_APPROACHING; }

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
  var PILLARS = ["Licensing", "Reserves & MMF", "Redemption & Yield", "Distribution & Tax"];
  var BADGE = { "In Force": "badge-live", "Consultation": "badge-consult" };
  BADGE[ST_APPROACHING] = "badge-upcoming";
  BADGE[ST_REACHED] = "badge-live";
  var TRAVEL_RULE_NOTE = "Travel Rule and sanctions screening: " + ND + ".";

  var REGIMES = [
    {
      id: "sg-mas", jurisdiction: "Singapore", authority: "MAS", name: "MAS-regulated stablecoins (MAS-SCS)",
      status: "Consultation", keyDate: "1 Sep 2026", keyDateNote: "consultation published",
      issue: "Licensed issuers only, for SGD or G10-pegged coins issued in Singapore",
      reserves: "Segregated reserve assets", redemption: "Redemption at par",
      summary: "Consultation Paper P015-2026 proposes amendments to the Payment Services Act 2019 to put the single-currency stablecoin (SCS) framework into law. Only licensed issuers could label a token a “MAS-regulated stablecoin”. Stablecoins outside the framework stay regulated as Digital Payment Tokens.",
      entities: ["No issuer licensed under the proposed framework is named in the cited sources.", "Major Payment Institution licence holders (a separate, existing licence): Circle, Paxos Digital Singapore Pte. Ltd. and StraitsX."],
      reserveDetail: "The proposal covers reserve asset segregation, prudential capital and disclosure. Eligible reserve assets and any money market fund treatment: not stated in cited sources.",
      redemptionDetail: "Redemption at par. Treatment of yield: not stated in cited sources.",
      distribution: null, aml: null,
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
      aml: "The HKMA supervises licensees under an AML guideline. The cited sources name the guideline but do not summarise its requirements.",
      pillars: ["Licensing", "Distribution & Tax"],
      sources: ["hkRulebook", "lawasia", "anchorpoint"]
    },
    {
      id: "jp-fsa", jurisdiction: "Japan", authority: "FSA", name: "Payment Services Act: Electronic Payment Instruments",
      status: "In Force", keyDate: null, keyDateNote: "Amended PSA in force; 18 Dec 2026 tax proposal",
      issue: "Banks, trust companies and registered fund transfer service providers",
      reserves: null, redemption: null,
      summary: "The amended Payment Services Act gives issuers three routes: banks, trust companies (through a specified trust beneficial interest, Art. 2(9)) and fund transfer service providers. The regime is live and expanding. In August 2026 the FSA set up a dedicated division for crypto-assets and stablecoins.",
      entities: ["JPYC: registered as a Fund Transfer Service Provider on 18 Aug 2025, issuing since 27 Oct 2025.", "A Japanese trust bank issued the first trust-type yen stablecoin in June 2026. Its name is not stated in cited sources.", "Two exchanges are registered to distribute USDC, the second since August 2026."],
      reserveDetail: null, redemptionDetail: null,
      distribution: "USDC is distributed through registered exchanges. On 18 Dec 2026 the ruling parties proposed easing tax reporting rules for trust-type stablecoins so they can circulate openly on-chain. This is a proposal, not law. The date the amended Act came into force is not stated in cited sources, so no key date is shown.",
      aml: null,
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
      distribution: "Foreign-currency payment tokens can be used for UAE payments through issuer registration with the CBUAE.", aml: null,
      pillars: ["Licensing", "Distribution & Tax"], sources: ["amlzone", "regalert"]
    },
    {
      id: "ae-vara", jurisdiction: "UAE", authority: "VARA (Dubai)", name: "Fiat-Referenced Virtual Assets rules",
      status: "In Force", keyDate: null,
      issue: "Covers non-AED fiat-referenced tokens in Dubai, excluding the DIFC",
      reserves: null, redemption: null,
      summary: "VARA’s rules cover tokens referenced to fiat currencies other than the dirham in Dubai, excluding the DIFC. AED-pegged issuance is reserved to the CBUAE. DIFC / DFSA: not covered in cited sources, so this page does not say which rules apply in the DIFC.",
      entities: null, reserveDetail: null, redemptionDetail: null, distribution: null, aml: null,
      pillars: ["Licensing"], sources: ["amlzone", "regalert"]
    },
    {
      id: "ae-adgm", jurisdiction: "UAE", authority: "ADGM (FSRA)", name: "Fiat-Referenced Tokens framework",
      status: "In Force", keyDate: null,
      issue: "Covers non-AED fiat-referenced tokens issued or used in ADGM",
      reserves: null, redemption: null,
      summary: "The FSRA’s framework covers fiat-referenced tokens issued or used in Abu Dhabi Global Market, other than those pegged to the dirham. AED-pegged issuance is reserved to the CBUAE.",
      entities: null, reserveDetail: null, redemptionDetail: null,
      distribution: "The framework reaches tokens used in ADGM, not only those issued there.", aml: null,
      pillars: ["Licensing", "Distribution & Tax"], sources: ["amlzone", "regalert"]
    },
    {
      id: "us-genius", jurisdiction: "United States", authority: "OCC, FDIC, Federal Reserve, NCUA", name: "GENIUS Act (Public Law 119-27)",
      // status and keyDateNote are set by applyToday() from [before, on/after] the effective date.
      effective: GENIUS_EFFECTIVE, status: "", keyDate: "18 Jan 2027", keyDateNote: "",
      keyDateNotes: ["takes effect (date reported by secondary sources)", "took effect (date reported by secondary sources); verify current status"],
      issue: "Holders of a federal or qualified state licence",
      reserves: "1:1 in cash, short-dated Treasuries, overnight repo or qualifying Treasury MMFs",
      redemption: "Redemption at par; limits on paying yield or interest",
      summary: "Enacted on 18 July 2025. Under Section 20 the Act takes effect on the earlier of 18 months after enactment or 120 days after the primary federal regulators issue final rules. None of the four had issued a final rule by 2 Oct 2026. An effective date of 18 January 2027 is reported by secondary sources (RegWatch, Global Investor Daily); it is consistent with the 18-month arithmetic but is not confirmed here from a primary source.",
      entities: null,
      reserveDetail: "From 18 January 2027, 1:1 backing in high-quality liquid assets: cash, short-dated US Treasuries, and overnight repo or qualifying Treasury money market funds. Monthly reserve attestations are required.",
      redemptionDetail: "Redemption at par, with restrictions on paying yield or interest on payment stablecoins.",
      distribution: null, aml: null,
      pillars: ["Licensing", "Reserves & MMF", "Redemption & Yield"],
      sources: ["regwatch", "gid", "fdic", "fti"]
    }
  ];

  // Status filter options: today's statuses in a fixed order (set by applyToday()).
  var STATUSES = [];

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
    ["2027-01-18", "18 Jan 2027", "United States", "GENIUS Act takes effect, including its reserve and MMF requirements (date reported by secondary sources)"]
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
  // Escapes & < > " ' via the shared suite helper.
  function esc(s) { return SU.escapeHtml(s); }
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

  var state = { jurisdiction: [], status: [], pillar: [], q: "", open: {}, event: null, chart: "enduser",
    role: "all", cl: "all", since: "", pins: [], cell: "" };

  // Only stated facts are searchable, so "Not stated in cited sources" never creates a match.
  var SEARCH_FIELDS = [
    ["regime name", function (r) { return r.name + " " + r.authority + " " + r.jurisdiction; }],
    ["status", function (r) { return r.status + " " + (r.keyDate || "") + " " + (r.keyDateNote || ""); }],
    ["who can issue", function (r) { return r.issue; }],
    ["summary", function (r) { return r.summary; }],
    ["entities", function (r) { return (r.entities || []).join(" "); }],
    ["reserves", function (r) { return (r.reserves || "") + " " + (r.reserveDetail || ""); }],
    ["redemption and yield", function (r) { return (r.redemption || "") + " " + (r.redemptionDetail || ""); }],
    ["distribution and tax", function (r) { return r.distribution || ""; }],
    ["AML, Travel Rule and sanctions", function (r) { return r.aml || ""; }]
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
      block("AML / Travel Rule / Sanctions", para(r.aml) + "<p>" + esc("Travel Rule and sanctions screening: ") + nd(null) + ".</p>") +
      "</div></div>";
  }

  function renderPills() {
    var has = {
      jurisdiction: function (r, v) { return r.jurisdiction === v; },
      status: function (r, v) { return r.status === v; },
      pillar: function (r, v) { return r.pillars.indexOf(v) > -1; }
    };
    // A selected status that no regime has today (e.g. from an older shared
    // link) keeps its pill, showing (0), so it stays visible and removable.
    var statusPills = ALL_STATUSES.filter(function (st) { return STATUSES.indexOf(st) > -1 || state.status.indexOf(st) > -1; });
    [["jurisdiction", JURISDICTIONS], ["status", statusPills], ["pillar", PILLARS]].forEach(function (g) {
      document.querySelector('[data-gate="' + g[0] + '"]').innerHTML = g[1].map(function (v) {
        var n = REGIMES.filter(function (r) { return has[g[0]](r, v); }).length;
        return '<button type="button" class="filter-pill" aria-pressed="false" data-value="' + esc(v) + '">' + esc(v) +
          ' <span class="pill-count" aria-label="' + esc(plural(n, "regime")) + '">(' + n + ")</span></button>";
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
        '<th role="rowheader" scope="row" class="regime-cell"><button type="button" class="expander print-keep" data-id="' + r.id + '" aria-expanded="' + open + '" aria-controls="detail-' + r.id + '">' +
        '<svg class="chevron" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "<span><strong>" + esc(r.jurisdiction) + "</strong>" + esc(r.name) + "<small>" + esc(r.authority) + "</small></span></button>" +
        '<div class="row-prov">' + provenanceHtml(r.sources, LAST_VERIFIED) + "</div>" +
        (filtering ? '<p class="why">Matches: ' + esc(x.e.pass.join("; ")) + ".</p>" : "") + "</th>" +
        '<td role="cell" data-label="Status"><span class="badge ' + BADGE[r.status] + '">' + esc(r.status) + "</span></td>" +
        '<td role="cell" data-label="Who can issue"><span>' + esc(r.issue) + "</span></td>" +
        '<td role="cell" data-label="Reserves &amp; MMF"><span>' + nd(r.reserves) + "</span></td>" +
        '<td role="cell" data-label="Redemption &amp; yield"><span>' + nd(r.redemption) + "</span></td>" +
        '<td role="cell" data-label="Key date" class="num"><span>' + (r.keyDate ? "<strong>" + esc(r.keyDate) + "</strong><br>" + esc(r.keyDateNote) : nd(null) + (r.keyDateNote ? "<br><small>(" + esc(r.keyDateNote) + ")</small>" : "")) + "</span></td></tr>" +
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
    $("reg-table-wrap").hidden = !shown.length;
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
    clearTimeout(searchTimer); searchTimer = null; // state.q is applied now
    checkToday();
    var res = renderTracker();
    renderMatrix();
    renderChangelog();
    syncUrl();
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
      // Axis runs from Aug 2025 to the month after the later of the last event
      // and today (shared TODAY), so it never stops short of "today".
      var now = TODAY, todayT = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var lastT = Math.max(todayT, Math.max.apply(null, EVENTS.map(function (e) { return e.t; })));
      var lastD = new Date(lastT), t0 = Date.UTC(2025, 7, 1);
      var t1 = Date.UTC(lastD.getUTCFullYear(), lastD.getUTCMonth() + 1, 1);
      if (t1 - lastT < 10 * 864e5) t1 = Date.UTC(lastD.getUTCFullYear(), lastD.getUTCMonth() + 2, 1);
      var t1D = new Date(t1), months = (t1D.getUTCFullYear() - 2025) * 12 + t1D.getUTCMonth() - 7;
      var stepM = Math.max(3, Math.ceil(months / 6 / 3) * 3);
      var x = function (t) { return L + (t - t0) / (t1 - t0) * (W - L - R); };
      var s = '<svg viewBox="0 0 ' + W + " " + H + '" height="' + H + '" role="group" aria-label="Milestones by jurisdiction and date">';
      for (var m = 0; m <= months; m += stepM) {
        var d = new Date(Date.UTC(2025, 7 + m, 1)), gx = x(+d).toFixed(1);
        s += '<line x1="' + gx + '" x2="' + gx + '" y1="' + top + '" y2="' + (H - 24) + '" stroke="#E4DDD0"/>' +
          '<text x="' + gx + '" y="' + (H - 6) + '" text-anchor="' + (m + stepM > months && gx > W - R - 40 ? "end" : m ? "middle" : "start") + '">' +
          d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) + "</text>";
      }
      JURISDICTIONS.forEach(function (j, i) {
        var y = top + lane * i + lane / 2;
        s += '<text class="lane-name" x="0" y="' + (y + 4) + '">' + j + '</text><line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#CFC5B4"/>';
        if (j === "UAE") s += '<rect x="' + (L + 8) + '" y="' + (y - 9) + '" width="222" height="18" fill="#FFFFFF"/><text x="' + (L + 14) + '" y="' + (y + 4) + '">In force; no dated milestone in sources</text>';
      });
      var ax = x(todayT).toFixed(1);
      s += '<line x1="' + ax + '" x2="' + ax + '" y1="' + top + '" y2="' + (H - 24) + '" stroke="#5A626A" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<text x="' + (ax - 6) + '" y="' + (top + 4) + '" text-anchor="end">As of ' + esc(SU.formatToday(TODAY)) + "</text>";
      EVENTS.forEach(function (e) {
        var y = top + lane * JURISDICTIONS.indexOf(e.place) + lane / 2, cx = x(e.t).toFixed(1);
        s += '<g class="lane-dot' + (sel && sel.place === e.place ? " on" : "") + (sel === e ? " sel" : "") + '" data-event="' + e.i + '" tabindex="0" role="button" aria-pressed="' + (sel === e) +
          '" aria-label="' + esc(e.label + ", " + e.place + ": " + e.text) + '" data-tip="' + esc(e.label + ", " + e.place) + '" data-tip2="' + esc(e.text) + '">' +
          '<circle class="hit" cx="' + cx + '" cy="' + y + '" r="13"/><circle' + (e.month ? ' class="month"' : "") + ' cx="' + cx + '" cy="' + y + '" r="' + (e.month ? 5.5 : 7) + '"/></g>';
      });
      box.innerHTML = s + '</svg><p class="table-note">Hollow markers: the source gives the month only, plotted mid-month.</p>';
    }
    $("milestones").innerHTML = EVENTS.map(function (e) {
      return "<li" + (sel && sel.place === e.place ? ' class="on"' : "") + '><button type="button" class="print-keep" data-event="' + e.i + '" aria-pressed="' + (sel === e) + '">' +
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

  /* ===================================================== provenance helpers
     Every regime was last verified against the public source file on the
     date below. Freshness is judged at runtime against today's date. */

  var LAST_VERIFIED = "2026-12-21";
  var TIER_RANK = { official: 3, issuer: 2, secondary: 1 };
  var TIER_LABEL = { official: "Official", issuer: "Issuer", secondary: "Secondary" };

  function bestTier(keys) {
    return keys.reduce(function (best, k) {
      var t = SOURCES[k][2];
      return TIER_RANK[t] > TIER_RANK[best] ? t : best;
    }, "secondary");
  }
  function tierPill(tier, title) {
    return '<span class="badge-tier-' + tier + '" title="' + esc(title || "Highest tier among the sources cited for this regime") + '">' + TIER_LABEL[tier] + "</span>";
  }
  function provenanceHtml(keys, iso) {
    return '<span class="prov">' + tierPill(bestTier(keys)) +
      '<span class="verified-iso">Last verified <time datetime="' + iso + '">' + iso + "</time></span>" +
      SU.formatFreshnessBadge(iso, 30, TODAY) + "</span>";
  }
  function freshnessText(iso) { return SU.isStale(iso, 30, TODAY) ? "Verify freshness (" + SU.daysSince(iso, TODAY) + " days old)" : "Within 30 days"; }

  /* ==================================================== matrix: the data
     Five regimes x five institutional use cases. Each cell's status, line
     and detail restate only what research-sources.md records. s values:
       live       : sources show the activity live with licensed or registered
                    tokens and state no licence the user needs for it. This is
                    an operational observation, not a legal conclusion that the
                    activity is permitted.
       restricted : sources state a licence, registration, reservation or
                    restriction for the activity
       nd         : the cited sources are silent */

  var USE_CASES = [
    { id: "hold", label: "Hold / Treasury" },
    { id: "pay", label: "Pay / Settle" },
    { id: "distribute", label: "Distribute / Offer" },
    { id: "issue", label: "Issue" },
    { id: "yield", label: "Earn Yield / Tokenised MMF" }
  ];
  var CELL_STATUS = {
    live: ["Live with licensed tokens (no user licence stated in sources)", "badge-live"],
    restricted: ["Restricted / Licensed", "badge-adverse"],
    nd: [ND, "badge-neutral"]
  };

  var ROLES = [
    { id: "all", label: "All Roles", cols: [], why: "No columns are highlighted. Pick a role to see which use cases usually matter most to it." },
    { id: "treasurer", label: "Corporate Treasurer", cols: ["hold", "pay", "yield"], why: "A treasurer decides where idle cash sits, how suppliers get paid and whether a tokenised money market fund can earn a return on it. Issuing and distributing coins is usually someone else’s job." },
    { id: "fi", label: "FI Product Lead", cols: ["distribute", "issue", "yield"], why: "A bank or asset-manager product lead builds things to sell: whether the firm can issue its own coin, offer coins to clients, or package yield through a tokenised fund." },
    { id: "psp", label: "PSP / Operator", cols: ["pay", "distribute"], why: "A payment firm or platform moves money and puts coins in front of users, so settlement and distribution rules decide what it can switch on." },
    { id: "compliance", label: "Compliance / Legal", cols: ["issue", "distribute", "pay"], why: "Issuing, offering and settling are where the firm itself may need a licence or registration, so they need sign-off before anything launches." }
  ];
  function roleById(id) { return ROLES.filter(function (r) { return r.id === id; })[0] || ROLES[0]; }

  function cell(s, line, detail, src) { return { s: s, line: line, detail: detail, src: src }; }

  var MATRIX = [
    {
      id: "sg", name: "MAS (Singapore)", jurisdiction: "Singapore", trackerIds: ["sg-mas"], status: "Consultation",
      lastVerified: LAST_VERIFIED, sources: ["mas", "sgRulebook", "rsm", "ftsg"],
      licensing: "Proposed under Consultation Paper P015-2026: only licensed MAS-regulated stablecoin issuers may label tokens “MAS-regulated stablecoins”. Covers SGD or G10-pegged single-currency stablecoins issued in Singapore. Stablecoins outside the framework remain regulated as Digital Payment Tokens.",
      reserves: "Proposed: reserve asset segregation, with prudential capital and disclosure rules. Eligible reserve asset list: " + ND + ".",
      redemption: "Proposed: redemption at par. Yield treatment: " + ND + ".",
      distribution: ND, aml: null,
      dates: [["Consultation Paper P015-2026 published", "2026-09-01"]],
      datesNote: "Effective date of the amendments: " + ND + ".",
      cells: {
        hold: cell("nd", "The cited sources state no rules for holding stablecoins as a treasury asset.", "", ["mas", "rsm"]),
        pay: cell("nd", "Payment and settlement rules for users are not stated.", "Stablecoins outside the proposed framework remain regulated as Digital Payment Tokens under the Payment Services Act 2019. The cited sources say nothing more about using them to pay or settle.", ["mas"]),
        distribute: cell("nd", "Rules for offering stablecoins to clients are not stated.", "The only related point in the cited sources is the proposed labelling rule: only licensed issuers could call a token a “MAS-regulated stablecoin”.", ["mas", "sgRulebook"]),
        issue: cell("restricted", "Proposed: only licensed issuers may label a token “MAS-regulated stablecoin”.", "Consultation Paper P015-2026, published 1 Sep 2026, proposes amending the Payment Services Act 2019 to put the single-currency stablecoin framework into law. It covers SGD or G10-pegged coins issued in Singapore, with reserve segregation, redemption at par, prudential capital and disclosure rules. This is a consultation, not yet law.", ["mas", "rsm"]),
        yield: cell("restricted", "Tokenised MMF offered as a MAS-regulated fund; stablecoin yield rules not stated.", "Franklin Templeton and DBS Bank (announced 10 Nov 2025) launched Singapore’s first MAS-regulated tokenised retail money market fund, the Franklin Onchain U.S. Dollar Short-Term Money Market Fund. The cited sources do not say whether a stablecoin itself may pay yield.", ["ftsg"])
      }
    },
    {
      id: "hk", name: "HKMA (Hong Kong)", jurisdiction: "Hong Kong", trackerIds: ["hk-hkma"], status: "In Force",
      lastVerified: LAST_VERIFIED, sources: ["hkRulebook", "lawasia", "anchorpoint", "ledger"],
      licensing: "Stablecoins Ordinance: mandatory HKMA licence to issue a fiat-referenced stablecoin in Hong Kong, or an HKD-referenced one anywhere. Licensees are listed on the section 21 register. The HKMA says the total number of licences will remain “very limited”. First two licences granted 10 Apr 2026 to Anchorpoint Financial Limited and HSBC.",
      reserves: ND,
      redemption: ND,
      distribution: "Anchorpoint began institutional Beta Access to HKDAP on 12 Aug 2026; HSBC RedCoin launched for retail users on PayMe on 23 Oct 2026. Tax treatment: " + ND + ".",
      aml: "The HKMA supervises licensees under an AML guideline; the cited sources do not summarise its requirements.",
      dates: [["Ordinance in force", "2025-08-01"], ["First two issuer licences", "2026-04-10"]],
      datesNote: "",
      cells: {
        hold: cell("nd", "The cited sources state no rules for holding stablecoins as a treasury asset.", "", ["hkRulebook"]),
        pay: cell("live", "HKDAP fund settlement (Sep 2026) and HSBC RedCoin on PayMe (23 Oct 2026).", "HKDAP, issued by HKMA licensee Anchorpoint, settled Hong Kong’s first digital fund investment with ChinaAMC, OSL HK and Standard Chartered in September 2026 (announced 18 Sep 2026). HSBC RedCoin opened to retail users on PayMe on 23 Oct 2026. The cited sources state no separate licence for the payer, and say nothing on other limits for users. This records what is live; it is not a legal conclusion that any user may pay or settle with these coins.", ["anchorpoint", "hkRulebook"]),
        distribute: cell("nd", "Rules for third-party distributors are not stated.", "Licensed issuers are distributing their own coins: HKDAP to institutions in Beta Access from 12 Aug 2026, and HSBC RedCoin to retail users from 23 Oct 2026. The cited sources do not set out rules for anyone else offering them.", ["hkRulebook"]),
        issue: cell("restricted", "HKMA licence required to issue in Hong Kong, or HKD-referenced coins anywhere.", "The Stablecoins Ordinance has been in force since 1 Aug 2025. The first two licences went to Anchorpoint Financial Limited and The Hongkong and Shanghai Banking Corporation Limited on 10 Apr 2026, and the HKMA has said the total will remain “very limited”.", ["hkRulebook", "lawasia"]),
        yield: cell("restricted", "Tokenised MMF available as an SFC-authorised fund; stablecoin yield rules not stated.", "The ChinaAMC HKD Digital Money Market Fund (SFC-authorised, launched 28 Feb 2025, Standard Chartered as tokenisation agent and custodian) opened to 24/7 regulated retail trading on PantherTrade on 26 Oct 2026. The cited sources do not say whether a stablecoin itself may pay yield.", ["ledger", "catalyx"])
      }
    },
    {
      id: "jp", name: "Japan FSA", jurisdiction: "Japan", trackerIds: ["jp-fsa"], status: "In Force",
      lastVerified: LAST_VERIFIED, sources: ["jpRoutes", "theblock", "achivx"],
      licensing: "Amended Payment Services Act (Electronic Payment Instruments) with three issuer routes: banks, trust companies (specified trust beneficial interest, Art. 2(9)) and fund transfer service providers. JPYC was registered as a Fund Transfer Service Provider on 18 Aug 2025.",
      reserves: ND,
      redemption: ND,
      distribution: "USDC is distributed through registered exchanges; a second exchange was registered in Aug 2026. On 18 Dec 2026 the ruling parties proposed easing tax reporting rules for trust-type stablecoins to enable open on-chain circulation (a proposal, not law).", aml: null,
      dates: [["JPYC registered", "2025-08-18"], ["JPYC begins issuing", "2025-10-27"], ["Tax reporting proposal", "2026-12-18"]],
      datesNote: "Effective date of the amended Act: " + ND + ".",
      cells: {
        hold: cell("nd", "The cited sources state no rules for holding stablecoins as a treasury asset.", "Related context: on 18 Dec 2026 the ruling parties proposed easing tax reporting for trust-type stablecoins so they can circulate openly on-chain. This is a proposal, not law.", ["theblock"]),
        pay: cell("nd", "Payment and settlement rules for users are not stated.", "The regime treats these tokens as Electronic Payment Instruments, but the cited sources do not set out rules for users who pay or settle with them. The 18 Dec 2026 tax reporting proposal for trust-type coins is a proposal, not law.", ["jpRoutes", "theblock"]),
        distribute: cell("restricted", "Distributed through registered exchanges; a second was registered for USDC in Aug 2026.", "In August 2026 a second exchange was registered to distribute USDC, and the FSA set up a dedicated division for crypto-assets and stablecoins.", ["jpRoutes", "achivx"]),
        issue: cell("restricted", "Three routes only: banks, trust companies and registered fund transfer service providers.", "JPYC registered as a Fund Transfer Service Provider on 18 Aug 2025 and began issuing on 27 Oct 2025. A Japanese trust bank issued the first trust-type yen stablecoin in June 2026; its name is " + ND.toLowerCase() + ".", ["jpRoutes"]),
        yield: cell("nd", "The cited sources state no yield or tokenised MMF rules.", "", ["jpRoutes"])
      }
    },
    {
      id: "ae", name: "UAE (CBUAE / VARA / ADGM)", jurisdiction: "UAE", trackerIds: ["ae-cbuae", "ae-vara", "ae-adgm"], status: "In Force",
      lastVerified: LAST_VERIFIED, sources: ["amlzone", "regalert"],
      licensing: "Three regimes. CBUAE: sole authority for AED-pegged payment tokens (UAE licensees only) and registers foreign-currency payment token issuers for UAE payments. VARA: fiat-referenced virtual assets other than AED in Dubai, excluding the DIFC. ADGM (FSRA): non-AED fiat-referenced tokens issued or used in ADGM. DIFC / DFSA: not covered in cited sources.",
      reserves: ND,
      redemption: ND,
      distribution: "Foreign-currency payment tokens can be used for UAE payments once the issuer registers with the CBUAE. The ADGM framework reaches tokens used in ADGM, not only those issued there. Tax treatment: " + ND + ".", aml: null,
      dates: [],
      datesNote: "All three regimes are in force. Their effective dates: " + ND + ".",
      cells: {
        hold: cell("nd", "The cited sources state no rules for holding stablecoins as a treasury asset.", "", ["amlzone"]),
        pay: cell("restricted", "Foreign-currency token issuers must register with the CBUAE for UAE payments.", "Under the CBUAE Payment Token Services Regulation, issuers of foreign-currency payment tokens register with the CBUAE before their tokens are used for payments in the UAE.", ["amlzone", "regalert"]),
        distribute: cell("nd", "Rules for offering stablecoins to clients are not stated.", "The cited sources say which regime covers which token (VARA in Dubai outside the DIFC; FSRA for tokens issued or used in ADGM) but do not set out distribution rules.", ["amlzone", "regalert"]),
        issue: cell("restricted", "AED-pegged issuance reserved to CBUAE licensees; non-AED under VARA or FSRA.", "The UAE splits jurisdiction strictly: AED-pegged payment tokens may be issued only by UAE licensees under the CBUAE, while tokens referenced to other fiat currencies fall under VARA (Dubai, excluding DIFC) or the FSRA (ADGM). DIFC / DFSA: not covered in cited sources.", ["amlzone", "regalert"]),
        yield: cell("nd", "The cited sources state no yield or tokenised MMF rules.", "", ["amlzone"])
      }
    },
    {
      id: "us", name: "US (GENIUS Act)", jurisdiction: "United States", trackerIds: ["us-genius"], status: "",
      effective: GENIUS_EFFECTIVE, // status and datesNote are set by applyToday()
      lastVerified: LAST_VERIFIED, sources: ["regwatch", "gid", "fdic", "fti"],
      licensing: "Federal or qualified state licence required to issue payment stablecoins in the US from 18 Jan 2027. Primary federal regulators: OCC, FDIC, Federal Reserve and NCUA.",
      reserves: "1:1 backing in high-quality liquid assets: cash, short-dated US Treasuries, overnight repo and qualifying Treasury money market fund rules. Monthly reserve attestations.",
      redemption: "Redemption at par; restrictions on paying yield or interest on payment stablecoins.",
      distribution: ND, aml: null,
      dates: [["Enacted (Public Law 119-27)", "2025-07-18"], ["No final rule from any of the four regulators by", "2026-10-02"], ["Takes effect", "2027-01-18"]],
      datesNote: "",
      datesNotes: ["Section 20: effective on the earlier of 18 months after enactment or 120 days after final rules; 18 Jan 2027 reported by secondary sources.",
        "Section 20: effective on the earlier of 18 months after enactment or 120 days after final rules; 18 Jan 2027 reported by secondary sources; date reached, verify current status with the regulators."],
      cells: {
        hold: cell("nd", "The cited sources state no rules for holding stablecoins as a treasury asset.", "", ["regwatch"]),
        pay: cell("nd", "Payment and settlement rules for users are not stated.", "The cited sources describe issuer licensing, reserves, redemption and yield. They do not set out rules for businesses that pay or settle with payment stablecoins.", ["regwatch", "fti"]),
        distribute: cell("nd", "Rules for offering stablecoins to clients are not stated.", "", ["regwatch"]),
        issue: cell("restricted", "Federal or qualified state licence required to issue from 18 Jan 2027.", "Enacted 18 Jul 2025. Under Section 20 the Act takes effect on the earlier of 18 months after enactment or 120 days after final rules. No final rule had been issued by 2 Oct 2026; an 18 Jan 2027 effective date is reported by secondary sources.", ["regwatch", "gid", "fdic"]),
        yield: cell("restricted", "Yield and interest restricted on payment stablecoins; qualifying Treasury MMF rules apply to reserves.", "From 18 Jan 2027 payment stablecoins need 1:1 backing in cash, short-dated US Treasuries, overnight repo and qualifying Treasury money market funds, with monthly attestations, redemption at par and restrictions on paying yield or interest.", ["regwatch", "fti", "fdic"])
      }
    }
  ];
  function matrixById(id) { return MATRIX.filter(function (m) { return m.id === id; })[0]; }

  /* Single source of truth for dated statuses: sets TODAY, then derives the
     status (and its date note) of every dated tracker regime and matrix row,
     plus today's Status filter options, from it. Returns true when the local
     date changed since the last call. */
  function applyToday() {
    var t = readToday(), key = isoOf(t), changed = key !== TODAY_KEY;
    TODAY = t; TODAY_KEY = key;
    REGIMES.concat(MATRIX).forEach(function (r) {
      if (!r.effective) return;
      var i = effectiveReached(r.effective) ? 1 : 0;
      r.status = i ? ST_REACHED : ST_APPROACHING;
      if (r.keyDateNotes) r.keyDateNote = r.keyDateNotes[i];
      if (r.datesNotes) r.datesNote = r.datesNotes[i];
    });
    STATUSES = ALL_STATUSES.filter(function (st) { return REGIMES.some(function (r) { return r.status === st; }); });
    return changed;
  }

  // Set by applyToday() for tracker and matrix alike, so the two never disagree.
  function regimeStatusLabel(m) { return m.status; }
  function amlText(m) { return (m.aml ? m.aml + " " : "") + TRAVEL_RULE_NOTE; }
  function datesText(m) {
    var parts = m.dates.map(function (d) {
      var n = SU.daysUntil(d[1], TODAY);
      return d[0] + ": " + SU.formatDate(d[1]) + (n !== null && n >= 0 ? " (" + SU.formatCountdown(d[1], TODAY) + ")" : "");
    });
    if (m.datesNote) parts.push(m.datesNote);
    return parts.length ? parts.join("; ") : ND;
  }

  /* ===================================================== changelog data
     date: YYYY-MM-DD, or YYYY-MM when the source gives the month only.
     type: rule (law, licence, consultation), market (live launches),
     source (a cited guide was refreshed), deadline (scheduled date). */

  var CHANGELOG = [
    { date: "2025-07-18", regime: "us", type: "rule", text: "GENIUS Act enacted as Public Law 119-27.", src: "regwatch" },
    { date: "2025-08-01", regime: "hk", type: "rule", text: "Stablecoins Ordinance comes into force.", src: "hkRulebook" },
    { date: "2025-08-18", regime: "jp", type: "rule", text: "JPYC registered as a Fund Transfer Service Provider.", src: "jpRoutes" },
    { date: "2025-10-27", regime: "jp", type: "market", text: "JPYC begins issuing its yen stablecoin.", src: "jpRoutes" },
    { date: "2026-04-10", regime: "hk", type: "rule", text: "HKMA grants the first two issuer licences, to Anchorpoint Financial Limited and HSBC.", src: "hkRulebook" },
    { date: "2026-06", regime: "jp", type: "market", text: "First trust-type yen stablecoin issued by a Japanese trust bank.", src: "jpRoutes" },
    { date: "2026-08", regime: "jp", type: "rule", text: "Second exchange registered to distribute USDC; FSA sets up a dedicated crypto-asset and stablecoin division.", src: "jpRoutes" },
    { date: "2026-08-12", regime: "hk", type: "market", text: "Anchorpoint begins institutional Beta Access rollout of HKDAP.", src: "hkRulebook" },
    { date: "2026-09-01", regime: "sg", type: "rule", text: "MAS publishes Consultation Paper P015-2026 on Payment Services Act amendments for the MAS-SCS framework.", src: "mas" },
    { date: "2026-09-18", regime: "hk", type: "market", text: "Announced: ChinaAMC completes Hong Kong’s first digital fund investment settled in HKDAP (with OSL HK and Standard Chartered).", src: "anchorpoint" },
    { date: "2026-09-23", regime: "jp", type: "source", text: "Cited guide to Japan’s three stablecoin issuer routes published.", src: "jpRoutes" },
    { date: "2026-10-02", regime: "us", type: "rule", text: "No final GENIUS Act rule from the OCC, FDIC, Federal Reserve or NCUA; an 18 Jan 2027 effective date is reported by secondary sources.", src: "regwatch" },
    { date: "2026-10-23", regime: "hk", type: "market", text: "HSBC RedCoin launches for retail users on PayMe.", src: "hkRulebook" },
    { date: "2026-10-26", regime: "hk", type: "market", text: "ChinaAMC HKD Digital Money Market Fund opens to 24/7 regulated retail trading on PantherTrade.", src: "ledger" },
    { date: "2026-11", regime: "jp", type: "source", text: "Cited overview of Japan’s Payment Services Act register published.", src: "achivx" },
    { date: "2026-11-26", regime: "ae", type: "source", text: "Cited UAE stablecoin licensing guide updated. It records the CBUAE, VARA and ADGM regimes as in force, with AED-pegged issuance reserved to the CBUAE.", src: "amlzone" },
    { date: "2026-12-15", regime: "hk", type: "source", text: "Cited Stablecoin Rulebook page on Hong Kong’s first licences updated.", src: "hkRulebook" },
    { date: "2026-12-18", regime: "jp", type: "rule", text: "Ruling parties propose easing tax reporting rules for trust-type stablecoins to enable open on-chain circulation (proposal, not law).", src: "theblock" },
    { date: "2027-01-18", regime: "us", type: "deadline", text: "GENIUS Act takes effect (date reported by secondary sources): federal or qualified state licence needed to issue payment stablecoins in the US.", src: "gid" }
  ];
  var TYPE_LABEL = { rule: "Rule / licence", market: "Market / licensee", source: "Source update", deadline: "Deadline" };
  var CL_WINDOWS = ["all", "30", "90", "sep2026", "custom"];

  function entryRange(e) {
    // [first day, last day] as ISO strings; exact dates have both equal.
    if (/^\d{4}-\d{2}$/.test(e.date)) {
      var y = +e.date.slice(0, 4), m = +e.date.slice(5, 7);
      var last = new Date(y, m, 0).getDate();
      return [e.date + "-01", e.date + "-" + (last < 10 ? "0" : "") + last];
    }
    return [e.date, e.date];
  }
  function entryLabel(e) {
    return /^\d{4}-\d{2}$/.test(e.date) ? SU.formatDate(e.date + "-01").replace(/^1 /, "") + " (month only)" : SU.formatDate(e.date);
  }
  function isoOf(d) { return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); }
  function windowStart() {
    var now = TODAY;
    if (state.cl === "30" || state.cl === "90") return isoOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - Number(state.cl)));
    if (state.cl === "sep2026") return "2026-09-01";
    if (state.cl === "custom" && SU.parseIsoDate(state.since)) return state.since;
    return null;
  }
  function windowLabel() {
    var start = windowStart();
    if (state.cl === "30") return "in the last 30 days (since " + SU.formatDate(start) + ")";
    if (state.cl === "90") return "in the last 90 days (since " + SU.formatDate(start) + ")";
    if (state.cl === "sep2026") return "since 1 Sep 2026";
    if (state.cl === "custom") return start ? "since " + SU.formatDate(start) : "(pick a date)";
    return "across the full record";
  }

  /* ======================================================= matrix: filters
     A matrix row passes when at least one of its tracker regimes passes
     every hard filter set above. No scores, no ordering changes. */

  function passingTrackerIds() {
    return REGIMES.filter(function (r) { return !evaluate(r).fail.length; }).map(function (r) { return r.id; });
  }
  function matrixShown() {
    var ok = passingTrackerIds();
    return MATRIX.filter(function (m) { return m.trackerIds.some(function (id) { return ok.indexOf(id) > -1; }); });
  }

  function sourceLinks(keys) {
    return keys.map(function (k) {
      return '<a href="' + esc(SOURCES[k][3]) + '" target="_blank" rel="noopener noreferrer" class="cite">' + esc(SOURCES[k][0].split(":")[0]) + "</a>";
    }).join(", ");
  }

  function renderRoleLens() {
    var role = roleById(state.role);
    $("role-lens").innerHTML = ROLES.map(function (r) {
      return '<button type="button" class="filter-pill" data-role="' + r.id + '" aria-pressed="' + (r.id === role.id) + '">' + esc(r.label) + "</button>";
    }).join("");
    var cols = role.cols.map(function (c) { return USE_CASES.filter(function (u) { return u.id === c; })[0].label; });
    $("lens-why").innerHTML = role.cols.length
      ? "<strong>" + esc(role.label) + "</strong> highlights " + esc(listOr(cols, "and")) + ". " + esc(role.why)
      : esc(role.why);
  }

  // Drops the inspected cell when its regime is not in the filtered matrix, so
  // the inspector, shared link and print brief never show a hidden regime.
  function pruneCell(shown) {
    var id = state.cell.split(":")[0];
    if (state.cell && !(shown || matrixShown()).some(function (m) { return m.id === id; })) state.cell = "";
  }

  function renderMatrix() {
    var role = roleById(state.role), shown = matrixShown();
    pruneCell(shown);
    $("mx-head").innerHTML = '<th scope="col" class="mx-regime-h">Regime</th>' + USE_CASES.map(function (u) {
      var on = role.cols.indexOf(u.id) > -1;
      return '<th scope="col" class="' + (on ? "mx-lens" : "") + '">' + esc(u.label) + (on ? ' <span class="lens-tag">' + esc(role.label) + "</span>" : "") + "</th>";
    }).join("");
    $("mx-caption").textContent = "Showing " + shown.length + " of " + MATRIX.length + " regimes" +
      (role.cols.length ? ". Highlighted for " + role.label + "." : ".") + " Status per cell is based only on the cited public sources.";
    var full = state.pins.length >= 3;
    $("mx-rows").innerHTML = shown.map(function (m) {
      var pinned = state.pins.indexOf(m.id) > -1;
      return "<tr>" +
        '<th scope="row" class="mx-regime"><div class="mx-name">' + esc(m.name) + "</div>" +
        '<div class="mx-status"><span class="badge ' + (BADGE[regimeStatusLabel(m)] || "badge-neutral") + '">' + esc(regimeStatusLabel(m)) + "</span>" +
        (m.effective && SU.daysUntil(m.effective, TODAY) >= 0 ? ' <span class="countdown">' + esc(SU.formatCountdown(m.effective, TODAY)) + "</span>" : "") + "</div>" +
        provenanceHtml(m.sources, m.lastVerified) +
        '<button type="button" class="pin-btn no-print" data-pin="' + m.id + '" aria-pressed="' + pinned + '"' +
        (!pinned && full ? ' disabled title="Unpin a regime first: up to 3 can be compared"' : "") + ">" +
        (pinned ? "Pinned ✓" : "Pin to compare") + "</button></th>" +
        USE_CASES.map(function (u) {
          var c = m.cells[u.id], st = CELL_STATUS[c.s], key = m.id + ":" + u.id;
          var on = role.cols.indexOf(u.id) > -1;
          return '<td class="mx-cell' + (on ? " mx-lens" : "") + (state.cell === key ? " is-selected" : "") + '">' +
            '<button type="button" class="cell-btn print-keep" data-cell="' + key + '" aria-pressed="' + (state.cell === key) + '" aria-label="' + esc(m.name + ", " + u.label + ": " + st[0] + ". Inspect details") + '">' +
            '<span class="badge ' + st[1] + '">' + esc(st[0]) + '</span><span class="cell-line">' + esc(c.line) + "</span></button>" +
            '<span class="cell-src">Source: ' + sourceLinks(c.src) + "</span></td>";
        }).join("") + "</tr>";
    }).join("");
    $("mx-empty").hidden = !!shown.length;
    document.querySelector(".matrix-table").hidden = !shown.length;
    $("mx-inspect").hidden = !shown.length;
    renderInspector();
  }

  function renderInspector() {
    var box = $("mx-inspect");
    if (!state.cell) { box.innerHTML = '<p class="hint">Select any cell to inspect the full rationale and every cited source.</p>'; return; }
    var parts = state.cell.split(":"), m = matrixById(parts[0]);
    var u = USE_CASES.filter(function (x) { return x.id === parts[1]; })[0];
    if (!m || !u) { state.cell = ""; return renderInspector(); }
    var c = m.cells[u.id], st = CELL_STATUS[c.s];
    box.innerHTML = '<div class="inspect-head"><h3>' + esc(m.name) + " · " + esc(u.label) + "</h3>" +
      '<button type="button" class="text-button" data-act="close-cell">Close</button></div>' +
      '<p><span class="badge ' + st[1] + '">' + esc(st[0]) + "</span> " + esc(c.line) + "</p>" +
      (c.detail ? "<p>" + esc(c.detail) + "</p>" : "") +
      '<h4>Cited sources</h4><ul class="source-list">' + c.src.map(function (k) {
        var s = SOURCES[k];
        return "<li>" + tierPill(s[2], "Tier of this source") + " " + link(k) + (s[1] ? ' <span class="kind">' + esc(s[1]) + "</span>" : "") + "</li>";
      }).join("") + "</ul>" +
      '<p class="hint">' + provenanceHtml(c.src, m.lastVerified) + "</p>";
  }

  /* ================================================= pins and comparison */

  var COMPARE_ROWS = [
    ["Regime status", function (m) { return regimeStatusLabel(m); }],
    ["Issuer licensing", function (m) { return m.licensing; }],
    ["Reserve assets", function (m) { return m.reserves; }],
    ["Redemption & yield rules", function (m) { return m.redemption; }],
    ["Distribution / tax notes", function (m) { return m.distribution; }],
    ["AML / Travel Rule / Sanctions", amlText],
    ["Key effective dates", datesText],
    ["Source tier / last verified", function (m) { return TIER_LABEL[bestTier(m.sources)] + " · " + m.lastVerified + (SU.isStale(m.lastVerified, 30, TODAY) ? " · Verify freshness" : ""); }]
  ];

  function renderCompareBar() {
    var n = state.pins.length;
    $("compare-bar").hidden = !n;
    document.body.classList.toggle("has-compare-bar", !!n);
    $("compare-chips").innerHTML = state.pins.map(function (id) {
      var m = matrixById(id);
      return '<li><span>' + esc(m.name) + '</span><button type="button" class="chip-x" data-unpin="' + id + '" aria-label="Unpin ' + esc(m.name) + '">×</button></li>';
    }).join("");
    $("compare-hint").textContent = n < 2 ? "Pin at least 2 regimes to compare." : n >= 3 ? "Maximum of 3 pinned." : "";
    $("compare-open").textContent = "Compare pinned (" + n + ")";
    $("compare-open").disabled = n < 2;
  }

  function renderCompare() {
    var ms = state.pins.map(matrixById).filter(Boolean);
    var diffCount = 0;
    var body = COMPARE_ROWS.map(function (row) {
      var vals = ms.map(row[1]);
      var differs = vals.some(function (v) { return v !== vals[0]; });
      if (differs) diffCount++;
      return '<tr class="' + (differs ? "is-diff" : "is-same") + '"><th scope="row">' + esc(row[0]) +
        '<span class="diff-tag">' + (differs ? "Differs" : "Same") + "</span></th>" +
        vals.map(function (v) { return "<td>" + (v === ND ? nd(null) : esc(v).split(esc(ND)).join('<span class="undisclosed">' + ND + "</span>")) + "</td>"; }).join("") + "</tr>";
    }).join("");
    var ucSig = ms.map(function (m) { return USE_CASES.map(function (u) { return m.cells[u.id].s; }).join(); });
    var ucDiff = ucSig.some(function (v) { return v !== ucSig[0]; });
    body += '<tr class="' + (ucDiff ? "is-diff" : "is-same") + '"><th scope="row">Use-case statuses<span class="diff-tag">' + (ucDiff ? "Differs" : "Same") + "</span></th>" + ms.map(function (m) {
      return '<td><ul class="mini-status">' + USE_CASES.map(function (u) {
        var st = CELL_STATUS[m.cells[u.id].s];
        return "<li>" + esc(u.label) + ': <span class="badge ' + st[1] + '">' + esc(st[0]) + "</span></li>";
      }).join("") + "</ul></td>";
    }).join("") + "</tr>";
    $("compare-table").innerHTML = '<thead><tr><th scope="col">Dimension</th>' + ms.map(function (m) {
      return '<th scope="col">' + esc(m.name) + "<br>" + provenanceHtml(m.sources, m.lastVerified) + "</th>";
    }).join("") + "</tr></thead><tbody>" + body + "</tbody>";
    $("drawer-sub").textContent = diffCount + " of " + COMPARE_ROWS.length + " dimensions differ across " + listOr(ms.map(function (m) { return m.name; }), "and") +
      ". Highlighted rows differ; “Same” rows match word for word (often because every source is silent).";
  }

  var lastFocus = null;
  function openDrawer() {
    if (state.pins.length < 2) return;
    checkToday();
    renderCompare();
    lastFocus = document.activeElement;
    $("compare-drawer").hidden = false;
    $("drawer-backdrop").hidden = false;
    $("compare-drawer").classList.add("print-active");
    document.body.classList.add("drawer-open");
    $("drawer-close").focus();
    log("compared", state.pins.slice());
  }
  function closeDrawer() {
    $("compare-drawer").hidden = true;
    $("drawer-backdrop").hidden = true;
    $("compare-drawer").classList.remove("print-active");
    document.body.classList.remove("drawer-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function togglePin(id) {
    var i = state.pins.indexOf(id);
    if (i > -1) state.pins.splice(i, 1);
    else if (state.pins.length < 3) state.pins.push(id);
    else { SU.showToast("Up to 3 regimes can be pinned. Unpin one first.", "warn"); return; }
    log(i > -1 ? "unpinned" : "pinned", id);
    renderMatrix(); renderCompareBar(); syncUrl();
    if (!$("compare-drawer").hidden) { if (state.pins.length < 2) closeDrawer(); else renderCompare(); }
  }

  /* ============================================ changelog and deadlines */

  function renderDeadlines() {
    var upcoming = CHANGELOG.filter(function (e) { return e.type === "deadline"; });
    $("deadlines").innerHTML = upcoming.map(function (e) {
      var n = SU.daysUntil(e.date, TODAY), m = matrixById(e.regime);
      return '<div class="kpi-card deadline' + (n < 0 ? " is-past" : "") + '"><div class="kpi-label">' + esc(m.name) + "</div>" +
        '<div class="kpi-value">' + esc(SU.formatCountdown(e.date, TODAY)) + "</div>" +
        '<div class="kpi-sub"><strong>' + esc(SU.formatDate(e.date)) + "</strong>: " + esc(e.text) +
        (n < 0 ? " This date has passed; verify the current position with the regulator." : "") +
        " Source: " + link(e.src) + "</div></div>";
    }).join("");
    var next = upcoming.filter(function (e) { return SU.daysUntil(e.date, TODAY) >= 0; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    if (next) {
      $("kpi-deadline").textContent = SU.formatDate(next.date);
      var cd = SU.formatCountdown(next.date, TODAY);
      $("kpi-deadline-sub").textContent = matrixById(next.regime).name + " takes effect " + (cd === "Today" || cd === "Tomorrow" ? cd.toLowerCase() : cd.charAt(0).toLowerCase() + cd.slice(1)) + " (counted from today).";
    } else {
      $("kpi-deadline").textContent = ND;
      $("kpi-deadline-sub").textContent = "No upcoming dated deadline in the cited sources. Verify current positions with each regulator.";
    }
  }

  function changelogShown() {
    var start = windowStart(), shownIds = matrixShown().map(function (m) { return m.id; });
    return CHANGELOG.filter(function (e) {
      if (shownIds.indexOf(e.regime) === -1) return false;
      return !start || entryRange(e)[1] >= start;
    }).sort(function (a, b) { return entryRange(a)[0] < entryRange(b)[0] ? 1 : -1; });
  }

  function renderChangelog() {
    document.querySelectorAll("#cl-window [data-cl]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cl === state.cl)); });
    $("cl-custom-wrap").hidden = state.cl !== "custom";
    if (state.cl === "custom" && $("cl-since").value !== state.since) $("cl-since").value = state.since || "";
    var list = changelogShown(), regimesOn = matrixShown().length;
    $("cl-summary").textContent = "Showing " + plural(list.length, "entry").replace("entrys", "entries") + " dated " + windowLabel() +
      (regimesOn < MATRIX.length ? ", for the " + plural(regimesOn, "regime") + " that pass the filters above." : ", across all 5 regimes.");
    $("cl-list").innerHTML = list.length ? list.map(function (e) {
      var exact = !/^\d{4}-\d{2}$/.test(e.date), n = exact ? SU.daysUntil(e.date, TODAY) : null;
      return '<li class="cl-entry cl-' + e.type + '"><div class="cl-date"><time datetime="' + e.date + '">' + esc(entryLabel(e)) + "</time>" +
        (exact ? '<span class="countdown' + (n >= 0 ? " is-upcoming" : "") + '">' + esc(SU.formatCountdown(e.date, TODAY)) + "</span>" : "") + "</div>" +
        '<div class="cl-body"><div class="cl-meta"><span class="cl-regime">' + esc(matrixById(e.regime).name) + '</span><span class="badge ' +
        ({ rule: "badge-consult", market: "badge-live", source: "badge-neutral", deadline: "badge-upcoming" })[e.type] + '">' + TYPE_LABEL[e.type] + "</span>" +
        tierPill(SOURCES[e.src][2], "Tier of this source") + "</div>" +
        "<p>" + esc(e.text) + "</p>" + '<span class="cell-src">Source: ' + link(e.src) + "</span></div></li>";
    }).join("") : '<li class="empty-state">No entries in this window. Widen the window or clear a filter above.</li>';
  }

  /* ======================================== URL state, export and print */

  var URL_SCHEMA = { j: "array", st: "array", p: "array", q: "string", role: "string", cl: "string", since: "string", pin: "array", cell: "string" };

  function urlState() {
    return {
      j: state.jurisdiction, st: state.status, p: state.pillar, q: state.q.trim(),
      role: state.role === "all" ? "" : state.role,
      cl: state.cl === "all" ? "" : state.cl,
      since: state.cl === "custom" ? state.since : "",
      pin: state.pins, cell: state.cell
    };
  }
  // settle() first so the URL never carries a stale day's cell or a keyword
  // whose filtering is still pending.
  function syncUrl() { settle(); SU.syncUrlState(urlState()); }

  function restoreFromUrl() {
    var u = SU.decodeUrlState({ schema: URL_SCHEMA, strict: true });
    function pick(list, allowed) { return (list || []).filter(function (v, i, a) { return allowed.indexOf(v) > -1 && a.indexOf(v) === i; }); }
    state.jurisdiction = pick(u.j, JURISDICTIONS);
    // Validate against every supported status, not just today's: a link made
    // before a dated status changed keeps its filter (and may match nothing)
    // instead of silently widening to every regime.
    state.status = pick(u.st, ALL_STATUSES);
    state.pillar = pick(u.p, PILLARS);
    state.q = typeof u.q === "string" ? u.q.slice(0, 120) : "";
    $("q").value = state.q;
    state.role = ROLES.some(function (r) { return r.id === u.role; }) ? u.role : "all";
    state.cl = CL_WINDOWS.indexOf(u.cl) > -1 ? u.cl : "all";
    state.since = SU.parseIsoDate(u.since) ? u.since : "";
    state.pins = pick(u.pin, MATRIX.map(function (m) { return m.id; })).slice(0, 3);
    var c = typeof u.cell === "string" ? u.cell.split(":") : [];
    state.cell = c.length === 2 && matrixById(c[0]) && USE_CASES.some(function (x) { return x.id === c[1]; }) ? u.cell : "";
    pruneCell();
  }

  function filterSummary() {
    var role = roleById(state.role);
    return {
      "Jurisdiction": state.jurisdiction, "Status": state.status, "Pillar": state.pillar,
      "Keyword": state.q.trim(), "Role lens": role.label,
      "Changelog": windowLabel().replace(/^in the /, "").replace(/^across the /, ""),
      "Pinned": state.pins.map(function (id) { return matrixById(id).name; })
    };
  }

  function exportCsv() {
    settle();
    var rows = matrixShown().map(function (m) {
      var row = {
        regime: m.name, jurisdiction: m.jurisdiction, status: regimeStatusLabel(m),
        lens: roleById(state.role).cols.map(function (c) { return USE_CASES.filter(function (u) { return u.id === c; })[0].label; }).join("; ") || "All Roles (none highlighted)",
        licensing: m.licensing, reserves: m.reserves, redemption: m.redemption, distribution: m.distribution, aml: amlText(m),
        dates: datesText(m), tier: TIER_LABEL[bestTier(m.sources)], verified: m.lastVerified, freshness: freshnessText(m.lastVerified),
        urls: m.sources.map(function (k) { return SOURCES[k][3]; }).join(" | ")
      };
      USE_CASES.forEach(function (u) { var c = m.cells[u.id]; row["uc_" + u.id] = CELL_STATUS[c.s][0] + ": " + c.line; });
      return row;
    });
    if (!rows.length) { SU.showToast("Nothing to export: no regime passes the current filters.", "warn"); return; }
    var headers = [{ key: "regime", label: "Regime" }, { key: "jurisdiction", label: "Jurisdiction" }, { key: "status", label: "Status" }]
      .concat(USE_CASES.map(function (u) { return { key: "uc_" + u.id, label: "Use case: " + u.label }; }))
      .concat([
        { key: "lens", label: "Role lens highlighted use cases" },
        { key: "licensing", label: "Issuer licensing" }, { key: "reserves", label: "Reserve assets" },
        { key: "redemption", label: "Redemption & yield" }, { key: "distribution", label: "Distribution / tax notes" },
        { key: "aml", label: "AML / Travel Rule / Sanctions" },
        { key: "dates", label: "Key dates" }, { key: "tier", label: "Source tier" },
        { key: "verified", label: "Last verified" }, { key: "freshness", label: "Freshness" }, { key: "urls", label: "Source URLs" }
      ]);
    SU.downloadCsv("stablecoin-regime-matrix-" + TODAY_KEY + ".csv", headers, rows);
    SU.showToast("Exported " + plural(rows.length, "regime") + " to CSV", "success");
    log("exported", rows.map(function (r) { return r.regime; }).join("; "));
  }

  /* Brings every view up to date before anything is printed, exported or
     shared: applies a keyword still waiting on its debounce, then re-checks
     the shared TODAY (re-rendering and pruning the inspected cell if either
     changed the result). */
  function settle() { flushSearch(); checkToday(); }

  // Header/footer for the print brief, built from the current filters and
  // shared TODAY. print: false refreshes them without opening the dialog.
  function preparePrint(print) {
    SU.preparePrintHeader({
      print: print,
      today: TODAY,
      kicker: "External Engine · Board brief",
      title: "APAC & US Stablecoin Regulatory Brief",
      subtitle: "Regime × use-case applicability, regulatory changelog and live deadlines across MAS, HKMA, Japan FSA, UAE and the US GENIUS Act.",
      filters: filterSummary(),
      scope: "Statuses restate only what the cited public sources say; “Not stated in cited sources” means those sources are silent, not that no rule exists; “Live with licensed tokens (no user licence stated in sources)” records live activity, not a legal conclusion that it is permitted. DIFC / DFSA and AML / Travel Rule / sanctions rules are not covered in the cited sources beyond the notes shown. Sources last verified " + SU.formatDate(LAST_VERIFIED) + ". Countdowns are computed on the print date. Not legal, regulatory or investment advice.",
      source: "Sources: public regulator, issuer and secondary publications listed under Sources and methodology"
    });
  }

  function printBrief() {
    settle();
    preparePrint(true);
    log("printed", state.pins.slice());
  }
  // Native print (Ctrl/Cmd+P or browser menu): rebuild the header and footer
  // too, so they never keep an earlier day's date or filters.
  function onBeforePrint() {
    settle();
    preparePrint(false);
  }

  /* ----------------------------------------------------------------- events */

  document.querySelector(".filters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-value]");
    if (!b) return;
    var list = state[b.parentNode.dataset.gate], i = list.indexOf(b.dataset.value);
    if (i > -1) list.splice(i, 1); else list.push(b.dataset.value);
    applyFilters();
  });
  var searchTimer = null;
  $("q").addEventListener("input", function () {
    state.q = this.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { searchTimer = null; applyFilters(); }, 200);
  });
  // Applies a keyword still waiting on its debounce right away, so the views,
  // inspected cell and URL all match state.q before it is read.
  function flushSearch() {
    if (!searchTimer) return;
    clearTimeout(searchTimer);
    searchTimer = null;
    state.q = $("q").value;
    applyFilters();
  }
  function clearFilters() {
    clearTimeout(searchTimer);
    searchTimer = null;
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

  /* ------------------------------------------- matrix, compare, changelog */

  $("role-lens").addEventListener("click", function (e) {
    var b = e.target.closest("[data-role]");
    if (!b || b.dataset.role === state.role) return;
    state.role = b.dataset.role;
    renderRoleLens(); renderMatrix(); syncUrl();
    log("role lens", roleById(state.role).label);
  });
  $("mx-rows").addEventListener("click", function (e) {
    var pin = e.target.closest("[data-pin]");
    if (pin) { togglePin(pin.dataset.pin); var again = document.querySelector('[data-pin="' + pin.dataset.pin + '"]'); if (again) again.focus(); return; }
    var b = e.target.closest("[data-cell]");
    if (!b) return;
    state.cell = state.cell === b.dataset.cell ? "" : b.dataset.cell;
    renderMatrix(); syncUrl();
    var back = document.querySelector('[data-cell="' + b.dataset.cell + '"]');
    if (back) back.focus({ preventScroll: true });
    if (state.cell) log("inspected cell", state.cell);
  });
  $("mx-inspect").addEventListener("click", function (e) {
    if (!e.target.closest('[data-act="close-cell"]')) return;
    var key = state.cell;
    state.cell = ""; renderMatrix(); syncUrl();
    var back = document.querySelector('[data-cell="' + key + '"]');
    if (back) back.focus();
  });
  $("compare-chips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-unpin]");
    if (b) togglePin(b.dataset.unpin);
  });
  $("compare-clear").addEventListener("click", function () {
    state.pins = []; renderMatrix(); renderCompareBar(); syncUrl(); closeDrawer();
  });
  $("compare-open").addEventListener("click", openDrawer);
  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if ($("compare-drawer").hidden) return;
    if (e.key === "Escape") { closeDrawer(); return; }
    if (e.key !== "Tab") return;
    var f = $("compare-drawer").querySelectorAll("button, a[href], [tabindex='0']");
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  $("cl-window").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cl]");
    if (!b) return;
    checkToday();
    state.cl = b.dataset.cl;
    renderChangelog(); syncUrl();
    if (state.cl === "custom") $("cl-since").focus();
  });
  $("cl-since").addEventListener("change", function () {
    // Read and validate the entered date before checkToday(): a day rollover
    // re-renders the changelog, which writes state.since back into this input.
    var v = this.value;
    state.since = SU.parseIsoDate(v) ? v : "";
    checkToday();
    renderChangelog(); syncUrl();
  });

  $("btn-csv").addEventListener("click", exportCsv);
  $("btn-print").addEventListener("click", printBrief);
  $("btn-share").addEventListener("click", function () {
    settle();
    SU.copyShareLink(urlState(), this);
    log("shared link", "");
  });

  /* ------------------------------------------------------- day rollover
     When the local date changes (midnight with the page open, or returning
     to a tab after a day or more), applyToday() rederives every dated status
     and every view that shows one is re-rendered together. */

  function renderAsOf() {
    $("as-of").textContent = "Sources verified " + SU.formatDate(LAST_VERIFIED) + " · As of " + SU.formatToday(TODAY);
  }
  function refreshForToday() {
    renderAsOf();
    renderPills();
    renderDeadlines();
    renderTracker();
    renderMatrix();
    renderChangelog();
    renderTimeline();
    if (!$("compare-drawer").hidden) renderCompare();
    syncUrl();
  }
  function checkToday() { if (applyToday()) refreshForToday(); }

  var dayTimer;
  function scheduleMidnight() {
    clearTimeout(dayTimer);
    var n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
    // 1s after local midnight; checkToday() is a no-op if the timer fires early.
    dayTimer = setTimeout(function () { checkToday(); scheduleMidnight(); }, Math.max(1000, next - n + 1000));
  }
  function onReturn() {
    if (document.visibilityState === "hidden") return;
    checkToday();
    scheduleMidnight(); // timers may have been throttled while hidden
  }
  document.addEventListener("visibilitychange", onReturn);
  window.addEventListener("focus", onReturn);
  window.addEventListener("pageshow", onReturn);
  window.addEventListener("beforeprint", onBeforePrint);

  applyToday();
  renderAsOf();
  restoreFromUrl();
  renderPills();
  renderStatic();
  renderRoleLens();
  renderCompareBar();
  renderDeadlines();
  applyFilters();
  renderTimeline();
  renderChart();
  scheduleMidnight();
})();
