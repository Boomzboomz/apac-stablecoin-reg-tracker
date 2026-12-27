# APAC Stablecoin & Payments Regulatory Tracker

APAC Stablecoin & Payments Regulatory Tracker with built-in APAC Stablecoin Volume Tracker (MAS, HKMA, FSA, UAE, US).

A standalone static web page that sets out who may issue stablecoins, what must back them and when the rules take effect, across Singapore, Hong Kong, Japan, the UAE and the United States. It includes the milestone timeline (including the US GENIUS Act effective date of 18 Jan 2027 and its reserve and money market fund rules) and a built-in APAC Stablecoin Volume Tracker that shows APAC stablecoin volume under three published methodologies side by side, without merging them.

## Features

- Jurisdiction cards with status, issuer rules, reserve requirements and key dates.
- Hard filters (pass or fail, no scoring or weighting) and keyword search.
- Milestone timeline of enacted, in-force, consultation and proposed steps.
- APAC Stablecoin Volume Tracker comparing three published methodologies, with derived percentages shown as such.
- Sources and methodology footer with links to every cited source.

## Run locally

No build step or dependencies. From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser.

## Tests

Regression tests use only Node's built-in test runner (Node 18+), with no dependencies:

```bash
node --test
```

They load `suite-utils.js` and `app.js` unmodified into a sandbox with a fake DOM and clock. They cover the local-midnight status rollover, restoring shared status filters, how the tracker table wraps and scrolls, and clearing the matrix inspector.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure and content |
| `styles.css` | Layout, components and local font loading |
| `tokens.css` | Shared design tokens (colours, type, spacing) |
| `app.js` | Data, filters and rendering |
| `suite-utils.js` | Shared helpers: CSV, URL state, dates, print header |
| `tests/` | Node regression tests (`node --test`) |
| `fonts/` | Inter and Source Serif 4 (SIL Open Font License), served locally so the page works offline |

## Data and sources

All data is as of **21 Dec 2026** and comes from public sources listed in the "Sources and methodology" section at the bottom of the page. Each source is labelled Official (a regulator, standard-setter or industry body), Issuer (the company concerned) or secondary (trade press, industry guides and data aggregators).



## Privacy

The page makes no network requests after loading. It keeps a short activity log of filters and rows shown or opened in your browser's local storage only; the log is never sent anywhere and can be cleared from the page.

## Disclaimer

All data in this repository is public market and regulatory information. It is provided for information only and is not legal, regulatory, tax or investment advice. Rules and figures change; check the cited sources before relying on anything here.
