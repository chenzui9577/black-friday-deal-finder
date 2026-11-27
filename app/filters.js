// DealRadar BF — filtering, scoring and sorting. Pure functions, no DOM,
// so the rules that rank the board live in exactly one place.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingUsd(deal) {
  return Math.max(0, deal.was - deal.price);
}

// The deal score rewards a deep cut, then adjusts for honesty: a true low is
// worth more than the same percentage off a padded list price.
const VERDICT_BONUS = { low: 14, strong: 8, routine: 2, inflated: -8 };

export function dealScore(deal) {
  const pct = discountPct(deal);
  const savingBoost = Math.min(10, Math.floor(savingUsd(deal) / 60));
  const raw = pct + (VERDICT_BONUS[deal.verdict] ?? 0) + savingBoost;
  return Math.max(1, Math.min(99, raw));
}

export function matchesQuery(deal, q) {
  if (!q) return true;
  const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).every((word) => hay.includes(word));
}

export function filterDeals(deals, state) {
  return deals.filter((deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (state.verdict && deal.verdict !== state.verdict) return false;
    if (state.minDiscount && discountPct(deal) < state.minDiscount) return false;
    return matchesQuery(deal, state.q);
  });
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a),
  discount: (a, b) => discountPct(b) - discountPct(a) || savingUsd(b) - savingUsd(a),
  saving: (a, b) => savingUsd(b) - savingUsd(a),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};

export function sortDeals(deals, sortKey) {
  const sorter = SORTERS[sortKey] || SORTERS.score;
  return [...deals].sort(sorter);
}

// Same product (shared `key`) listed at another store, cheapest first.
export function crossStoreOthers(deals, deal) {
  if (!deal.key) return [];
  return deals
    .filter((other) => other.key === deal.key && other.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

export function boardStats(deals) {
  const stores = new Set(deals.map((d) => d.store));
  const categories = new Set(deals.map((d) => d.category));
  const pcts = deals.map(discountPct);
  const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
  const trueLows = deals.filter((d) => d.verdict === "low").length;
  return { count: deals.length, stores: stores.size, categories: categories.size, avg, trueLows };
}
