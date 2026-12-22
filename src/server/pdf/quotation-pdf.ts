import type { StoredQuotation, StoredQuotationItem } from "@/server/repositories/types";

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN_LEFT = 42;
const MARGIN_RIGHT = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT;

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const COLOR_NAVY: RgbColor = { r: 0.063, g: 0.141, b: 0.227 };
const COLOR_GOLD: RgbColor = { r: 0.831, g: 0.706, b: 0.459 };
const COLOR_TEAL: RgbColor = { r: 0.09, g: 0.42, b: 0.408 };
const COLOR_IVORY: RgbColor = { r: 0.969, g: 0.961, b: 0.941 };
const COLOR_BORDER: RgbColor = { r: 0.878, g: 0.871, b: 0.847 };
const COLOR_MUTED: RgbColor = { r: 0.32, g: 0.37, b: 0.44 };
const COLOR_WHITE: RgbColor = { r: 1, g: 1, b: 1 };
const COLOR_ROW_ALT: RgbColor = { r: 0.985, g: 0.982, b: 0.974 };

/**
 * Normalizes any Unicode text into safe printable ASCII for PDF Type1 Base-14 fonts.
 */
function toSafeAscii(input: string | null | undefined): string {
  if (!input) return "";
  const replaced = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00D7/g, "x")
    .replace(/\u00B7|\u2022/g, "|")
    .replace(/\u09F3/g, "BDT ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return replaced;
}

/**
 * Escapes characters with special meaning inside PDF literal strings.
 */
function escapePdfString(raw: string): string {
  const safe = toSafeAscii(raw);
  return safe
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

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

/**
 * Estimates Helvetica text width in points for clean wrapping and right alignment.
 */
function estimateTextWidth(text: string, fontSize: number, bold = false): number {
  const safe = toSafeAscii(text);
  let units = 0;
  for (let i = 0; i < safe.length; i++) {
    const ch = safe[i];
    if ("ilI1.,:;|!'` ".includes(ch)) {
      units += 0.28;
    } else if ("fjrt()-[]/\\".includes(ch)) {
      units += 0.35;
    } else if ("mwMW@#%&".includes(ch)) {
      units += 0.84;
    } else if (ch >= "A" && ch <= "Z") {
      units += 0.67;
    } else if (ch >= "0" && ch <= "9") {
      units += 0.56;
    } else {
      units += 0.54;
    }
  }
  return units * fontSize * (bold ? 1.05 : 1);
}

function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  bold = false
): string[] {
  const safe = toSafeAscii(text);
  if (!safe) return [""];

  const words = safe.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, bold) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      if (estimateTextWidth(word, fontSize, bold) <= maxWidth) {
        current = word;
      } else {
        // Hard break very long single tokens
        let chunk = "";
        for (const ch of word) {
          if (estimateTextWidth(chunk + ch, fontSize, bold) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      }
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines.length > 0 ? lines : [""];
}

function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

class PdfPageBuilder {
  private ops: string[] = [];

  fillRect(x: number, y: number, w: number, h: number, color: RgbColor): void {
    this.ops.push(
      `${color.r.toFixed(3)} ${color.g.toFixed(3)} ${color.b.toFixed(3)} rg`,
      `${fmtNum(x)} ${fmtNum(y)} ${fmtNum(w)} ${fmtNum(h)} re f`
    );
  }

  strokeRect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: RgbColor,
    lineWidth = 0.75
  ): void {
    this.ops.push(
      `${fmtNum(lineWidth)} w`,
      `${color.r.toFixed(3)} ${color.g.toFixed(3)} ${color.b.toFixed(3)} RG`,
      `${fmtNum(x)} ${fmtNum(y)} ${fmtNum(w)} ${fmtNum(h)} re S`
    );
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: RgbColor,
    lineWidth = 0.75
  ): void {
    this.ops.push(
      `${fmtNum(lineWidth)} w`,
      `${color.r.toFixed(3)} ${color.g.toFixed(3)} ${color.b.toFixed(3)} RG`,
      `${fmtNum(x1)} ${fmtNum(y1)} m ${fmtNum(x2)} ${fmtNum(y2)} l S`
    );
  }

  text(
    text: string,
    x: number,
    y: number,
    options: {
      fontSize?: number;
      bold?: boolean;
      color?: RgbColor;
      align?: "left" | "right";
    } = {}
  ): void {
    const fontSize = options.fontSize ?? 10;
    const bold = options.bold ?? false;
    const color = options.color ?? COLOR_NAVY;
    const align = options.align ?? "left";
    const safe = toSafeAscii(text);
    const drawX =
      align === "right"
        ? x - estimateTextWidth(safe, fontSize, bold)
        : x;

    this.ops.push(
      "BT",
      `${bold ? "/F2" : "/F1"} ${fmtNum(fontSize)} Tf`,
      `${color.r.toFixed(3)} ${color.g.toFixed(3)} ${color.b.toFixed(3)} rg`,
      `1 0 0 1 ${fmtNum(drawX)} ${fmtNum(y)} Tm`,
      `(${escapePdfString(safe)}) Tj`,
      "ET"
    );
  }

  buildStream(): string {
    return this.ops.join("\n") + "\n";
  }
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
    // Full top navy banner
    const bannerHeight = 86;
    const bannerY = PAGE_HEIGHT - bannerHeight;
    page.fillRect(0, bannerY, PAGE_WIDTH, bannerHeight, COLOR_NAVY);
    // Gold accent stripe under header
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

    // Metadata box
    const metaTop = bannerY - 18;
    const metaHeight = 62;
    const metaBottom = metaTop - metaHeight;
    page.fillRect(MARGIN_LEFT, metaBottom, CONTENT_WIDTH, metaHeight, COLOR_IVORY);
    page.strokeRect(MARGIN_LEFT, metaBottom, CONTENT_WIDTH, metaHeight, COLOR_BORDER, 0.75);

    const col1 = MARGIN_LEFT + 14;
    const col2 = MARGIN_LEFT + 150;
    const col3 = MARGIN_LEFT + 285;
    const col4 = MARGIN_LEFT + 400;

    // Row 1 labels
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

    // Row 1 values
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

    // Row 2 secondary metadata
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

  // Compact continuation header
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

const TABLE_COLS = {
  categoryX: MARGIN_LEFT + 8,
  descX: MARGIN_LEFT + 96,
  descWidth: 162,
  unitX: MARGIN_LEFT + 266,
  qtyRightX: MARGIN_LEFT + 350,
  unitPriceRightX: MARGIN_LEFT + 430,
  lineTotalRightX: MARGIN_LEFT + CONTENT_WIDTH - 8,
};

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

function assemblePdfBinary(pageStreams: string[], quoteNumber: string): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushAscii = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  };

  // PDF 1.4 header
  pushAscii("%PDF-1.4\n");

  const objectOffsets: number[] = [];
  const addObject = (body: string): number => {
    const objNum = objectOffsets.length + 1;
    objectOffsets.push(offset);
    pushAscii(`${objNum} 0 obj\n${body}\nendobj\n`);
    return objNum;
  };

  const pageCount = pageStreams.length;
  // Reserve fixed IDs:
  // 1 = Catalog, 2 = Pages, 3 = Helvetica, 4 = Helvetica-Bold
  // For each page i (0..pageCount-1):
  //   contentId = 5 + i*2
  //   pageId    = 6 + i*2
  // infoId = 5 + pageCount*2
  const pageIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageIds.push(6 + i * 2);
  }

  // Object 1: Catalog
  addObject("<< /Type /Catalog /Pages 2 0 R >>");

  // Object 2: Pages
  addObject(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>`
  );

  // Object 3: Regular Font
  addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
  );

  // Object 4: Bold Font
  addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
  );

  // Content + Page objects
  for (let i = 0; i < pageCount; i++) {
    const stream = pageStreams[i];
    const streamLength = encoder.encode(stream).length;
    const contentId = addObject(
      `<< /Length ${streamLength} >>\nstream\n${stream}endstream`
    );
    addObject(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
  }

  // Info dictionary
  const safeTitle = escapePdfString(`Quotation ${quoteNumber} - Ontor Event Management`);
  const infoId = addObject(
    `<< /Title (${safeTitle}) /Author (Ontor Event Management) /Subject (Itemised Event Quotation BDT) /Creator (Ontor Event Management) >>`
  );

  const xrefOffset = offset;
  const totalObjects = objectOffsets.length + 1;

  pushAscii(`xref\n0 ${totalObjects}\n`);
  pushAscii("0000000000 65535 f \n");
  for (const objOff of objectOffsets) {
    pushAscii(`${String(objOff).padStart(10, "0")} 00000 n \n`);
  }

  pushAscii(
    `trailer\n<< /Size ${totalObjects} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const output = new Uint8Array(offset);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export function generateQuotationPdf(quotation: StoredQuotation): Uint8Array {
  const pages: PdfPageBuilder[] = [];
  let page = new PdfPageBuilder();
  pages.push(page);

  let y = drawHeaderBanner(page, quotation, false);

  // Section heading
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

  // Outer border line under table
  page.line(MARGIN_LEFT, y, MARGIN_LEFT + CONTENT_WIDTH, y, COLOR_NAVY, 1);
  y -= 18;

  // Prepare disclaimer / terms text to determine required height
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

  const blockTopY = y;

  // Right column: Financial Summary Box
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

  // Divider above Grand Total
  page.line(
    summaryX + 10,
    sy + 6,
    summaryX + summaryWidth - 10,
    sy + 6,
    COLOR_NAVY,
    0.9
  );
  sy -= 8;

  // Grand Total row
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

  // Advance Required highlight strip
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

  // Left column: Terms & Payment / Cancellation Disclaimer
  const leftBoxH = summaryBlockHeight - 6;
  const leftBottomY = blockTopY - leftBoxH;
  page.fillRect(MARGIN_LEFT, leftBottomY, leftColWidth, leftBoxH, COLOR_WHITE);
  page.strokeRect(
    MARGIN_LEFT,
    leftBottomY,
    leftColWidth,
    leftBoxH,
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

  // Draw footers across all pages
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    drawFooter(p, quotation.quoteNumber, idx + 1, totalPages);
  });

  const streams = pages.map((p) => p.buildStream());
  return assemblePdfBinary(streams, quotation.quoteNumber);
}
