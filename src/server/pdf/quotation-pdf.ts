import type {
  StoredQuotation,
  StoredQuotationItem,
} from "@/server/repositories/types";
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  PdfPageBuilder,
  assemblePdfBinary,
  toSafeAscii,
  wrapText,
  type RgbColor,
} from "./pdf-builder";

const MARGIN_LEFT = 42;
const MARGIN_RIGHT = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

const COLOR_NAVY: RgbColor = { r: 0.063, g: 0.141, b: 0.227 };
const COLOR_GOLD: RgbColor = { r: 0.831, g: 0.706, b: 0.459 };
const COLOR_TEAL: RgbColor = { r: 0.09, g: 0.42, b: 0.408 };
const COLOR_IVORY: RgbColor = { r: 0.969, g: 0.961, b: 0.941 };
const COLOR_BORDER: RgbColor = { r: 0.878, g: 0.871, b: 0.847 };
const COLOR_MUTED: RgbColor = { r: 0.32, g: 0.37, b: 0.44 };
const COLOR_WHITE: RgbColor = { r: 1, g: 1, b: 1 };
const COLOR_ROW_ALT: RgbColor = { r: 0.985, g: 0.982, b: 0.974 };

const TABLE_COLS = {
  categoryX: MARGIN_LEFT + 8,
  descX: MARGIN_LEFT + 96,
  descWidth: 162,
  unitX: MARGIN_LEFT + 266,
  qtyRightX: MARGIN_LEFT + 350,
  unitPriceRightX: MARGIN_LEFT + 430,
  lineTotalRightX: MARGIN_LEFT + CONTENT_WIDTH - 8,
};

function formatBdtAscii(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rounded < 0 ? `-BDT ${absFormatted}` : `BDT ${absFormatted}`;
}

function formatDateAscii(dateStr: string | null | undefined): string {
  if (!dateStr) return "TBD";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return toSafeAscii(dateStr) || "TBD";
  }
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const month = months[parsed.getUTCMonth()] ?? "Jan";
  const year = parsed.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function formatLabel(raw: string): string {
  return toSafeAscii(raw)
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function drawFooter(
  page: PdfPageBuilder,
  quoteNumber: string,
  pageNum: number,
  totalPages: number
): void {
  const footerY = 30;
  page.line(
    MARGIN_LEFT,
    footerY + 14,
    PAGE_WIDTH - MARGIN_RIGHT,
    footerY + 14,
    COLOR_BORDER,
    0.75
  );
  page.text(
    "Ontor Event Management | Banani, Dhaka 1213, Bangladesh | +880 1700-000000 | contact@ontorevents.com",
    MARGIN_LEFT,
    footerY,
    { fontSize: 7.5, color: COLOR_MUTED }
  );
  page.text(
    `${toSafeAscii(quoteNumber)} | Page ${pageNum} of ${totalPages}`,
    PAGE_WIDTH - MARGIN_RIGHT,
    footerY,
    { fontSize: 7.5, color: COLOR_MUTED, align: "right" }
  );
}

function drawHeaderBanner(
  page: PdfPageBuilder,
  quotation: StoredQuotation,
  isContinuation: boolean
): number {
  if (!isContinuation) {
    const bannerHeight = 86;
    const bannerY = PAGE_HEIGHT - bannerHeight;
    page.fillRect(0, bannerY, PAGE_WIDTH, bannerHeight, COLOR_NAVY);
    page.fillRect(0, bannerY - 4, PAGE_WIDTH, 4, COLOR_GOLD);

    page.text("ONTOR EVENT MANAGEMENT", MARGIN_LEFT, PAGE_HEIGHT - 34, {
      fontSize: 18,
      bold: true,
      color: COLOR_WHITE,
    });
    page.text(
      "Full-Service Event Planning | Banani, Dhaka 1213, Bangladesh",
      MARGIN_LEFT,
      PAGE_HEIGHT - 51,
      { fontSize: 9, color: COLOR_GOLD }
    );
    page.text(
      "Phone: +880 1700-000000  |  Email: contact@ontorevents.com  |  ontorevents.com",
      MARGIN_LEFT,
      PAGE_HEIGHT - 66,
      { fontSize: 8.5, color: COLOR_WHITE }
    );

    page.text("ITEMISED QUOTATION", PAGE_WIDTH - MARGIN_RIGHT, PAGE_HEIGHT - 36, {
      fontSize: 13,
      bold: true,
      color: COLOR_GOLD,
      align: "right",
    });
    page.text(
      `Status: ${formatLabel(quotation.status)}`,
      PAGE_WIDTH - MARGIN_RIGHT,
      PAGE_HEIGHT - 54,
      { fontSize: 9, color: COLOR_WHITE, align: "right" }
    );

    const metaTop = bannerY - 18;
    const metaHeight = 62;
    const metaBottom = metaTop - metaHeight;
    page.fillRect(MARGIN_LEFT, metaBottom, CONTENT_WIDTH, metaHeight, COLOR_IVORY);
    page.strokeRect(
      MARGIN_LEFT,
      metaBottom,
      CONTENT_WIDTH,
      metaHeight,
      COLOR_BORDER,
      0.75
    );

    const col1 = MARGIN_LEFT + 14;
    const col2 = MARGIN_LEFT + 150;
    const col3 = MARGIN_LEFT + 285;
    const col4 = MARGIN_LEFT + 400;

    page.text("QUOTE NUMBER", col1, metaTop - 17, {
      fontSize: 7.5,
      bold: true,
      color: COLOR_MUTED,
    });
    page.text("VERSION", col2, metaTop - 17, {
      fontSize: 7.5,
      bold: true,
      color: COLOR_MUTED,
    });
    page.text("VALID UNTIL", col3, metaTop - 17, {
      fontSize: 7.5,
      bold: true,
      color: COLOR_MUTED,
    });
    page.text("GUEST COUNT", col4, metaTop - 17, {
      fontSize: 7.5,
      bold: true,
      color: COLOR_MUTED,
    });

    page.text(quotation.quoteNumber, col1, metaTop - 32, {
      fontSize: 10.5,
      bold: true,
      color: COLOR_NAVY,
    });
    page.text(`v${quotation.version}`, col2, metaTop - 32, {
      fontSize: 10.5,
      bold: true,
      color: COLOR_NAVY,
    });
    page.text(formatDateAscii(quotation.validUntil), col3, metaTop - 32, {
      fontSize: 10.5,
      bold: true,
      color: COLOR_NAVY,
    });
    page.text(`${quotation.guestCount} guests`, col4, metaTop - 32, {
      fontSize: 10.5,
      bold: true,
      color: COLOR_NAVY,
    });

    const enquiryLine = quotation.enquiryRef
      ? `Enquiry Ref: ${quotation.enquiryRef}`
      : `Enquiry ID: ${quotation.enquiryId}`;
    page.text(
      `${enquiryLine}   |   Issued: ${formatDateAscii(quotation.createdAt)}   |   Currency: BDT (Bangladeshi Taka)`,
      col1,
      metaBottom + 10,
      { fontSize: 8, color: COLOR_MUTED }
    );

    return metaBottom - 20;
  }

  const barH = 44;
  const barY = PAGE_HEIGHT - barH;
  page.fillRect(0, barY, PAGE_WIDTH, barH, COLOR_NAVY);
  page.fillRect(0, barY - 3, PAGE_WIDTH, 3, COLOR_GOLD);
  page.text("ONTOR EVENT MANAGEMENT", MARGIN_LEFT, PAGE_HEIGHT - 27, {
    fontSize: 12,
    bold: true,
    color: COLOR_WHITE,
  });
  page.text(
    `Quotation ${quotation.quoteNumber} (v${quotation.version}) - Continued`,
    PAGE_WIDTH - MARGIN_RIGHT,
    PAGE_HEIGHT - 27,
    { fontSize: 9.5, color: COLOR_GOLD, align: "right" }
  );

  return barY - 22;
}

function drawTableHeader(page: PdfPageBuilder, topY: number): number {
  const rowH = 24;
  const y = topY - rowH;
  page.fillRect(MARGIN_LEFT, y, CONTENT_WIDTH, rowH, COLOR_NAVY);

  const textY = y + 8;
  page.text("CATEGORY", TABLE_COLS.categoryX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
  });
  page.text("DESCRIPTION", TABLE_COLS.descX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
  });
  page.text("UNIT", TABLE_COLS.unitX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
  });
  page.text("QTY", TABLE_COLS.qtyRightX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
    align: "right",
  });
  page.text("UNIT PRICE", TABLE_COLS.unitPriceRightX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
    align: "right",
  });
  page.text("LINE TOTAL", TABLE_COLS.lineTotalRightX, textY, {
    fontSize: 8,
    bold: true,
    color: COLOR_WHITE,
    align: "right",
  });

  return y;
}

function drawTableRow(
  page: PdfPageBuilder,
  item: StoredQuotationItem,
  guestCount: number,
  topY: number,
  rowIndex: number
): number {
  const titleBase = toSafeAscii(item.titleEn) || "Event Service Item";
  const titleText = item.isOptional ? `${titleBase} (Optional)` : titleBase;
  const descLines = wrapText(titleText, TABLE_COLS.descWidth, 8.5, false);
  const categoryLines = wrapText(formatLabel(item.category), 82, 8, true);
  const maxLines = Math.max(descLines.length, categoryLines.length, 1);

  const lineHeight = 11.5;
  const rowH = Math.max(24, maxLines * lineHeight + 10);
  const bottomY = topY - rowH;

  if (rowIndex % 2 === 1) {
    page.fillRect(MARGIN_LEFT, bottomY, CONTENT_WIDTH, rowH, COLOR_ROW_ALT);
  }
  page.line(
    MARGIN_LEFT,
    bottomY,
    MARGIN_LEFT + CONTENT_WIDTH,
    bottomY,
    COLOR_BORDER,
    0.5
  );

  const startTextY = topY - 14;

  categoryLines.forEach((line, idx) => {
    page.text(line, TABLE_COLS.categoryX, startTextY - idx * lineHeight, {
      fontSize: 8,
      bold: true,
      color: COLOR_TEAL,
    });
  });

  descLines.forEach((line, idx) => {
    page.text(line, TABLE_COLS.descX, startTextY - idx * lineHeight, {
      fontSize: 8.5,
      color: item.isOptional ? COLOR_MUTED : COLOR_NAVY,
    });
  });

  const unitLabel =
    item.pricingUnit === "PER_GUEST"
      ? "Per Guest"
      : item.pricingUnit === "PER_DAY"
        ? "Per Day"
        : "Fixed";

  const qtyText =
    item.pricingUnit === "PER_GUEST"
      ? `${guestCount} x ${item.quantity}`
      : String(item.quantity);

  page.text(unitLabel, TABLE_COLS.unitX, startTextY, {
    fontSize: 8,
    color: COLOR_MUTED,
  });
  page.text(qtyText, TABLE_COLS.qtyRightX, startTextY, {
    fontSize: 8.5,
    color: COLOR_NAVY,
    align: "right",
  });
  page.text(
    formatBdtAscii(item.unitPriceBdt),
    TABLE_COLS.unitPriceRightX,
    startTextY,
    { fontSize: 8.5, color: COLOR_NAVY, align: "right" }
  );
  page.text(
    formatBdtAscii(item.lineTotalBdt),
    TABLE_COLS.lineTotalRightX,
    startTextY,
    { fontSize: 8.5, bold: true, color: COLOR_NAVY, align: "right" }
  );

  return bottomY;
}

function drawFinancialSummaryBox(
  page: PdfPageBuilder,
  quotation: StoredQuotation,
  blockTopY: number
): void {
  const summaryWidth = 226;
  const summaryX = PAGE_WIDTH - MARGIN_RIGHT - summaryWidth;
  const summaryRows: Array<{
    label: string;
    value: string;
    bold?: boolean;
    color?: RgbColor;
  }> = [
    { label: "Subtotal", value: formatBdtAscii(quotation.subtotalBdt) },
    {
      label: "Discount",
      value:
        quotation.discountBdt > 0
          ? `-${formatBdtAscii(quotation.discountBdt)}`
          : formatBdtAscii(0),
      color: quotation.discountBdt > 0 ? COLOR_TEAL : COLOR_MUTED,
    },
    {
      label: "Service Charge",
      value: formatBdtAscii(quotation.serviceChargeBdt),
    },
    { label: "VAT", value: formatBdtAscii(quotation.vatBdt) },
  ];

  const summaryBoxH = 148;
  const summaryBottomY = blockTopY - summaryBoxH;
  page.fillRect(summaryX, summaryBottomY, summaryWidth, summaryBoxH, COLOR_IVORY);
  page.strokeRect(
    summaryX,
    summaryBottomY,
    summaryWidth,
    summaryBoxH,
    COLOR_BORDER,
    0.75
  );

  let sy = blockTopY - 18;
  for (const row of summaryRows) {
    page.text(row.label, summaryX + 12, sy, {
      fontSize: 8.5,
      color: row.color ?? COLOR_MUTED,
    });
    page.text(row.value, summaryX + summaryWidth - 12, sy, {
      fontSize: 8.5,
      bold: true,
      color: row.color ?? COLOR_NAVY,
      align: "right",
    });
    sy -= 17;
  }

  page.line(
    summaryX + 10,
    sy + 6,
    summaryX + summaryWidth - 10,
    sy + 6,
    COLOR_NAVY,
    0.9
  );
  sy -= 8;

  page.text("GRAND TOTAL (BDT)", summaryX + 12, sy, {
    fontSize: 9.5,
    bold: true,
    color: COLOR_NAVY,
  });
  page.text(
    formatBdtAscii(quotation.grandTotalBdt),
    summaryX + summaryWidth - 12,
    sy,
    {
      fontSize: 10.5,
      bold: true,
      color: COLOR_NAVY,
      align: "right",
    }
  );
  sy -= 26;

  page.fillRect(summaryX + 8, sy - 6, summaryWidth - 16, 24, COLOR_TEAL);
  page.text("Advance Required", summaryX + 14, sy + 2, {
    fontSize: 8.5,
    bold: true,
    color: COLOR_WHITE,
  });
  page.text(
    formatBdtAscii(quotation.advanceRequiredBdt),
    summaryX + summaryWidth - 14,
    sy + 2,
    {
      fontSize: 9.5,
      bold: true,
      color: COLOR_GOLD,
      align: "right",
    }
  );
}

function drawTermsAndDisclaimerBox(
  page: PdfPageBuilder,
  blockTopY: number,
  leftColWidth: number,
  boxHeight: number,
  termsLines: string[],
  disclaimerLines: string[]
): void {
  const leftBottomY = blockTopY - boxHeight;
  page.fillRect(MARGIN_LEFT, leftBottomY, leftColWidth, boxHeight, COLOR_WHITE);
  page.strokeRect(
    MARGIN_LEFT,
    leftBottomY,
    leftColWidth,
    boxHeight,
    COLOR_BORDER,
    0.75
  );

  let ly = blockTopY - 16;
  page.text("TERMS & PAYMENT SCHEDULE", MARGIN_LEFT + 10, ly, {
    fontSize: 8,
    bold: true,
    color: COLOR_NAVY,
  });
  ly -= 13;

  for (const line of termsLines) {
    page.text(line, MARGIN_LEFT + 10, ly, {
      fontSize: 8,
      color: COLOR_NAVY,
    });
    ly -= 10.5;
  }

  ly -= 6;
  page.text("DISCLAIMER & CANCELLATION POLICY", MARGIN_LEFT + 10, ly, {
    fontSize: 7.5,
    bold: true,
    color: COLOR_TEAL,
  });
  ly -= 11;

  for (const line of disclaimerLines) {
    page.text(line, MARGIN_LEFT + 10, ly, {
      fontSize: 7.5,
      color: COLOR_MUTED,
    });
    ly -= 9.8;
  }
}

export function generateQuotationPdf(quotation: StoredQuotation): Uint8Array {
  const pages: PdfPageBuilder[] = [];
  let page = new PdfPageBuilder();
  pages.push(page);

  let y = drawHeaderBanner(page, quotation, false);

  page.text("ITEMISED BREAKDOWN", MARGIN_LEFT, y, {
    fontSize: 9.5,
    bold: true,
    color: COLOR_TEAL,
  });
  y -= 10;

  y = drawTableHeader(page, y);

  const sortedItems = [...(quotation.items ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const minTableBottomY = 90;

  if (sortedItems.length === 0) {
    const emptyH = 28;
    page.fillRect(MARGIN_LEFT, y - emptyH, CONTENT_WIDTH, emptyH, COLOR_ROW_ALT);
    page.text("No line items listed on this quotation.", MARGIN_LEFT + 10, y - 18, {
      fontSize: 8.5,
      color: COLOR_MUTED,
    });
    y -= emptyH;
  } else {
    sortedItems.forEach((item, idx) => {
      const titleText = item.isOptional
        ? `${toSafeAscii(item.titleEn)} (Optional)`
        : toSafeAscii(item.titleEn);
      const estLines = Math.max(
        wrapText(titleText, TABLE_COLS.descWidth, 8.5, false).length,
        wrapText(formatLabel(item.category), 82, 8, true).length,
        1
      );
      const estRowH = Math.max(24, estLines * 11.5 + 10);

      if (y - estRowH < minTableBottomY) {
        page = new PdfPageBuilder();
        pages.push(page);
        y = drawHeaderBanner(page, quotation, true);
        y = drawTableHeader(page, y);
      }

      y = drawTableRow(page, item, quotation.guestCount, y, idx);
    });
  }

  page.line(MARGIN_LEFT, y, MARGIN_LEFT + CONTENT_WIDTH, y, COLOR_NAVY, 1);
  y -= 18;

  const termsText =
    toSafeAscii(quotation.termsNotes) ||
    "30% advance payment confirms event date, stage fabrication, and vendor allocation. Remaining balance is due 7 days prior to the event.";
  const disclaimerText =
    "Payment & Cancellation Disclaimer: Venue preferences are not confirmed reservations until Ontor Event Management receives team review approval and verified advance payment. Cancellations made within 14 days of the event date may forfeit committed vendor deposits. All amounts are quoted in Bangladeshi Taka (BDT).";

  const leftColWidth = 270;
  const termsLines = wrapText(termsText, leftColWidth - 16, 8, false);
  const disclaimerLines = wrapText(disclaimerText, leftColWidth - 16, 7.5, false);

  const summaryBlockHeight = Math.max(
    158,
    46 + termsLines.length * 10.5 + 16 + disclaimerLines.length * 10
  );

  if (y - summaryBlockHeight < 58) {
    page = new PdfPageBuilder();
    pages.push(page);
    y = drawHeaderBanner(page, quotation, true);
  }

  drawFinancialSummaryBox(page, quotation, y);
  drawTermsAndDisclaimerBox(
    page,
    y,
    leftColWidth,
    summaryBlockHeight - 6,
    termsLines,
    disclaimerLines
  );

  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    drawFooter(p, quotation.quoteNumber, idx + 1, totalPages);
  });

  const streams = pages.map((p) => p.buildStream());
  return assemblePdfBinary(streams, {
    title: `Quotation ${quotation.quoteNumber} - Ontor Event Management`,
    author: "Ontor Event Management",
    subject: "Itemised Event Quotation BDT",
    creator: "Ontor Event Management",
  });
}
