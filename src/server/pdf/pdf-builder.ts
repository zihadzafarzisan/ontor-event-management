export const PAGE_WIDTH = 595;
export const PAGE_HEIGHT = 842;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PdfTextOptions {
  fontSize?: number;
  bold?: boolean;
  color?: RgbColor;
  align?: "left" | "right";
}

export interface PdfDocumentMetadata {
  title: string;
  author: string;
  subject: string;
  creator: string;
}

const DEFAULT_TEXT_COLOR: RgbColor = { r: 0.063, g: 0.141, b: 0.227 };

/**
 * Normalizes Unicode text into printable ASCII for PDF Type1 Base-14 fonts.
 */
export function toSafeAscii(input: string | null | undefined): string {
  if (!input) return "";
  return input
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
}

/**
 * Escapes characters with special meaning inside PDF literal strings.
 */
export function escapePdfString(raw: string): string {
  const safe = toSafeAscii(raw);
  return safe
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/**
 * Estimates Helvetica text width in points for wrapping and right alignment.
 */
export function estimateTextWidth(
  text: string,
  fontSize: number,
  bold = false
): number {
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

export function wrapText(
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
        // Hard break long single tokens that exceed maxWidth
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

export function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

export class PdfPageBuilder {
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
    options: PdfTextOptions = {}
  ): void {
    const fontSize = options.fontSize ?? 10;
    const bold = options.bold ?? false;
    const color = options.color ?? DEFAULT_TEXT_COLOR;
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

export function assemblePdfBinary(
  pageStreams: string[],
  metadata: PdfDocumentMetadata,
  pageWidth = PAGE_WIDTH,
  pageHeight = PAGE_HEIGHT
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;

  const pushAscii = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  };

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

  addObject("<< /Type /Catalog /Pages 2 0 R >>");
  addObject(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>`
  );
  addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
  );
  addObject(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
  );

  for (let i = 0; i < pageCount; i++) {
    const stream = pageStreams[i];
    const streamLength = encoder.encode(stream).length;
    const contentId = addObject(
      `<< /Length ${streamLength} >>\nstream\n${stream}endstream`
    );
    addObject(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
  }

  const safeTitle = escapePdfString(metadata.title);
  const safeAuthor = escapePdfString(metadata.author);
  const safeSubject = escapePdfString(metadata.subject);
  const safeCreator = escapePdfString(metadata.creator);
  const infoId = addObject(
    `<< /Title (${safeTitle}) /Author (${safeAuthor}) /Subject (${safeSubject}) /Creator (${safeCreator}) >>`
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
