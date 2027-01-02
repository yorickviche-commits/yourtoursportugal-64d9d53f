import { describe, expect, it } from "vitest";
import { accommodationFromCosting, pdfClosingText } from "./pdf";
import { blankLine } from "./costing";

describe("MCP travel plan PDF", () => {
  it("uses the 30-day cancellation deadline for a multi-day programme", () => {
    const days = [{ day_number: 1 }, { day_number: 2 }, { day_number: 3 }];
    const text = pdfClosingText("cancellation", {}, "en", days);
    expect(text).toContain("30");
    expect(text).not.toMatch(/\b7\b/);
  });

  it("keeps the 7-day deadline for a day tour", () => {
    expect(pdfClosingText("cancellation", {}, "en", [{ day_number: 1 }])).toMatch(/\b7\b/);
  });

  it("builds hotels from the accommodation block with name, nights and PVP only", () => {
    const hotel = blankLine({ description: " Hotel Douro ", supplier: "Fornecedor X", pricingType: "per_night", numAdults: 3, priceAdults: 100, marginPercent: 30 });
    const removed = blankLine({ description: "Hotel B", status: "eliminar", priceAdults: 50 });
    const rows = accommodationFromCosting([
      { day_number: 0, title: "Alojamento", items: [hotel, removed] },
      { day_number: 1, title: "Dia 1", items: [blankLine({ description: "Guia", priceAdults: 200 })] },
    ]);
    expect(rows).toEqual([{ name: "Hotel Douro", nights: 3, value: 390 }]);
  });
});
