// DealRadar BF — rendering. Builds the hero stats, the filter chips and the
// deal cards. Everything shown comes from the local data files; the only
// outbound links are the store links on each card.

import { VERDICTS } from "./data.js";
import { discountPct, savingUsd, dealScore, crossStoreOthers } from "./filters.js";

export function money(n) {
  return n % 1 === 0 ? `$${n.toLocaleString("en-US")}` : `$${n.toFixed(2)}`;
}

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderHeroStats(el, stats, checkedLabel) {
  el.innerHTML = [
    [stats.count, "verified deals"],
    [stats.stores, "stores swept"],
    [`${stats.avg}%`, "average cut"],
    [stats.trueLows, "graded true lows"],
  ]
    .map(([num, label]) => `<div class="stat"><strong>${num}</strong><span>${label}</span></div>`)
    .join("");
  document.getElementById("freshness").textContent =
    `Prices checked ${checkedLabel} · Black Friday in the US runs through Saturday, Cyber Monday follows — re-check before you buy.`;
}

export function renderCategoryChips(el, categories, active, counts) {
  const chip = (name, count) =>
    `<button type="button" class="chip${name === active ? " on" : ""}" data-cat="${esc(name)}">${esc(name || "All categories")} <em>${count}</em></button>`;
  el.innerHTML = [chip("", counts.get("") || 0), ...categories.map((c) => chip(c, counts.get(c) || 0))].join("");
}

export function renderStoreOptions(el, stores, active) {
  el.innerHTML =
    `<option value="">All stores</option>` +
    stores.map((s) => `<option value="${esc(s)}"${s === active ? " selected" : ""}>${esc(s)}</option>`).join("");
}

export function cardHtml(deal, allDeals) {
  const pct = discountPct(deal);
  const verdict = VERDICTS[deal.verdict] || VERDICTS.routine;
  const others = crossStoreOthers(allDeals, deal)
    .map((o) => `<p class="also">Also at ${esc(o.store)}: <strong>${money(o.price)}</strong> — see its card</p>`)
    .join("");
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="cat">${esc(deal.category)}</span>
      <span class="score" title="Deal score: discount depth, honesty grade and dollars saved">Score ${dealScore(deal)}</span>
    </div>
    <h3>${esc(deal.title)}</h3>
    <p class="store-line">at <strong>${esc(deal.store)}</strong></p>
    <p class="price-line">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${pct}%</span>
    </p>
    <p class="saving">You save ${money(savingUsd(deal))}</p>
    <p class="verdict-line"><span class="badge v-${deal.verdict}">${verdict.label}</span></p>
    <p class="note">${esc(deal.note)}</p>
    ${others}
    <p class="meta">Source: ${esc(deal.source)}<br>Price checked ${esc(deal.checked)}</p>
    <a class="go" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
  </article>`;
}

export function renderGrid(el, deals, allDeals) {
  el.innerHTML = deals.map((deal) => cardHtml(deal, allDeals)).join("");
}
