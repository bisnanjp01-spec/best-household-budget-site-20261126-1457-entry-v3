// App shell: routing, state, persistence. The books live in localStorage
// under one key; the seed data in data.js is only the starting point.
import { BUDGETS, CATEGORIES, GOALS, HOUSEHOLD, SEED_TRANSACTIONS } from "./data.js";
import { budgetView, dashboardView, goalsView, reportsView, transactionsView } from "./views.js";

const STORE_KEY = "copper-kettle-v3";
const DEFAULT_MONTH = "2026-11";

const ROUTES = {
  "/dashboard": { title: "Dashboard", render: dashboardView },
  "/transactions": { title: "Transactions", render: transactionsView },
  "/budget": { title: "Budget", render: budgetView },
  "/goals": { title: "Goals", render: goalsView },
  "/reports": { title: "Reports", render: reportsView },
};

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.tx) || !Array.isArray(parsed.goals)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function freshState() {
  const budgets = {};
  for (const m of HOUSEHOLD.months) budgets[m] = { ...BUDGETS[m] };
  return {
    tx: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
    budgets,
    month: DEFAULT_MONTH,
    txFilter: { q: "", category: "" },
  };
}

function loadState() {
  const saved = loadStore();
  if (!saved) return freshState();
  const state = freshState();
  state.tx = saved.tx;
  state.goals = saved.goals;
  if (saved.budgets) state.budgets = saved.budgets;
  if (saved.month && HOUSEHOLD.months.includes(saved.month)) state.month = saved.month;
  return state;
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      tx: state.tx,
      goals: state.goals,
      budgets: state.budgets,
      month: state.month,
    }));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

const state = loadState();
const viewEl = document.getElementById("view");
const monthLabelEl = document.getElementById("month-label");

function currentRoute() {
  const hash = location.hash.replace(/^#/, "") || "/dashboard";
  return ROUTES[hash] ? hash : "/dashboard";
}

function renderMonthLabel() {
  monthLabelEl.textContent = HOUSEHOLD.monthLabels[state.month];
}

function render() {
  const route = currentRoute();
  document.querySelectorAll(".nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + route);
    if (a.getAttribute("href") === "#" + route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  renderMonthLabel();
  const page = ROUTES[route];
  document.title = page.title + " — Copper Kettle Budget";
  viewEl.innerHTML = page.render({ ...state, categories: CATEGORIES });
  wirePage(route);
  window.scrollTo(0, 0);
}

function monthIndex() {
  return HOUSEHOLD.months.indexOf(state.month);
}

function setMonth(month) {
  if (!HOUSEHOLD.months.includes(month)) return;
  state.month = month;
  saveState(state);
  render();
}

function wirePage(route) {
  if (route === "/transactions") {
    const form = document.getElementById("add-tx");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get("amount"));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const date = String(data.get("date") || state.month + "-27");
      const month = date.slice(0, 7);
      const tx = {
        id: "u" + Date.now().toString(36),
        date,
        month: HOUSEHOLD.months.includes(month) ? month : state.month,
        merchant: String(data.get("merchant") || "Untitled").trim().slice(0, 80) || "Untitled",
        category: String(data.get("category") || "shopping"),
        amount: Math.round(amount * 100) / 100,
        kind: String(data.get("kind") || "out"),
      };
      state.tx.push(tx);
      if (tx.month !== state.month) state.month = tx.month;
      saveState(state);
      render();
    });
    viewEl.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tx = state.tx.filter((t) => t.id !== btn.dataset.del);
        saveState(state);
        render();
      });
    });
    const search = document.getElementById("tx-search");
    search.addEventListener("input", () => {
      state.txFilter.q = search.value;
      const pos = search.selectionStart;
      render();
      const again = document.getElementById("tx-search");
      again.focus();
      again.setSelectionRange(pos, pos);
    });
    document.getElementById("tx-category").addEventListener("change", (e) => {
      state.txFilter.category = e.target.value;
      render();
    });
  }
  if (route === "/budget") {
    viewEl.querySelectorAll(".limit-input").forEach((input) => {
      input.addEventListener("change", () => {
        const value = Number(input.value);
        if (!Number.isFinite(value) || value < 0) return;
        state.budgets[state.month][input.dataset.cat] = Math.round(value);
        saveState(state);
        render();
      });
    });
  }
  if (route === "/goals") {
    viewEl.querySelectorAll(".add-funds").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const amount = Number(new FormData(form).get("amount"));
        if (!Number.isFinite(amount) || amount <= 0) return;
        const goal = state.goals.find((g) => g.id === form.dataset.goal);
        if (!goal) return;
        goal.saved = Math.round((goal.saved + amount) * 100) / 100;
        state.tx.push({
          id: "u" + Date.now().toString(36),
          date: state.month + "-27",
          month: state.month,
          merchant: "Added to " + goal.name,
          category: "savings",
          amount: Math.round(amount * 100) / 100,
          kind: "save",
        });
        saveState(state);
        render();
      });
    });
  }
}

document.getElementById("month-prev").addEventListener("click", () => {
  const i = monthIndex();
  if (i > 0) setMonth(HOUSEHOLD.months[i - 1]);
});
document.getElementById("month-next").addEventListener("click", () => {
  const i = monthIndex();
  if (i < HOUSEHOLD.months.length - 1) setMonth(HOUSEHOLD.months[i + 1]);
});
document.getElementById("month-select").addEventListener("change", (e) => setMonth(e.target.value));

document.getElementById("reset-data").addEventListener("click", () => {
  if (!window.confirm("Reset all changes back to the Hartley seed data?")) return;
  try { localStorage.removeItem(STORE_KEY); } catch { /* ignore */ }
  const fresh = freshState();
  state.tx = fresh.tx;
  state.goals = fresh.goals;
  state.budgets = fresh.budgets;
  state.month = DEFAULT_MONTH;
  state.txFilter = { q: "", category: "" };
  saveState(state);
  render();
});

window.addEventListener("hashchange", render);
render();
