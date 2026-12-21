import { describe, expect, it } from "vitest";
import {
  calculateQuotation,
  type QuoteLineInput,
} from "@/server/pricing/quote-engine";

describe("calculateQuotation", () => {
  it("calculates FIXED, PER_GUEST, and PER_DAY line items accurately", () => {
    const items: QuoteLineInput[] = [
      {
        category: "Decor",
        titleEn: "Royal Floral Stage",
        pricingUnit: "FIXED",
        quantity: 1,
        unitPriceBdt: 150000,
      },
      {
        category: "Catering",
        titleEn: "Kacchi & Live Grill Buffet",
        pricingUnit: "PER_GUEST",
        quantity: 1,
        unitPriceBdt: 1200,
      },
      {
        category: "Production",
        titleEn: "Line-Array Sound & Lighting Rig",
        pricingUnit: "PER_DAY",
        quantity: 2,
        unitPriceBdt: 45000,
      },
    ];

    const result = calculateQuotation({
      guestCount: 300,
      items,
      discountType: "NONE",
      serviceChargePercent: 0,
      vatPercent: 0,
      advancePercent: 30,
    });

    // FIXED: 150,000 * 1 = 150,000
    expect(result.items[0].lineTotalBdt).toBe(150000);
    // PER_GUEST: 1,200 * 300 * 1 = 360,000
    expect(result.items[1].lineTotalBdt).toBe(360000);
    // PER_DAY: 45,000 * 2 = 90,000
    expect(result.items[2].lineTotalBdt).toBe(90000);

    expect(result.subtotalBdt).toBe(600000);
    expect(result.discountBdt).toBe(0);
    expect(result.taxableBaseBdt).toBe(600000);
    expect(result.serviceChargeBdt).toBe(0);
    expect(result.vatBdt).toBe(0);
    expect(result.grandTotalBdt).toBe(600000);
    expect(result.advanceRequiredBdt).toBe(180000);
    expect(result.balanceDueBdt).toBe(420000);
  });

  it("multiplies PER_GUEST by both guestCount and quantity (e.g. multiple meals)", () => {
    const result = calculateQuotation({
      guestCount: 150,
      items: [
        {
          category: "Catering",
          titleEn: "Conference Lunch & High Tea",
          pricingUnit: "PER_GUEST",
          quantity: 2,
          unitPriceBdt: 850,
        },
      ],
      vatPercent: 0,
      advancePercent: 50,
    });

    // 850 * 150 * 2 = 255,000
    expect(result.items[0].lineTotalBdt).toBe(255000);
    expect(result.subtotalBdt).toBe(255000);
    expect(result.advanceRequiredBdt).toBe(127500);
    expect(result.balanceDueBdt).toBe(127500);
  });

  it("excludes optional items from subtotal while still computing their lineTotalBdt", () => {
    const result = calculateQuotation({
      guestCount: 200,
      items: [
        {
          category: "Venue",
          titleEn: "Grand Ballroom Rental",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 200000,
          isOptional: false,
        },
        {
          category: "Photography",
          titleEn: "Drone Aerial Coverage (Optional Add-on)",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 35000,
          isOptional: true,
        },
        {
          category: "Favors",
          titleEn: "Artisan Sweet Boxes (Optional)",
          pricingUnit: "PER_GUEST",
          quantity: 1,
          unitPriceBdt: 400,
          isOptional: true,
        },
      ],
      serviceChargePercent: 10,
      vatPercent: 15,
      advancePercent: 30,
    });

    expect(result.items[0].isOptional).toBe(false);
    expect(result.items[1].isOptional).toBe(true);
    expect(result.items[1].lineTotalBdt).toBe(35000);
    expect(result.items[2].isOptional).toBe(true);
    expect(result.items[2].lineTotalBdt).toBe(80000);

    // Only the required 200,000 item counts toward subtotal
    expect(result.subtotalBdt).toBe(200000);
    // Service charge: 10% of 200,000 = 20,000
    expect(result.serviceChargeBdt).toBe(20000);
    // VAT: 15% of (200,000 + 20,000) = 33,000
    expect(result.vatBdt).toBe(33000);
    // Grand total: 200,000 + 20,000 + 33,000 = 253,000
    expect(result.grandTotalBdt).toBe(253000);
  });

  it("applies FLAT_BDT discount and clamps it so totals never go negative", () => {
    const normal = calculateQuotation({
      guestCount: 100,
      items: [
        {
          category: "Decor",
          titleEn: "Stage Setup",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 100000,
        },
      ],
      discountType: "FLAT_BDT",
      discountValue: 15000,
      serviceChargePercent: 0,
      vatPercent: 0,
      advancePercent: 30,
    });

    expect(normal.discountBdt).toBe(15000);
    expect(normal.taxableBaseBdt).toBe(85000);
    expect(normal.grandTotalBdt).toBe(85000);

    const capped = calculateQuotation({
      guestCount: 100,
      items: [
        {
          category: "Decor",
          titleEn: "Stage Setup",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 50000,
        },
      ],
      discountType: "FLAT_BDT",
      discountValue: 120000,
      serviceChargePercent: 10,
      vatPercent: 15,
      advancePercent: 30,
    });

    expect(capped.discountBdt).toBe(50000);
    expect(capped.taxableBaseBdt).toBe(0);
    expect(capped.serviceChargeBdt).toBe(0);
    expect(capped.vatBdt).toBe(0);
    expect(capped.grandTotalBdt).toBe(0);
    expect(capped.advanceRequiredBdt).toBe(0);
    expect(capped.balanceDueBdt).toBe(0);
  });

  it("applies PERCENT discount, service charge, and VAT in order with integer rounding", () => {
    const result = calculateQuotation({
      guestCount: 250,
      items: [
        {
          category: "Catering",
          titleEn: "Wedding Banquet",
          pricingUnit: "PER_GUEST",
          quantity: 1,
          unitPriceBdt: 1150, // 287,500
        },
        {
          category: "Decor",
          titleEn: "Mehendi & Reception Floral",
          pricingUnit: "PER_DAY",
          quantity: 2,
          unitPriceBdt: 62500, // 125,000
        },
      ],
      discountType: "PERCENT",
      discountValue: 7.5,
      serviceChargePercent: 5,
      vatPercent: 15,
      advancePercent: 33.33,
    });

    // Subtotal = 287,500 + 125,000 = 412,500
    expect(result.subtotalBdt).toBe(412500);
    // Discount = Math.round(412,500 * 7.5 / 100) = Math.round(30,937.5) = 30,938
    expect(result.discountBdt).toBe(30938);
    // Taxable base = 412,500 - 30,938 = 381,562
    expect(result.taxableBaseBdt).toBe(381562);
    // Service charge = Math.round(381,562 * 5 / 100) = Math.round(19,078.1) = 19,078
    expect(result.serviceChargeBdt).toBe(19078);
    // VAT = Math.round((381,562 + 19,078) * 15 / 100) = Math.round(60,096) = 60,096
    expect(result.vatBdt).toBe(60096);
    // Grand total = 381,562 + 19,078 + 60,096 = 460,736
    expect(result.grandTotalBdt).toBe(460736);
    // Advance = Math.round(460,736 * 33.33 / 100) = Math.round(153,563.3088) = 153,563
    expect(result.advanceRequiredBdt).toBe(153563);
    expect(result.balanceDueBdt).toBe(460736 - 153563);
    expect(result.advanceRequiredBdt + result.balanceDueBdt).toBe(
      result.grandTotalBdt
    );
    expect(Number.isInteger(result.advanceRequiredBdt)).toBe(true);
    expect(Number.isInteger(result.grandTotalBdt)).toBe(true);
  });

  it("caps PERCENT discount at 100% and defaults advancePercent to 30% when omitted", () => {
    const overDiscount = calculateQuotation({
      guestCount: 50,
      items: [
        {
          category: "Setup",
          titleEn: "AV Package",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 40000,
        },
      ],
      discountType: "PERCENT",
      discountValue: 150,
    });

    expect(overDiscount.discountBdt).toBe(40000);
    expect(overDiscount.grandTotalBdt).toBe(0);

    const defaultAdvance = calculateQuotation({
      guestCount: 10,
      items: [
        {
          category: "Setup",
          titleEn: "Boutique Dinner",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 33333,
        },
      ],
    });

    // 30% of 33,333 = 9,999.9 -> rounds to 10,000
    expect(defaultAdvance.advanceRequiredBdt).toBe(10000);
    expect(defaultAdvance.balanceDueBdt).toBe(23333);
  });

  it("clamps advancePercent to [0, 100] and handles 0% and 100% advance", () => {
    const baseItem: QuoteLineInput = {
      category: "Venue",
      titleEn: "Banani Lawn",
      pricingUnit: "FIXED",
      quantity: 1,
      unitPriceBdt: 100000,
    };

    const zeroAdvance = calculateQuotation({
      guestCount: 50,
      items: [baseItem],
      advancePercent: 0,
    });
    expect(zeroAdvance.advanceRequiredBdt).toBe(0);
    expect(zeroAdvance.balanceDueBdt).toBe(100000);

    const fullAdvance = calculateQuotation({
      guestCount: 50,
      items: [baseItem],
      advancePercent: 120,
    });
    expect(fullAdvance.advanceRequiredBdt).toBe(100000);
    expect(fullAdvance.balanceDueBdt).toBe(0);
  });

  it("handles zero and negative edge cases safely without returning NaN or negatives", () => {
    const empty = calculateQuotation({
      guestCount: 0,
      items: [],
      discountType: "FLAT_BDT",
      discountValue: 5000,
      serviceChargePercent: 10,
      vatPercent: 15,
      advancePercent: 30,
    });

    expect(empty.subtotalBdt).toBe(0);
    expect(empty.discountBdt).toBe(0);
    expect(empty.serviceChargeBdt).toBe(0);
    expect(empty.vatBdt).toBe(0);
    expect(empty.grandTotalBdt).toBe(0);
    expect(empty.advanceRequiredBdt).toBe(0);
    expect(empty.balanceDueBdt).toBe(0);

    const negativeInputs = calculateQuotation({
      guestCount: -100,
      items: [
        {
          category: "Catering",
          titleEn: "Negative Guest Test",
          pricingUnit: "PER_GUEST",
          quantity: -2,
          unitPriceBdt: -500,
        },
        {
          category: "OptionalOnly",
          titleEn: "Optional Item",
          pricingUnit: "FIXED",
          quantity: 1,
          unitPriceBdt: 25000,
          isOptional: true,
        },
      ],
      discountType: "PERCENT",
      discountValue: -10,
      serviceChargePercent: -5,
      vatPercent: -15,
      advancePercent: -20,
    });

    expect(negativeInputs.items[0].lineTotalBdt).toBe(0);
    expect(negativeInputs.items[1].lineTotalBdt).toBe(25000);
    expect(negativeInputs.subtotalBdt).toBe(0);
    expect(negativeInputs.discountBdt).toBe(0);
    expect(negativeInputs.serviceChargeBdt).toBe(0);
    expect(negativeInputs.vatBdt).toBe(0);
    expect(negativeInputs.grandTotalBdt).toBe(0);
    expect(negativeInputs.advanceRequiredBdt).toBe(0);
    expect(negativeInputs.balanceDueBdt).toBe(0);
  });
});
