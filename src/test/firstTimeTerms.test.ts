import { describe, it, expect } from "vitest";
import { applyFirstTimeTerms, firstTimeDeposit } from "../../supabase/functions/_shared/firstTimeTerms";

describe("first-time customer payment terms", () => {
  it("initial deposit is 50% of the final price", () => {
    expect(firstTimeDeposit(399)).toBe(199.5);
    expect(applyFirstTimeTerms("Scope\n\nPayment Terms:\n• FULL PAYMENT IS REQUIRED BEFORE WORK IS RENDERED.\n\nBy signing below, ok.", 399)).toContain("50% of the final price ($199.50)");
  });

  it("final invoice is void and full-payment wording is removed", () => {
    const out = applyFirstTimeTerms("Scope\n\nPayment Terms:\n• FULL PAYMENT IS REQUIRED BEFORE WORK IS RENDERED.\n• Zelle only.\n\nBy signing below, ok.", 399);
    expect(out).toContain("FINAL invoice is VOID because of the first-time special offer");
    expect(out).not.toContain("FULL PAYMENT IS REQUIRED");
    expect(out).toContain("By signing below, ok.");
  });

  it("adds the terms when the proposal has no payment terms section", () => {
    const out = applyFirstTimeTerms("Scope only\n\nBy signing below, ok.", 1000);
    expect(out).toContain("($500.00)");
    expect(out.indexOf("VOID")).toBeLessThan(out.indexOf("By signing below"));
  });
});
