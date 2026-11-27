// Money and discount maths for RealDeal Friday.
// One job: turn a deal's two prices into the numbers a shopper compares.

export function formatMoney(amount) {
  return "$" + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function discountPercent(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function amountSaved(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

// A 0-100 score so shoppers can sort "best deal" without doing maths.
// Depth of cut counts most; dollars saved break the tie between a cheap
// trinket at 60% off and a TV at 60% off.
export function dealScore(deal) {
  const pct = discountPercent(deal);
  const savedBonus = Math.min(20, Math.log10(amountSaved(deal) + 1) * 8);
  return Math.round(Math.min(100, pct * 0.85 + savedBonus));
}

export const VERDICT_LABELS = {
  lowest: "Lowest price seen",
  strong: "Strong deal",
  good: "Good price",
  routine: "Routine sale",
};
