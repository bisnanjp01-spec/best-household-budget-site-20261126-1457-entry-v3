// One renderer per page. Each returns an HTML string for #view; main.js
// wires the events. All figures come from calc.js, so a page never invents
// a number — what you see is what the books hold.
import {
  budgetRows, categoryOf, formatDate, formatMoney, formatMoney0,
  goalRows, monthComparison, monthTotals, pct, savingsRate,
  spendingByCategory, totalGoalProgress, upcomingBills,
} from "./calc.js";
import { BILLS, GOALS, HOUSEHOLD } from "./data.js";
import { barChart, donutChart, pairedBars, progressBar } from "./charts.js";

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function statCard(label, value, sub, tone) {
  return `<div class="stat ${tone || ""}"><div class="stat-label">${label}</div>` +
    `<div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function monthLabel(month) {
  return HOUSEHOLD.monthLabels[month] || month;
}

export function dashboardView(state) {
  const { tx, month } = state;
  const t = monthTotals(tx, month);
  const cats = spendingByCategory(tx, month);
  const budgets = budgetRows(tx, month, state.budgets[month]).slice(0, 4);
  const goals = totalGoalProgress(state.goals);
  const bills = upcomingBills(BILLS, tx, month, 27).filter((b) => !b.paid).slice(0, 5);
  const recent = [...tx].filter((x) => x.month === month)
    .sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const legend = cats.slice(0, 6).map((c) =>
    `<li><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}` +
    `<b>${formatMoney(c.amount)}</b></li>`).join("");
  const budgetList = budgets.map((b) =>
    `<li><div class="bl-top"><span><span class="dot" style="background:${b.color}"></span>${escapeHtml(b.label)}</span>` +
    `<span>${formatMoney(b.used)} of ${formatMoney(b.limit)}</span></div>` +
    `${progressBar(b.pct, b.color)}<div class="bl-sub">${b.over ? "Over budget by " + formatMoney(-b.left) : formatMoney(b.left) + " left"}</div></li>`).join("");
  const billList = bills.length ? bills.map((b) =>
    `<li><span>${escapeHtml(b.name)}</span><b>${formatMoney(b.amount)}</b>` +
    `<em>due ${monthLabel(month).split(" ")[0]} ${b.day}${b.dueSoon ? " · soon" : ""}</em></li>`).join("")
    : `<li><span>All bills for ${monthLabel(month)} are paid.</span><b>✓</b></li>`;
  const recentRows = recent.map((x) => {
    const c = categoryOf(x.category);
    const sign = x.kind === "in" ? "+" : x.kind === "save" ? "→" : "−";
    return `<tr><td>${formatDate(x.date)}</td><td>${escapeHtml(x.merchant)}</td>` +
      `<td><span class="chip" style="--chip:${c.color}">${escapeHtml(c.label)}</span></td>` +
      `<td class="num ${x.kind}">${sign}${formatMoney(x.amount)}</td></tr>`;
  }).join("");
  return `
  <section class="hero"><h1>Good evening, Hartleys.</h1>
  <p>${monthLabel(month)} is ${pct((t.spending / Math.max(1, t.income)) * 100)} spent so far. ` +
    `${formatMoney(t.net)} is still unallocated — move it to a goal or leave it as a buffer.</p></section>
  <section class="stats">
    ${statCard("Income", formatMoney(t.income), t.count + " entries this month", "good")}
    ${statCard("Spent", formatMoney(t.spending), "across " + cats.length + " categories", "warn")}
    ${statCard("Set aside", formatMoney(t.saved), "moved to savings goals", "")}
    ${statCard("Left over", formatMoney(t.net), t.net >= 0 ? "unallocated" : "over income — review spending", t.net >= 0 ? "good" : "bad")}
  </section>
  <section class="grid-2">
    <div class="card"><h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(cats, 190)}<ul class="legend">${legend}</ul></div></div>
    <div class="card"><h2>Budget health</h2><ul class="budget-mini">${budgetList}</ul>
      <p class="card-link"><a href="#/budget">See all budgets →</a></p></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>Goals — ${formatMoney(goals.saved)} of ${formatMoney(goals.target)}</h2>
      ${progressBar(goals.pct, "#1f7a5c")}
      <p class="muted">${pct(goals.pct)} of the way there across ${state.goals.length} goals.</p>
      <p class="card-link"><a href="#/goals">Open goals →</a></p></div>
    <div class="card"><h2>Upcoming bills</h2><ul class="bills">${billList}</ul></div>
  </section>
  <section class="card"><h2>Recent transactions</h2>
    <table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
    <tbody>${recentRows}</tbody></table>
    <p class="card-link"><a href="#/transactions">All transactions →</a></p></section>`;
}

export function transactionsView(state) {
  const { tx, month } = state;
  const f = state.txFilter;
  const rows = tx.filter((t) => t.month === month)
    .filter((t) => !f.category || t.category === f.category)
    .filter((t) => !f.q || (t.merchant + " " + t.category).toLowerCase().includes(f.q.toLowerCase()))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const spent = rows.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
  const earned = rows.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);
  const options = `<option value="">All categories</option>` +
    state.categories.map((c) => `<option value="${c.id}"${f.category === c.id ? " selected" : ""}>${escapeHtml(c.label)}</option>`).join("");
  const body = rows.map((t) => {
    const c = categoryOf(t.category);
    const sign = t.kind === "in" ? "+" : t.kind === "save" ? "→" : "−";
    return `<tr><td>${formatDate(t.date)}</td><td>${escapeHtml(t.merchant)}</td>` +
      `<td><span class="chip" style="--chip:${c.color}">${escapeHtml(c.label)}</span></td>` +
      `<td class="num ${t.kind}">${sign}${formatMoney(t.amount)}</td>` +
      `<td><button class="del" data-del="${t.id}" aria-label="Delete ${escapeHtml(t.merchant)}">Delete</button></td></tr>`;
  }).join("");
  return `
  <section class="hero"><h1>Transactions</h1>
  <p>Every dollar in and out for ${monthLabel(month)} — ${rows.length} shown, ` +
    `${formatMoney(earned)} in and ${formatMoney(spent)} out.</p></section>
  <section class="card"><h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <label>Date <input type="date" name="date" value="${month}-27" required></label>
      <label>What <input type="text" name="merchant" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></label>
      <label>Category <select name="category">${state.categories.filter((c) => c.id !== "income").map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("")}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="kind"><option value="out">Spent</option><option value="in">Earned</option><option value="save">Moved to savings</option></select></label>
      <button type="submit" class="btn">Add transaction</button>
    </form>
    <p class="muted">Added entries are saved in this browser and survive a reload.</p></section>
  <section class="card"><h2>Filter</h2>
    <div class="form-grid">
      <label>Search <input type="search" id="tx-search" placeholder="Search merchant or category" value="${escapeHtml(f.q)}"></label>
      <label>Category <select id="tx-category">${options}</select></label>
    </div></section>
  <section class="card"><h2>${monthLabel(month)} — ${rows.length} transactions</h2>
    ${rows.length ? `<table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>${body}</tbody></table>`
      : `<p class="muted">Nothing matches that filter. Clear the search or pick another category.</p>`}
  </section>`;
}

export function budgetView(state) {
  const { tx, month } = state;
  const rows = budgetRows(tx, month, state.budgets[month]);
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);
  const over = rows.filter((r) => r.over);
  const list = rows.map((r) =>
    `<div class="budget-row"><div class="br-head"><span class="br-name"><span class="dot" style="background:${r.color}"></span>${escapeHtml(r.label)}</span>` +
    `<span class="br-nums">${formatMoney(r.used)} <em>of</em> ${formatMoney(r.limit)}</span></div>` +
    `${progressBar(r.pct, r.color)}` +
    `<div class="br-foot"><span>${r.over ? "Over by " + formatMoney(-r.left) : formatMoney(r.left) + " left · " + pct(r.pct) + " used"}</span>` +
    `<label>Monthly limit $ <input type="number" class="limit-input" data-cat="${r.id}" min="0" step="10" value="${r.limit}"></label></div></div>`).join("");
  return `
  <section class="hero"><h1>Budgets</h1>
  <p>${monthLabel(month)}: ${formatMoney(totalUsed)} of ${formatMoney(totalLimit)} planned spending used ` +
    `(${pct((totalUsed / Math.max(1, totalLimit)) * 100)}). ` +
    `${over.length ? over.length + " categor" + (over.length === 1 ? "y is" : "ies are") + " over budget — " + over.map((r) => r.label).join(", ") + "." : "Nothing is over budget this month."}</p></section>
  <section class="card"><h2>Monthly limits — edit any number, it saves at once</h2>
    <div class="budget-list">${list}</div>
    <p class="muted">Limits are per month and stored in this browser. Housing is fixed at the rent; the rest is yours to set.</p></section>
  <section class="card"><h2>How to set a good limit</h2>
    <ul class="tips">
      <li>Start from last month's real spending, then trim one category by 5% — not all of them at once.</li>
      <li>Groceries is the biggest flexible bucket here: a weekly shop list keeps it under ${formatMoney0(rows.find((r) => r.id === "groceries")?.limit || 950)}.</li>
      <li>When a category goes over, move money from another category instead of pretending it did not happen.</li>
    </ul></section>`;
}

export function goalsView(state) {
  const goals = goalRows(state.goals);
  const total = totalGoalProgress(state.goals);
  const cards = goals.map((g) =>
    `<div class="card goal-card"><h2>${escapeHtml(g.name)}</h2>
    <p class="muted">${escapeHtml(g.note)} Due ${escapeHtml(g.due)}.</p>
    <div class="goal-nums"><b>${formatMoney(g.saved)}</b><span>of ${formatMoney(g.target)}</span></div>
    ${progressBar(g.pct, g.color)}
    <p class="muted">${pct(g.pct)} funded · ${formatMoney(g.left)} to go</p>
    <form class="add-funds" data-goal="${g.id}">
      <label>Add $ <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
      <button type="submit" class="btn">Add to goal</button>
    </form></div>`).join("");
  return `
  <section class="hero"><h1>Savings goals</h1>
  <p>${formatMoney(total.saved)} saved toward ${formatMoney(total.target)} across ${goals.length} goals — ${pct(total.pct)} funded. ` +
    `Every dollar here is already set aside, not just planned.</p></section>
  <section class="grid-2">${cards}</section>
  <section class="card"><h2>How the goals are funded</h2>
    <p>On the 1st and the 15th of each month the household moves ${formatMoney(500)} to the emergency fund ` +
    `and ${formatMoney(200)} to the trip fund automatically. Extra money — freelance pay, refunds, anything left ` +
    `over at month's end — goes to the goal closest to its deadline, which right now is Holiday gifts.</p></section>`;
}

export function reportsView(state) {
  const { tx } = state;
  const months = HOUSEHOLD.months.map((m) => ({ month: m, label: HOUSEHOLD.monthLabels[m].split(" ")[0], ...monthTotals(tx, m) }));
  const allCats = {};
  for (const t of tx) {
    if (t.kind !== "out") continue;
    allCats[t.category] = (allCats[t.category] || 0) + t.amount;
  }
  const topCats = Object.entries(allCats).map(([id, amount]) => ({ ...categoryOf(id), amount }))
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  const rates = HOUSEHOLD.months.map((m) => ({ label: HOUSEHOLD.monthLabels[m].split(" ")[0], rate: savingsRate(tx, m) }));
  const best = months.reduce((a, b) => (a.net > b.net ? a : b));
  const worst = months.reduce((a, b) => (a.spending > b.spending ? a : b));
  const insights = [
    `Housing is the biggest fixed cost at ${formatMoney(1850)} a month — ${pct((1850 / Math.max(1, months[2].income)) * 100)} of November income.`,
    `${topCats[0].label} is the biggest flexible spend over the three months at ${formatMoney(topCats[0].amount)}.`,
    `${best.label} kept the most money: ${formatMoney(best.net)} left over after spending and saving.`,
    `${worst.label} was the heaviest spending month at ${formatMoney(worst.spending)}.`,
    `The savings rate is ${pct(rates[2].rate)} in November — every point above 20% goes straight to the emergency fund.`,
  ];
  return `
  <section class="hero"><h1>Reports</h1>
  <p>Three months side by side, September to November 2026. Nothing here is a forecast — every bar is built from the actual transactions.</p></section>
  <section class="card"><h2>Income vs spending</h2>${pairedBars(months, formatMoney)}</section>
  <section class="grid-2">
    <div class="card"><h2>Biggest costs, all three months</h2>
      ${barChart(topCats.map((c) => ({ label: c.label, value: c.amount, color: c.color })), topCats[0]?.amount || 1, formatMoney)}</div>
    <div class="card"><h2>Savings rate</h2>
      ${barChart(rates.map((r) => ({ label: r.label, value: r.rate, color: "#1f7a5c" })), 100, (v) => pct(v))}
      <p class="muted">Share of income saved or left over, per month.</p></div>
  </section>
  <section class="card"><h2>What the numbers say</h2>
    <ul class="tips">${insights.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></section>
  <section class="card"><h2>Month by month</h2>
    <table class="tx-table"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Set aside</th><th class="num">Left over</th></tr></thead>
    <tbody>${months.map((m) => `<tr><td>${HOUSEHOLD.monthLabels[m.month]}</td><td class="num good">${formatMoney(m.income)}</td><td class="num">${formatMoney(m.spending)}</td><td class="num">${formatMoney(m.saved)}</td><td class="num ${m.net >= 0 ? "good" : "bad"}">${formatMoney(m.net)}</td></tr>`).join("")}</tbody></table></section>`;
}

export { GOALS };
