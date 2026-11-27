// RealDeal Friday: page wiring.
// One job: hold the filter state, apply search / category / store / discount
// filters, sort, and re-render. The starting state can come from the URL
// (for example ?cat=Audio&sort=discount) so a view can be linked or pictured.

import { DEALS } from "./deals.js";
import { discountPercent, dealScore } from "./format.js";
import { buildDealCard, buildSummary } from "./render.js";

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "score",
  hideRoutine: false,
};

const grid = document.getElementById("deal-grid");
const summary = document.getElementById("results-summary");
const searchInput = document.getElementById("search-input");
const storeSelect = document.getElementById("store-select");
const discountSelect = document.getElementById("discount-select");
const sortSelect = document.getElementById("sort-select");
const categoryBar = document.getElementById("category-bar");
const hideRoutineBox = document.getElementById("hide-routine");

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) state.query = params.get("q");
  if (params.get("cat")) state.category = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  if (params.get("min")) state.minDiscount = Number(params.get("min")) || 0;
  if (params.get("sort")) state.sort = params.get("sort");
  if (params.get("real") === "1") state.hideRoutine = true;
}

function buildCategoryChips() {
  const categories = ["All", ...new Set(DEALS.map((d) => d.category))];
  for (const category of categories) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (category === state.category ? " chip-active" : "");
    chip.textContent = category;
    chip.addEventListener("click", () => {
      state.category = category;
      for (const other of categoryBar.children) other.classList.toggle("chip-active", other === chip);
      render();
    });
    categoryBar.append(chip);
  }
}

function buildStoreOptions() {
  const stores = ["All", ...new Set(DEALS.map((d) => d.store))];
  for (const store of stores) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store === "All" ? "All stores" : store;
    storeSelect.append(option);
  }
  storeSelect.value = state.store;
}

function matchesFilters(deal) {
  if (state.category !== "All" && deal.category !== state.category) return false;
  if (state.store !== "All" && deal.store !== state.store) return false;
  if (discountPercent(deal) < state.minDiscount) return false;
  if (state.hideRoutine && deal.verdict === "routine") return false;
  if (state.query) {
    const haystack = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
    if (!haystack.includes(state.query.toLowerCase())) return false;
  }
  return true;
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a),
  discount: (a, b) => discountPercent(b) - discountPercent(a),
  savings: (a, b) => b.usual - b.sale - (a.usual - a.sale),
  priceAsc: (a, b) => a.sale - b.sale,
  priceDesc: (a, b) => b.sale - a.sale,
};

function cheapestByCompareKey() {
  const best = new Map();
  for (const deal of DEALS) {
    const current = best.get(deal.compareKey);
    if (!current || deal.sale < current.sale) best.set(deal.compareKey, deal);
  }
  return best;
}

function render() {
  const visible = DEALS.filter(matchesFilters).sort(SORTERS[state.sort] || SORTERS.score);
  const cheapest = cheapestByCompareKey();
  grid.replaceChildren();
  for (const deal of visible) {
    const best = cheapest.get(deal.compareKey);
    const cheaper = best && best.id !== deal.id ? best : null;
    grid.append(buildDealCard(deal, cheaper));
  }
  const biggestVisible = visible.reduce(
    (a, b) => (a && discountPercent(a) >= discountPercent(b) ? a : b), null);
  summary.textContent = buildSummary(visible.length, DEALS.length, biggestVisible);
}

function fillHeaderStats() {
  const stores = new Set(DEALS.map((d) => d.store));
  const biggest = DEALS.reduce((a, b) => (discountPercent(b) > discountPercent(a) ? b : a), DEALS[0]);
  document.getElementById("stat-deals").textContent = String(DEALS.length);
  document.getElementById("stat-stores").textContent = String(stores.size);
  document.getElementById("stat-biggest").textContent = discountPercent(biggest) + "%";
}

function init() {
  readUrlState();
  buildCategoryChips();
  buildStoreOptions();
  searchInput.value = state.query;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  hideRoutineBox.checked = state.hideRoutine;

  searchInput.addEventListener("input", () => { state.query = searchInput.value; render(); });
  storeSelect.addEventListener("change", () => { state.store = storeSelect.value; render(); });
  discountSelect.addEventListener("change", () => { state.minDiscount = Number(discountSelect.value); render(); });
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); });
  hideRoutineBox.addEventListener("change", () => { state.hideRoutine = hideRoutineBox.checked; render(); });

  fillHeaderStats();
  render();
}

init();
