// Card rendering for RealDeal Friday.
// One job: build the DOM for one deal card and for the result summary line.

import { formatMoney, discountPercent, amountSaved, dealScore, VERDICT_LABELS } from "./format.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function buildDealCard(deal, cheaperElsewhere) {
  const card = el("article", "deal-card");
  card.dataset.dealId = deal.id;

  const top = el("div", "card-top");
  const badge = el("span", "discount-badge", "-" + discountPercent(deal) + "%");
  const verdict = el("span", "verdict verdict-" + deal.verdict, VERDICT_LABELS[deal.verdict]);
  top.append(badge, verdict);
  card.append(top);

  card.append(el("h3", "deal-name", deal.name));

  const meta = el("p", "deal-meta");
  const store = el("span", "store-name", deal.store);
  const category = el("span", "deal-category", deal.category);
  meta.append(store, document.createTextNode(" · "), category);
  card.append(meta);

  const prices = el("div", "price-row");
  prices.append(el("span", "sale-price", formatMoney(deal.sale)));
  prices.append(el("span", "usual-price", formatMoney(deal.usual)));
  prices.append(el("span", "amount-saved", "Save " + formatMoney(amountSaved(deal))));
  card.append(prices);

  card.append(el("p", "verdict-evidence", deal.evidence));

  const score = el("p", "deal-score", "Deal score " + dealScore(deal) + " / 100");
  card.append(score);

  if (cheaperElsewhere) {
    const note = el("p", "compare-note",
      "Cheaper at " + cheaperElsewhere.store + ": " + formatMoney(cheaperElsewhere.sale));
    card.append(note);
  }

  card.append(el("p", "checked-line",
    "Checked " + deal.checked + " · Price read at: " + deal.source));

  const link = el("a", "store-link", "See it at " + deal.store);
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  card.append(link);

  return card;
}

export function buildSummary(shown, total, biggest) {
  if (shown === 0) return "No deals match those filters yet. Try widening the discount or clearing the search.";
  let text = "Showing " + shown + " of " + total + " checked deals";
  if (biggest) text += " · Biggest cut right now: " + discountPercent(biggest) + "% off the " + biggest.name;
  return text;
}
