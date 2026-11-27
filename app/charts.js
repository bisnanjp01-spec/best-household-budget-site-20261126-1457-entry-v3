// Small SVG charts, drawn by hand — no library, no network, no canvas.
// Every chart is plain inline SVG so it renders the same on desktop and phone.
export function donutChart(rows, size) {
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const stroke = 26;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = rows.map((row) => {
    const frac = total > 0 ? row.amount / total : 0;
    const len = frac * circ;
    const el =
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${row.color}" ` +
      `stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" ` +
      `stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += len;
    return el;
  }).join("");
  return (
    `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" ` +
    `aria-label="Spending by category chart">` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8e4dc" stroke-width="${stroke}" />` +
    arcs +
    `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString("en-US")}</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">spent</text></svg>`
  );
}

export function barChart(rows, maxValue, money) {
  const max = Math.max(maxValue, ...rows.map((r) => r.value), 1);
  return rows.map((row) => {
    const w = Math.max(2, (row.value / max) * 100);
    return (
      `<div class="bar-row"><div class="bar-label">${row.label}</div>` +
      `<div class="bar-track"><div class="bar-fill" style="width:${w.toFixed(1)}%;background:${row.color || "#5b6abf"}"></div></div>` +
      `<div class="bar-value">${money(row.value)}</div></div>`
    );
  }).join("");
}

// Paired bars: income vs spending per month, for the Reports page.
export function pairedBars(months, money) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  return months.map((m) => {
    const iw = Math.max(2, (m.income / max) * 100);
    const sw = Math.max(2, (m.spending / max) * 100);
    return (
      `<div class="pair"><div class="pair-month">${m.label}</div>` +
      `<div class="pair-bars">` +
      `<div class="pair-row"><span>Income</span><div class="bar-track"><div class="bar-fill" style="width:${iw.toFixed(1)}%;background:#1f7a5c"></div></div><b>${money(m.income)}</b></div>` +
      `<div class="pair-row"><span>Spent</span><div class="bar-track"><div class="bar-fill" style="width:${sw.toFixed(1)}%;background:#c05a3c"></div></div><b>${money(m.spending)}</b></div>` +
      `</div></div>`
    );
  }).join("");
}

export function progressBar(pctValue, color) {
  const p = Math.max(0, Math.min(100, pctValue));
  const over = pctValue > 100;
  return (
    `<div class="progress" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100">` +
    `<div class="progress-fill${over ? " over" : ""}" style="width:${p.toFixed(1)}%;background:${over ? "#c0392b" : color}"></div></div>`
  );
}
