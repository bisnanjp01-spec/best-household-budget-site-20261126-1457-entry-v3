// Pure money math for the Hartley books. No DOM here, so every figure the
// site shows comes from one place and can be checked by hand.
import { BUDGETS, CATEGORIES, GOALS } from "./data.js";

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: "#888888", icon: "?" };
}

export function monthTx(tx, month) {
  return tx.filter((t) => t.month === month);
}

export function sumKind(tx, kind) {
  return tx.filter((t) => t.kind === kind).reduce((s, t) => s + t.amount, 0);
}

// Income, spending (out, excluding savings moves) and savings for a month.
export function monthTotals(tx, month) {
  const m = monthTx(tx, month);
  const income = sumKind(m, "in");
  const saved = sumKind(m, "save");
  const spending = sumKind(m, "out");
  return { income, spending, saved, net: income - spending - saved, count: m.length };
}

// Spending per category for a month, biggest first.
export function spendingByCategory(tx, month) {
  const rows = new Map();
  for (const t of monthTx(tx, month)) {
    if (t.kind !== "out") continue;
    rows.set(t.category, (rows.get(t.category) || 0) + t.amount);
  }
  return [...rows.entries()]
    .map(([id, amount]) => ({ ...categoryOf(id), amount }))
    .sort((a, b) => b.amount - a.amount);
}

// Budget rows: limit, spent, left, percent used, over flag. Limits come from
// the household's saved budgets when given, else the seed budgets.
export function budgetRows(tx, month, budgets) {
  const limits = budgets || BUDGETS[month] || {};
  const spent = new Map();
  for (const t of monthTx(tx, month)) {
    if (t.kind !== "out") continue;
    spent.set(t.category, (spent.get(t.category) || 0) + t.amount);
  }
  return Object.keys(limits)
    .map((id) => {
      const limit = limits[id];
      const used = spent.get(id) || 0;
      return {
        ...categoryOf(id),
        limit,
        used,
        left: limit - used,
        pct: limit > 0 ? (used / limit) * 100 : 0,
        over: used > limit,
      };
    })
    .sort((a, b) => b.pct - a.pct);
}

export function goalRows(goals) {
  return goals.map((g) => ({
    ...g,
    pct: Math.min(100, (g.saved / g.target) * 100),
    left: Math.max(0, g.target - g.saved),
  }));
}

export function totalGoalProgress(goals) {
  const target = goals.reduce((s, g) => s + g.target, 0);
  const saved = goals.reduce((s, g) => s + g.saved, 0);
  return { target, saved, pct: target > 0 ? (saved / target) * 100 : 0 };
}

// Month-over-month comparison for the Reports page.
export function monthComparison(tx, months) {
  return months.map((month) => ({ month, ...monthTotals(tx, month) }));
}

export function savingsRate(tx, month) {
  const t = monthTotals(tx, month);
  if (t.income <= 0) return 0;
  return ((t.saved + Math.max(0, t.net)) / t.income) * 100;
}

// Upcoming bills for a month: those whose day has not passed yet, plus the
// ones already paid this month (marked from the transactions).
export function upcomingBills(bills, tx, month, todayDay) {
  return bills.map((b) => {
    const paid = tx.some(
      (t) => t.month === month && t.category === b.category && t.amount === b.amount && t.kind === "out"
    );
    return { ...b, paid, dueSoon: !paid && b.day >= todayDay && b.day - todayDay <= 7 };
  });
}

export function formatMoney(n) {
  const sign = n < 0 ? "−" : "";
  return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatMoney0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function formatDate(iso) {
  const [, m, d] = iso.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[m - 1] + " " + d;
}

export function pct(n) {
  return Math.round(n) + "%";
}

export { GOALS };
