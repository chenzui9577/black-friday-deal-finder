// DealRadar BF — bootstrap: merges the two data files, wires the controls,
// reads any starting filters from the URL (used by the screenshots and handy
// for sharing a view), and re-renders the board on every change.

import { deals as dealsPart1, CHECKED_LABEL } from "./data.js";
import { dealsPart2 } from "./data2.js";
import { filterDeals, sortDeals, boardStats } from "./filters.js";
import { renderHeroStats, renderCategoryChips, renderStoreOptions, renderGrid } from "./render.js";

const ALL_DEALS = [...dealsPart1, ...dealsPart2];

const params = new URLSearchParams(location.search);
const state = {
  q: params.get("q") || "",
  category: params.get("cat") || "",
  store: params.get("store") || "",
  verdict: params.get("verdict") || "",
  minDiscount: Number(params.get("min") || 0),
  sort: params.get("sort") || "score",
};

const els = {
  q: document.getElementById("q"),
  sort: document.getElementById("sort"),
  store: document.getElementById("store"),
  minDiscount: document.getElementById("min-discount"),
  verdict: document.getElementById("verdict"),
  chips: document.getElementById("cat-chips"),
  grid: document.getElementById("grid"),
  empty: document.getElementById("empty"),
  count: document.getElementById("result-count"),
  clear: document.getElementById("clear"),
};

function categoryCounts() {
  const counts = new Map([["", ALL_DEALS.length]]);
  for (const deal of ALL_DEALS) counts.set(deal.category, (counts.get(deal.category) || 0) + 1);
  return counts;
}

function refresh() {
  const visible = sortDeals(filterDeals(ALL_DEALS, state), state.sort);
  renderGrid(els.grid, visible, ALL_DEALS);
  els.empty.hidden = visible.length > 0;
  els.count.textContent =
    visible.length === ALL_DEALS.length
      ? `Showing all ${visible.length} verified deals, best score first.`
      : `Showing ${visible.length} of ${ALL_DEALS.length} deals.`;
  const categories = [...new Set(ALL_DEALS.map((d) => d.category))].sort();
  renderCategoryChips(els.chips, categories, state.category, categoryCounts());
}

function syncControls() {
  els.q.value = state.q;
  els.sort.value = state.sort;
  els.minDiscount.value = String(state.minDiscount);
  els.verdict.value = state.verdict;
  const stores = [...new Set(ALL_DEALS.map((d) => d.store))].sort();
  renderStoreOptions(els.store, stores, state.store);
}

els.q.addEventListener("input", () => { state.q = els.q.value.trim(); refresh(); });
els.sort.addEventListener("change", () => { state.sort = els.sort.value; refresh(); });
els.store.addEventListener("change", () => { state.store = els.store.value; refresh(); });
els.minDiscount.addEventListener("change", () => { state.minDiscount = Number(els.minDiscount.value); refresh(); });
els.verdict.addEventListener("change", () => { state.verdict = els.verdict.value; refresh(); });
els.chips.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-cat]");
  if (!btn) return;
  state.category = btn.dataset.cat;
  refresh();
});
els.clear.addEventListener("click", () => {
  Object.assign(state, { q: "", category: "", store: "", verdict: "", minDiscount: 0, sort: "score" });
  syncControls();
  refresh();
});

renderHeroStats(document.getElementById("hero-stats"), boardStats(ALL_DEALS), CHECKED_LABEL);
syncControls();
refresh();
