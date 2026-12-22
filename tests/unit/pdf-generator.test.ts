import { describe, expect, it } from "vitest";
import { generateQuotationPdf } from "@/server/pdf/quotation-pdf";
import type { StoredQuotation } from "@/server/repositories/types";

function makeSampleQuotation(
  overrides: Partial<StoredQuotation> = {}
): StoredQuotation {
  return {
    id: "qt_test_1",
    quoteNumber: "QT-2026-0042",
    version: 2,
    enquiryId: "enq_test_1",
    enquiryRef: "OEM-2026-0042",
    userId: "usr_client_demo",
    createdById: "usr_admin_demo",
    guestCount: 450,
    subtotalBdt: 1087500,
    discountBdt: 27500,
    serviceChargeBdt: 106000,
    vatBdt: 174900,
    grandTotalBdt: 1340900,
    advanceRequiredBdt: 402270,
    status: "SENT",
    validUntil: "2026-12-31T00:00:00.000Z",
    termsNotes:
      "30% advance confirms date & stage fabrication. Balance due 7 days prior.",
    items: [
      {
        id: "qti_1",
        quotationId: "qt_test_1",
        category: "DECOR_STAGE",
        titleEn: "Royal Ivory Floral Stage & Walkway",
        titleBn: null,
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 260000,
        lineTotalBdt: 260000,
        isOptional: false,
        sortOrder: 1,
      },
      {
        id: "qti_2",
        quotationId: "qt_test_1",
        category: "CATERING",
        titleEn: "Signature Mutton Kacchi & Borhani",
        titleBn: null,
        pricingUnit: "PER_GUEST",
        quantity: 1,
        unitPriceBdt: 1450,
        lineTotalBdt: 652500,
        isOptional: false,
        sortOrder: 2,
      },
      {
        id: "qti_3",
        quotationId: "qt_test_1",
        category: "PHOTO_VIDEO",
        titleEn: "Senior Cinematography Crew",
        titleBn: null,
        pricingUnit: "PER_DAY",
        quantity: 2,
        unitPriceBdt: 45000,
        lineTotalBdt: 90000,
        isOptional: false,
        sortOrder: 3,
      },
    ],
    approvedAt: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

describe("generateQuotationPdf", () => {
  it("produces a valid PDF 1.4 binary with exact xref byte offsets and %%EOF trailer", () => {
    const bytes = generateQuotationPdf(makeSampleQuotation());
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBeGreaterThan(500);

    const text = new TextDecoder("latin1").decode(bytes);
    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);

    // Verify startxref points directly to the xref table
    const startxrefMatch = text.match(/startxref\n(\d+)\n%%EOF/);
    expect(startxrefMatch).not.toBeNull();
    const xrefOffset = Number(startxrefMatch![1]);
    expect(text.slice(xrefOffset, xrefOffset + 5)).toBe("xref\n");

    // Verify every object offset in the xref table points to "<n> 0 obj"
    const xrefSection = text.slice(xrefOffset);
    const entryMatches = [...xrefSection.matchAll(/^(\d{10}) 00000 n $/gm)];
    expect(entryMatches.length).toBeGreaterThanOrEqual(7);
    entryMatches.forEach((match, idx) => {
      const objOffset = Number(match[1]);
      const objNum = idx + 1;
      expect(text.slice(objOffset, objOffset + 12)).toContain(`${objNum} 0 obj`);
    });
  });

  it("includes Ontor header, quote number, line items, and BDT financial totals", () => {
    const bytes = generateQuotationPdf(makeSampleQuotation());
    const text = new TextDecoder("latin1").decode(bytes);

    expect(text).toContain("ONTOR EVENT MANAGEMENT");
    expect(text).toContain("Banani, Dhaka");
    expect(text).toContain("QT-2026-0042");
    expect(text).toContain("v2");
    expect(text).toContain("450 guests");

    // Line items
    expect(text).toContain("Royal Ivory Floral Stage");
    expect(text).toContain("Signature Mutton Kacchi");
    expect(text).toContain("Senior Cinematography");

    // Financial totals
    expect(text).toContain("BDT 1,087,500");
    expect(text).toContain("-BDT 27,500");
    expect(text).toContain("BDT 106,000");
    expect(text).toContain("BDT 174,900");
    expect(text).toContain("BDT 1,340,900");
    expect(text).toContain("BDT 402,270");
  });

  it("escapes parentheses and backslashes safely in PDF text operators", () => {
    const specialQuote = makeSampleQuotation({
      quoteNumber: "QT-2026-(VIP)\\09",
      items: [
        {
          id: "qti_special",
          quotationId: "qt_test_1",
          category: "CUSTOM_DECOR",
          titleEn: "Floral Arch (Main Hall) \\ Wing A",
          titleBn: null,
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 120000,
          lineTotalBdt: 120000,
          isOptional: true,
          sortOrder: 1,
        },
      ],
      termsNotes: "Notes (BDT \\ ৳50,000 deposit) apply.",
    });

    const bytes = generateQuotationPdf(specialQuote);
    const text = new TextDecoder("latin1").decode(bytes);

    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);

    // Escaped parentheses and double-backslash sequences in PDF literal strings
    expect(text).toContain("QT-2026-\\(VIP\\)\\\\09");
    expect(text).toContain("\\(Main");
    expect(text).toContain("\\\\");
    expect(text).toContain("\\(Optional\\)");
    expect(text).toContain("BDT 50,000");
  });

  it("paginates cleanly into multiple pages when a quotation has many line items", () => {
    const manyItems = Array.from({ length: 30 }, (_, idx) => ({
      id: `qti_bulk_${idx + 1}`,
      quotationId: "qt_test_1",
      category: "PRODUCTION",
      titleEn: `Production Equipment Package Item #${idx + 1} for Grand Ballroom`,
      titleBn: null,
      pricingUnit: "FIXED" as const,
      quantity: 1,
      unitPriceBdt: 15000,
      lineTotalBdt: 15000,
      isOptional: false,
      sortOrder: idx + 1,
    }));

    const bytes = generateQuotationPdf(
      makeSampleQuotation({
        items: manyItems,
        subtotalBdt: 450000,
        grandTotalBdt: 450000,
        advanceRequiredBdt: 135000,
      })
    );
    const text = new TextDecoder("latin1").decode(bytes);

    expect(text).toContain("/Count 2");
    expect(text).toContain("Page 1 of 2");
    expect(text).toContain("Page 2 of 2");
  });
});
