// Seed books for the Hartley household: one fictional family, three months
// of real-looking money. Amounts are US dollars. Transactions are stored as
// compact tuples [day, merchant, category, amount, kind] and expanded by
// expandTransactions() so the file stays readable and the app stays small.
// kind: "out" = money spent, "in" = money earned, "save" = moved to a goal.
export const HOUSEHOLD = {
  name: "The Hartley Household",
  tagline: "Daniel & Priya, with Maya (9) and Leo (6) — one shared ledger.",
  members: [
    { name: "Daniel Hartley", role: "Dad · product designer" },
    { name: "Priya Hartley", role: "Mum · clinic nurse" },
    { name: "Maya Hartley", role: "Age 9 · piano & soccer" },
    { name: "Leo Hartley", role: "Age 6 · reading & bikes" },
  ],
  currency: "USD",
  months: ["2026-09", "2026-10", "2026-11"],
  monthLabels: { "2026-09": "September 2026", "2026-10": "October 2026", "2026-11": "November 2026" },
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#5b6abf", icon: "H" },
  { id: "groceries", label: "Groceries", color: "#2e9e6b", icon: "G" },
  { id: "dining", label: "Dining out", color: "#e07a3f", icon: "D" },
  { id: "transport", label: "Transport", color: "#3f8fb5", icon: "T" },
  { id: "utilities", label: "Utilities", color: "#8a6fc0", icon: "U" },
  { id: "kids", label: "Kids & school", color: "#d9577e", icon: "K" },
  { id: "health", label: "Health", color: "#c0392b", icon: "H" },
  { id: "entertainment", label: "Entertainment", color: "#b5892e", icon: "E" },
  { id: "shopping", label: "Shopping", color: "#4a7d5a", icon: "S" },
  { id: "savings", label: "Savings", color: "#1f7a5c", icon: "$" },
  { id: "income", label: "Income", color: "#1f7a5c", icon: "+" },
];

export const BUDGETS = {
  "2026-09": { housing: 1850, groceries: 900, dining: 260, transport: 240, utilities: 360, kids: 340, health: 180, entertainment: 140, shopping: 280 },
  "2026-10": { housing: 1850, groceries: 920, dining: 270, transport: 250, utilities: 370, kids: 360, health: 190, entertainment: 150, shopping: 300 },
  "2026-11": { housing: 1850, groceries: 950, dining: 280, transport: 260, utilities: 380, kids: 380, health: 200, entertainment: 150, shopping: 320 },
};

export const GOALS = [
  { id: "emergency", name: "Emergency fund", target: 6000, saved: 4150, due: "Mar 2027", color: "#1f7a5c", note: "Six months of rent, kept in a separate savings account." },
  { id: "trip", name: "Summer road trip", target: 2400, saved: 1180, due: "Jun 2027", color: "#3f8fb5", note: "Two weeks driving the coast — fuel, stays and park passes." },
  { id: "bikes", name: "Bikes for Maya & Leo", target: 650, saved: 320, due: "Apr 2027", color: "#d9577e", note: "Two bikes, helmets and locks before spring." },
  { id: "gifts", name: "Holiday gifts", target: 900, saved: 540, due: "Dec 2026", color: "#b5892e", note: "Gifts for the kids, grandparents and the neighbours." },
];

export const BILLS = [
  { name: "Rent — Maple Court 4B", amount: 1850, day: 1, category: "housing", autopay: true },
  { name: "Electric — City Power", amount: 132.40, day: 5, category: "utilities", autopay: true },
  { name: "Internet — NorthLink 300", amount: 79.99, day: 10, category: "utilities", autopay: true },
  { name: "Water — City Water", amount: 46.20, day: 12, category: "utilities", autopay: false },
  { name: "Phones — two lines", amount: 112.00, day: 18, category: "utilities", autopay: true },
  { name: "Piano lessons — Maya", amount: 120.00, day: 7, category: "kids", autopay: false },
  { name: "Gym — Riverside Fitness", amount: 39.00, day: 15, category: "health", autopay: true },
  { name: "Streaming — Streamly", amount: 15.49, day: 2, category: "entertainment", autopay: true },
];

// [day, merchant, category, amount, kind]
const RAW = {
  "2026-09": [
    [1, "Paycheck — Daniel", "income", 3850.00, "in"],
    [1, "Rent — Maple Court 4B", "housing", 1850.00, "out"],
    [1, "Bus passes — both", "transport", 34.00, "out"],
    [1, "Transfer to emergency fund", "savings", 500.00, "save"],
    [2, "GreenMart weekly shop", "groceries", 138.25, "out"],
    [2, "Streaming — Streamly", "entertainment", 15.49, "out"],
    [3, "School lunches — Maya & Leo", "kids", 85.00, "out"],
    [4, "Fuel — Shell Elm St", "transport", 44.60, "out"],
    [5, "Electric — City Power", "utilities", 128.90, "out"],
    [6, "Paycheck — Priya", "income", 3120.00, "in"],
    [6, "Pharmacy — cough syrup", "health", 22.30, "out"],
    [7, "Piano lessons — Maya", "kids", 120.00, "out"],
    [7, "Fresh Market", "groceries", 92.40, "out"],
    [8, "Pizza night — Tony's", "dining", 36.50, "out"],
    [10, "Internet — NorthLink 300", "utilities", 79.99, "out"],
    [10, "Soccer fee — Maya", "kids", 65.00, "out"],
    [11, "Fuel — Shell Elm St", "transport", 47.80, "out"],
    [12, "Water — City Water", "utilities", 44.10, "out"],
    [12, "Coffee — Corner Cafe", "dining", 11.40, "out"],
    [13, "Costco run", "groceries", 198.75, "out"],
    [14, "Freelance — logo job", "income", 420.00, "in"],
    [15, "Gym — Riverside Fitness", "health", 39.00, "out"],
    [15, "Transfer to trip fund", "savings", 200.00, "save"],
    [16, "Kids' shoes — FootZone", "shopping", 64.99, "out"],
    [17, "Sushi — Sakura", "dining", 58.20, "out"],
    [18, "Phones — two lines", "utilities", 112.00, "out"],
    [19, "GreenMart weekly shop", "groceries", 119.60, "out"],
    [20, "Movie night — Rialto", "entertainment", 28.00, "out"],
    [21, "Fuel — Shell Elm St", "transport", 49.30, "out"],
    [22, "Household — Target", "shopping", 48.75, "out"],
    [24, "GreenMart weekly shop", "groceries", 104.15, "out"],
    [25, "Burgers — Grill House", "dining", 39.80, "out"],
    [26, "Books — Maya reading list", "kids", 36.40, "out"],
    [27, "Costco run", "groceries", 176.30, "out"],
    [28, "Fuel — Shell Elm St", "transport", 45.90, "out"],
    [29, "Board game — GameStop", "entertainment", 24.99, "out"],
    [30, "GreenMart weekly shop", "groceries", 88.55, "out"],
  ],
  "2026-10": [
    [1, "Paycheck — Daniel", "income", 3850.00, "in"],
    [1, "Rent — Maple Court 4B", "housing", 1850.00, "out"],
    [1, "Bus passes — both", "transport", 34.00, "out"],
    [1, "Transfer to emergency fund", "savings", 500.00, "save"],
    [2, "GreenMart weekly shop", "groceries", 145.10, "out"],
    [2, "Streaming — Streamly", "entertainment", 15.49, "out"],
    [3, "School lunches — Maya & Leo", "kids", 85.00, "out"],
    [3, "Pumpkin patch tickets", "entertainment", 42.00, "out"],
    [5, "Electric — City Power", "utilities", 141.25, "out"],
    [6, "Paycheck — Priya", "income", 3120.00, "in"],
    [6, "Pharmacy — vitamins", "health", 31.20, "out"],
    [7, "Piano lessons — Maya", "kids", 120.00, "out"],
    [8, "Fresh Market", "groceries", 96.80, "out"],
    [9, "Fuel — Shell Elm St", "transport", 50.15, "out"],
    [10, "Internet — NorthLink 300", "utilities", 79.99, "out"],
    [10, "Soccer fee — Maya", "kids", 65.00, "out"],
    [11, "Dentist — Leo checkup", "health", 95.00, "out"],
    [12, "Water — City Water", "utilities", 48.60, "out"],
    [13, "Costco run", "groceries", 221.40, "out"],
    [14, "Freelance — poster job", "income", 510.00, "in"],
    [14, "Sushi — Sakura", "dining", 61.30, "out"],
    [15, "Gym — Riverside Fitness", "health", 39.00, "out"],
    [15, "Transfer to trip fund", "savings", 200.00, "save"],
    [16, "Kids' winter coats", "shopping", 118.50, "out"],
    [17, "Coffee — Corner Cafe", "dining", 14.25, "out"],
    [18, "Phones — two lines", "utilities", 112.00, "out"],
    [19, "GreenMart weekly shop", "groceries", 127.35, "out"],
    [20, "Movie night — Rialto", "entertainment", 34.00, "out"],
    [21, "Fuel — Shell Elm St", "transport", 48.90, "out"],
    [22, "Household — Target", "shopping", 57.20, "out"],
    [23, "Pizza night — Tony's", "dining", 41.60, "out"],
    [24, "GreenMart weekly shop", "groceries", 112.75, "out"],
    [25, "Books — Leo reading list", "kids", 28.90, "out"],
    [26, "Fuel — Shell Elm St", "transport", 46.40, "out"],
    [27, "Halloween costumes", "shopping", 73.25, "out"],
    [28, "Costco run", "groceries", 183.90, "out"],
    [29, "Burgers — Grill House", "dining", 43.10, "out"],
    [30, "GreenMart weekly shop", "groceries", 91.45, "out"],
    [31, "Refund — returned jacket", "income", 42.00, "in"],
  ],
  "2026-11": [
    [1, "Paycheck — Daniel", "income", 3850.00, "in"],
    [1, "Rent — Maple Court 4B", "housing", 1850.00, "out"],
    [1, "Bus passes — both", "transport", 34.00, "out"],
    [1, "Transfer to emergency fund", "savings", 500.00, "save"],
    [2, "GreenMart weekly shop", "groceries", 142.38, "out"],
    [2, "Streaming — Streamly", "entertainment", 15.49, "out"],
    [3, "School lunches — Maya & Leo", "kids", 85.00, "out"],
    [3, "Taco truck — lunch", "dining", 24.50, "out"],
    [4, "Fuel — Shell Elm St", "transport", 48.20, "out"],
    [5, "Electric — City Power", "utilities", 132.40, "out"],
    [6, "Paycheck — Priya", "income", 3120.00, "in"],
    [6, "Pharmacy — allergy meds", "health", 28.45, "out"],
    [7, "Piano lessons — Maya", "kids", 120.00, "out"],
    [7, "Fresh Market", "groceries", 98.15, "out"],
    [8, "Pizza night — Tony's", "dining", 38.75, "out"],
    [9, "Costco run", "groceries", 214.60, "out"],
    [9, "Kids' clothes — FootZone", "shopping", 76.40, "out"],
    [10, "Internet — NorthLink 300", "utilities", 79.99, "out"],
    [10, "Soccer fee — Maya", "kids", 65.00, "out"],
    [11, "Dentist — Daniel cleaning", "health", 95.00, "out"],
    [12, "Water — City Water", "utilities", 46.20, "out"],
    [12, "Fuel — Shell Elm St", "transport", 52.40, "out"],
    [13, "Sushi — Sakura", "dining", 62.40, "out"],
    [13, "Household — Target", "shopping", 54.25, "out"],
    [14, "GreenMart weekly shop", "groceries", 121.47, "out"],
    [14, "Freelance — icon set", "income", 640.00, "in"],
    [14, "Movie night — Rialto", "entertainment", 32.00, "out"],
    [15, "Gym — Riverside Fitness", "health", 39.00, "out"],
    [15, "Transfer to trip fund", "savings", 200.00, "save"],
    [15, "Parking — downtown", "transport", 12.00, "out"],
    [16, "Books — Maya reading list", "kids", 42.30, "out"],
    [17, "Coffee — Corner Cafe", "dining", 18.90, "out"],
    [18, "Phones — two lines", "utilities", 112.00, "out"],
    [19, "Fresh Market", "groceries", 87.20, "out"],
    [20, "Fuel — Shell Elm St", "transport", 46.75, "out"],
    [20, "Refund — damaged delivery", "income", 86.40, "in"],
    [21, "Burgers — Grill House", "dining", 41.20, "out"],
    [21, "Shoes — Daniel", "shopping", 89.99, "out"],
    [22, "Board game — GameStop", "entertainment", 27.99, "out"],
    [23, "GreenMart weekly shop", "groceries", 156.90, "out"],
    [24, "Online order — household", "shopping", 63.10, "out"],
    [25, "Concert tickets — school band", "entertainment", 58.00, "out"],
    [26, "Family dinner — Harvest Table", "dining", 74.85, "out"],
    [27, "Costco run", "groceries", 188.45, "out"],
    [28, "Fuel — Shell Elm St", "transport", 51.10, "out"],
    [29, "Coffee — Corner Cafe", "dining", 12.60, "out"],
    [30, "GreenMart weekly shop", "groceries", 74.30, "out"],
  ],
};

export function expandTransactions() {
  const out = [];
  let n = 0;
  for (const month of HOUSEHOLD.months) {
    for (const [day, merchant, category, amount, kind] of RAW[month]) {
      n += 1;
      out.push({
        id: "t" + String(n).padStart(4, "0"),
        date: month + "-" + String(day).padStart(2, "0"),
        month,
        merchant,
        category,
        amount,
        kind,
      });
    }
  }
  return out;
}

export const SEED_TRANSACTIONS = expandTransactions();
