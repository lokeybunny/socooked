// First-time customer payment terms for every proposal sent out for signature.
// Rule: initial deposit is 50% of the final price; the final invoice is void
// because of the first-time special offer.

export const FIRST_TIME_DEPOSIT_RATE = 0.5;

export function firstTimeDeposit(total: number): number {
  return Math.round(Number(total || 0) * FIRST_TIME_DEPOSIT_RATE * 100) / 100;
}

export function firstTimeTermsLine(total: number): string {
  return `First-time customer special: the initial deposit is 50% of the final price ($${firstTimeDeposit(total).toFixed(2)}), due upon signature. The final invoice is VOID because of the first-time special offer — no balance is due after delivery.`;
}

export function firstTimeTermsBlock(total: number): string {
  return `Payment Terms (First-Time Customer Special):
• Initial deposit is 50% of the final price ($${firstTimeDeposit(total).toFixed(2)}), due upon signing — work begins after the deposit is received.
• The FINAL invoice is VOID because of the first-time special offer — no balance is due after delivery.
• The deposit may be paid via Zelle, Cash App, or debit/credit through the /payme page after signing.`;
}

/**
 * Rewrites the "Payment Terms" section of a proposal body with the first-time
 * terms. If the body has no such section, the terms are inserted before the
 * closing acceptance line (or appended).
 */
export function applyFirstTimeTerms(body: string, total: number): string {
  const block = firstTimeTermsBlock(total);
  const text = String(body || "");
  if (text.includes("VOID because of the first-time special offer")) return text;
  const lines = text.split("\n");
  const start = lines.findIndex((l) => /^\s*payment terms\b.*:?\s*$/i.test(l));
  if (start >= 0) {
    let end = start + 1;
    while (end < lines.length && lines[end].trim() !== "") end++;
    return [...lines.slice(0, start), block, ...lines.slice(end)].join("\n");
  }
  const closing = lines.findIndex((l) => /^\s*(by signing below|acceptance\s*$)/i.test(l));
  if (closing >= 0) {
    return [...lines.slice(0, closing), block, "", ...lines.slice(closing)].join("\n");
  }
  return `${text.trimEnd()}\n\n${block}`;
}
