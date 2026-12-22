export type GuestRsvpStatus = "INVITED" | "ATTENDING" | "DECLINED" | "MAYBE";

export interface ParsedGuestRow {
  fullName: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  tableNo?: string;
  dietaryNotes?: string;
  rsvpStatus: GuestRsvpStatus;
}

export interface CsvParseError {
  row: number;
  message: string;
}

export interface ParseGuestsCsvResult {
  rows: ParsedGuestRow[];
  errors: CsvParseError[];
  truncated: boolean;
}

type CanonicalField =
  | "fullName"
  | "phone"
  | "email"
  | "whatsapp"
  | "tableNo"
  | "dietaryNotes"
  | "rsvpStatus";

const HEADER_ALIAS_MAP: Record<string, CanonicalField> = {
  fullname: "fullName",
  name: "fullName",
  guest: "fullName",
  guestname: "fullName",
  attendee: "fullName",
  phone: "phone",
  mobile: "phone",
  phonenumber: "phone",
  mobilenumber: "phone",
  contact: "phone",
  contactphone: "phone",
  email: "email",
  emailaddress: "email",
  mail: "email",
  whatsapp: "whatsapp",
  whatsappnumber: "whatsapp",
  whatsappno: "whatsapp",
  wa: "whatsapp",
  tableno: "tableNo",
  table: "tableNo",
  tablenumber: "tableNo",
  seat: "tableNo",
  seating: "tableNo",
  dietarynotes: "dietaryNotes",
  dietary: "dietaryNotes",
  diet: "dietaryNotes",
  notes: "dietaryNotes",
  note: "dietaryNotes",
  dietnotes: "dietaryNotes",
  rsvpstatus: "rsvpStatus",
  status: "rsvpStatus",
  rsvp: "rsvpStatus",
  attendance: "rsvpStatus",
};

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeHeaderKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function normalizeRsvpStatus(raw?: string | null): GuestRsvpStatus {
  const cleaned = (raw ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  if (!cleaned) return "INVITED";

  if (
    cleaned === "ATTENDING" ||
    cleaned === "YES" ||
    cleaned === "CONFIRMED" ||
    cleaned === "GOING" ||
    cleaned === "ACCEPTED" ||
    cleaned === "ACCEPT"
  ) {
    return "ATTENDING";
  }

  if (
    cleaned === "DECLINED" ||
    cleaned === "NO" ||
    cleaned === "NOT_ATTENDING" ||
    cleaned === "REGRET" ||
    cleaned === "UNABLE" ||
    cleaned === "CANCELLED"
  ) {
    return "DECLINED";
  }

  if (
    cleaned === "MAYBE" ||
    cleaned === "TENTATIVE" ||
    cleaned === "UNSURE"
  ) {
    return "MAYBE";
  }

  if (cleaned === "INVITED" || cleaned === "PENDING") {
    return "INVITED";
  }

  return "INVITED";
}

interface RawCsvRecord {
  rowNumber: number;
  fields: string[];
}

/**
 * Pure RFC-4180-aware CSV tokenizer supporting quoted fields with commas,
 * escaped double quotes (""), embedded newlines inside quotes, and CRLF/LF/CR endings.
 */
function parseCsvRecords(input: string): RawCsvRecord[] {
  const text = input.startsWith("\uFEFF") ? input.slice(1) : input;
  const records: RawCsvRecord[] = [];

  let fields: string[] = [];
  let field = "";
  let inQuotes = false;
  let fieldStart = true;
  let currentRowNumber = 1;
  let recordStartRow = 1;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\n") {
          currentRowNumber += 1;
        } else if (ch === "\r") {
          if (text[i + 1] === "\n") {
            field += "\r\n";
            i += 1;
            currentRowNumber += 1;
            continue;
          }
          currentRowNumber += 1;
        }
        field += ch;
      }
      continue;
    }

    if (fieldStart && ch === '"') {
      inQuotes = true;
      fieldStart = false;
      continue;
    }

    if (ch === ",") {
      fields.push(field);
      field = "";
      fieldStart = true;
      continue;
    }

    if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      fields.push(field);
      records.push({ rowNumber: recordStartRow, fields });
      fields = [];
      field = "";
      fieldStart = true;
      currentRowNumber += 1;
      recordStartRow = currentRowNumber;
      continue;
    }

    field += ch;
    fieldStart = false;
  }

  if (field.length > 0 || fields.length > 0) {
    fields.push(field);
    records.push({ rowNumber: recordStartRow, fields });
  }

  return records;
}

function isBlankRecord(fields: string[]): boolean {
  return fields.every((cell) => cell.trim() === "");
}

export function parseGuestsCsv(
  csvText: string,
  maxRows = 2000
): ParseGuestsCsvResult {
  const safeMaxRows = Math.max(1, Math.min(Math.floor(maxRows), 2000));

  if (!csvText || !csvText.trim()) {
    return {
      rows: [],
      errors: [{ row: 1, message: "CSV input is empty." }],
      truncated: false,
    };
  }

  const allRecords = parseCsvRecords(csvText).filter(
    (rec) => !isBlankRecord(rec.fields)
  );

  if (allRecords.length === 0) {
    return {
      rows: [],
      errors: [{ row: 1, message: "CSV input is empty." }],
      truncated: false,
    };
  }

  const headerRecord = allRecords[0];
  const columnMap = new Map<number, CanonicalField>();
  let hasFullNameColumn = false;

  headerRecord.fields.forEach((rawHeader, index) => {
    const key = normalizeHeaderKey(rawHeader);
    const mapped = HEADER_ALIAS_MAP[key];
    if (mapped) {
      columnMap.set(index, mapped);
      if (mapped === "fullName") {
        hasFullNameColumn = true;
      }
    }
  });

  if (!hasFullNameColumn) {
    return {
      rows: [],
      errors: [
        {
          row: headerRecord.rowNumber,
          message:
            "Missing required guest name column (accepted headers: fullName, name, guest).",
        },
      ],
      truncated: false,
    };
  }

  const dataRecords = allRecords.slice(1);
  if (dataRecords.length === 0) {
    return {
      rows: [],
      errors: [
        {
          row: headerRecord.rowNumber,
          message: "CSV contains a header row but no guest records.",
        },
      ],
      truncated: false,
    };
  }

  const truncated = dataRecords.length > safeMaxRows;
  const boundedRecords = truncated
    ? dataRecords.slice(0, safeMaxRows)
    : dataRecords;

  const rows: ParsedGuestRow[] = [];
  const errors: CsvParseError[] = [];

  for (const record of boundedRecords) {
    const rawValues: Partial<Record<CanonicalField, string>> = {};

    columnMap.forEach((fieldName, colIndex) => {
      const value = (record.fields[colIndex] ?? "").trim();
      if (value && !rawValues[fieldName]) {
        rawValues[fieldName] = value;
      }
    });

    const fullName = rawValues.fullName ?? "";
    if (!fullName) {
      errors.push({
        row: record.rowNumber,
        message: "Missing required fullName.",
      });
      continue;
    }

    if (fullName.length < 2) {
      errors.push({
        row: record.rowNumber,
        message: "fullName must be at least 2 characters.",
      });
      continue;
    }

    if (fullName.length > 120) {
      errors.push({
        row: record.rowNumber,
        message: "fullName must not exceed 120 characters.",
      });
      continue;
    }

    const email = rawValues.email ? rawValues.email.toLowerCase() : undefined;
    if (email && !BASIC_EMAIL_REGEX.test(email)) {
      errors.push({
        row: record.rowNumber,
        message: `Invalid email address "${rawValues.email}".`,
      });
      continue;
    }

    const phone = rawValues.phone ? rawValues.phone.slice(0, 40) : undefined;
    const whatsapp = rawValues.whatsapp
      ? rawValues.whatsapp.slice(0, 40)
      : undefined;
    const tableNo = rawValues.tableNo
      ? rawValues.tableNo.slice(0, 40)
      : undefined;
    const dietaryNotes = rawValues.dietaryNotes
      ? rawValues.dietaryNotes.slice(0, 300)
      : undefined;
    const rsvpStatus = normalizeRsvpStatus(rawValues.rsvpStatus);

    const parsedRow: ParsedGuestRow = {
      fullName,
      rsvpStatus,
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      ...(whatsapp ? { whatsapp } : {}),
      ...(tableNo ? { tableNo } : {}),
      ...(dietaryNotes ? { dietaryNotes } : {}),
    };

    rows.push(parsedRow);
  }

  return {
    rows,
    errors,
    truncated,
  };
}
