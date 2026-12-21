export type PricingUnit = "FIXED" | "PER_GUEST" | "PER_DAY";
export type DiscountType = "NONE" | "FLAT_BDT" | "PERCENT";

export interface QuoteLineInput {
  category: string;
  titleEn: string;
  titleBn?: string;
  pricingUnit: PricingUnit;
  quantity: number;
  unitPriceBdt: number;
  isOptional?: boolean;
}

export interface QuoteLineComputed extends QuoteLineInput {
  lineTotalBdt: number;
}

export interface QuoteCalcInput {
  guestCount: number;
  items: QuoteLineInput[];
  discountType?: DiscountType;
  discountValue?: number;
  serviceChargePercent?: number;
  vatPercent?: number;
  advancePercent?: number;
}

export interface QuoteCalcResult {
  items: QuoteLineComputed[];
  subtotalBdt: number;
  discountBdt: number;
  taxableBaseBdt: number;
  serviceChargeBdt: number;
  vatBdt: number;
  grandTotalBdt: number;
  advanceRequiredBdt: number;
  balanceDueBdt: number;
}

export function calculateQuotation(input: QuoteCalcInput): QuoteCalcResult {
  const guestCount = Math.max(0, Math.round(Number(input.guestCount) || 0));

  const items: QuoteLineComputed[] = (input.items ?? []).map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const unitPrice = Math.max(0, Number(item.unitPriceBdt) || 0);

    const rawTotal =
      item.pricingUnit === "PER_GUEST"
        ? unitPrice * guestCount * qty
        : unitPrice * qty;

    const lineTotalBdt = Math.max(0, Math.round(rawTotal));

    return {
      ...item,
      quantity: qty,
      unitPriceBdt: Math.round(unitPrice),
      isOptional: Boolean(item.isOptional),
      lineTotalBdt,
    };
  });

  const subtotalBdt = Math.max(
    0,
    Math.round(
      items
        .filter((item) => !item.isOptional)
        .reduce((sum, item) => sum + item.lineTotalBdt, 0)
    )
  );

  const discountType = input.discountType ?? "NONE";
  const rawDiscountVal = Math.max(0, Number(input.discountValue) || 0);

  let rawDiscountBdt = 0;
  if (discountType === "FLAT_BDT") {
    rawDiscountBdt = Math.round(rawDiscountVal);
  } else if (
    discountType === "PERCENT" ||
    (discountType as string) === "PERCENTAGE"
  ) {
    const pct = Math.min(100, rawDiscountVal);
    rawDiscountBdt = Math.round((subtotalBdt * pct) / 100);
  }

  const discountBdt = Math.min(subtotalBdt, Math.max(0, rawDiscountBdt));
  const taxableBaseBdt = Math.max(0, subtotalBdt - discountBdt);

  const serviceChargePercent = Math.max(
    0,
    Number(input.serviceChargePercent) || 0
  );
  const serviceChargeBdt = Math.max(
    0,
    Math.round((taxableBaseBdt * serviceChargePercent) / 100)
  );

  const vatPercent = Math.max(0, Number(input.vatPercent) || 0);
  const vatBdt = Math.max(
    0,
    Math.round(((taxableBaseBdt + serviceChargeBdt) * vatPercent) / 100)
  );

  const grandTotalBdt = Math.max(0, taxableBaseBdt + serviceChargeBdt + vatBdt);

  const advancePercent = Math.min(
    100,
    Math.max(
      0,
      input.advancePercent === undefined ? 30 : Number(input.advancePercent) || 0
    )
  );
  const advanceRequiredBdt = Math.min(
    grandTotalBdt,
    Math.max(0, Math.round((grandTotalBdt * advancePercent) / 100))
  );
  const balanceDueBdt = Math.max(0, grandTotalBdt - advanceRequiredBdt);

  return {
    items,
    subtotalBdt,
    discountBdt,
    taxableBaseBdt,
    serviceChargeBdt,
    vatBdt,
    grandTotalBdt,
    advanceRequiredBdt,
    balanceDueBdt,
  };
}
