import { describe, it, expect } from "vitest";
import { expenseTotals, passwordsMatch, tripDatesValid } from "@/lib/travel-validation";
describe("Travel rules", () => {
  it("does not combine currencies into the INR expense total", () => {
    expect(
      expenseTotals(
        [
          { amount: 1800, currency: "INR" },
          { amount: 100, currency: "USD" },
        ],
        "INR",
      ),
    ).toBe(1800);
  });
  it("requires the registration confirmation to match the password", () => {
    expect(passwordsMatch("original-password", "different-password")).toBe(false);
    expect(passwordsMatch("original-password", "original-password")).toBe(true);
  });
  it("rejects a return date before the departure date", () => {
    expect(tripDatesValid("2026-12-12", "2026-12-11")).toBe(false);
    expect(tripDatesValid("2026-12-12", "2026-12-13")).toBe(true);
  });
});
