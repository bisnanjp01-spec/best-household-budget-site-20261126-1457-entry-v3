# Copper Kettle Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bisnanjp01-spec/best-household-budget-site-20261126-1457-entry-v3/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bisnanjp01-spec/best-household-budget-site-20261126-1457-entry-v3/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for one fictional family — the Hartleys of Maple Court.
Dashboard, transactions, budgets, savings goals and reports for September to
November 2026, all computed live from one set of books. No build step, no
network requests, no framework: plain HTML, CSS and ES modules under `app/`,
served as static files.

## What it does

- **Dashboard** — income, spending, savings and what's left over for the
  month; a spending-by-category donut; budget health; savings-goal progress;
  upcoming bills; recent transactions.
- **Transactions** — every entry for the month, with search and category
  filters, an add-transaction form and delete. Added entries persist in the
  browser (localStorage).
- **Budget** — a monthly limit per category with spent/left and a progress
  bar; edit any limit and it saves at once.
- **Goals** — four savings goals with progress and an add-funds form that
  also records the move in the books.
- **Reports** — income vs spending across three months, biggest costs,
  savings rate per month, and what the numbers say.
- **Month switcher** — September, October and November 2026, in the header,
  updating every page.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in a desktop browser or on a phone.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with `buildDossier`
from `vendor/makefun-frontend.ts`. It never deletes the output directory
itself and resolves every path from its own location, so it runs from any
working directory:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best household budget site"
bounty ($50 in USDC, top 10 share it).
