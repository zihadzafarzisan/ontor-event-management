import { z } from "zod";
import { canAccessResource } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import {
  normalizeRsvpStatus,
  parseGuestsCsv,
  type CsvParseError,
  type ParsedGuestRow,
} from "@/server/guests/csv-parser";
import { fail, ok, validationFail } from "@/server/http/response";
import { findBookingById } from "@/server/repositories/bookings-payments.repo";
import { bulkImportGuests } from "@/server/repositories/rsvp.repo";

const MAX_IMPORT_ROWS = 2000;
const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rawRowInputSchema = z.object({
  fullName: z.string().optional(),
  name: z.string().optional(),
  guest: z.string().optional(),
  phone: z.string().optional().nullable(),
  mobile: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  tableNo: z.string().optional().nullable(),
  table: z.string().optional().nullable(),
  dietaryNotes: z.string().optional().nullable(),
  diet: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  rsvpStatus: z.string().optional().nullable(),
  status: z.string().optional().nullable(),
});

const importPayloadSchema = z
  .object({
    csvText: z.string().optional(),
    rows: z
      .array(rawRowInputSchema)
      .max(MAX_IMPORT_ROWS, `Maximum ${MAX_IMPORT_ROWS} rows allowed per import.`)
      .optional(),
  })
  .refine(
    (data) =>
      (typeof data.csvText === "string" && data.csvText.trim().length > 0) ||
      Array.isArray(data.rows),
    {
      message: "Provide either non-empty csvText or a rows array.",
    }
  );

function normalizeRowInputs(
  inputRows: Array<z.infer<typeof rawRowInputSchema>>
): { rows: ParsedGuestRow[]; errors: CsvParseError[] } {
  const validRows: ParsedGuestRow[] = [];
  const errors: CsvParseError[] = [];

  inputRows.forEach((raw, idx) => {
    const rowNumber = idx + 1;
    const fullName = (raw.fullName ?? raw.name ?? raw.guest ?? "").trim();

    if (!fullName) {
      errors.push({ row: rowNumber, message: "Missing required fullName." });
      return;
    }
    if (fullName.length < 2) {
      errors.push({
        row: rowNumber,
        message: "fullName must be at least 2 characters.",
      });
      return;
    }
    if (fullName.length > 120) {
      errors.push({
        row: rowNumber,
        message: "fullName must not exceed 120 characters.",
      });
      return;
    }

    const rawEmail = (raw.email ?? "").trim().toLowerCase();
    if (rawEmail && !BASIC_EMAIL_REGEX.test(rawEmail)) {
      errors.push({
        row: rowNumber,
        message: `Invalid email address "${raw.email}".`,
      });
      return;
    }

    const phone = (raw.phone ?? raw.mobile ?? "").trim().slice(0, 40);
    const whatsapp = (raw.whatsapp ?? "").trim().slice(0, 40);
    const tableNo = (raw.tableNo ?? raw.table ?? "").trim().slice(0, 40);
    const dietaryNotes = (raw.dietaryNotes ?? raw.diet ?? raw.notes ?? "")
      .trim()
      .slice(0, 300);
    const rsvpStatus = normalizeRsvpStatus(raw.rsvpStatus ?? raw.status);

    validRows.push({
      fullName,
      rsvpStatus,
      ...(phone ? { phone } : {}),
      ...(rawEmail ? { email: rawEmail } : {}),
      ...(whatsapp ? { whatsapp } : {}),
      ...(tableNo ? { tableNo } : {}),
      ...(dietaryNotes ? { dietaryNotes } : {}),
    });
  });

  return { rows: validRows, errors };
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromCookies();
  if (!session) {
    return fail("UNAUTHORIZED", "Authentication required.", 401);
  }

  const { id } = await context.params;
  const booking = await findBookingById(id);
  if (!booking) {
    return fail("NOT_FOUND", "Booking not found.", 404);
  }

  if (!canAccessResource(session, booking.userId)) {
    return fail(
      "FORBIDDEN",
      "You do not have permission to import guests for this booking.",
      403
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsedPayload = importPayloadSchema.safeParse(body);
  if (!parsedPayload.success) {
    return validationFail(parsedPayload.error);
  }

  let validRows: ParsedGuestRow[] = [];
  let errors: CsvParseError[] = [];
  let truncated = false;

  if (
    typeof parsedPayload.data.csvText === "string" &&
    parsedPayload.data.csvText.trim().length > 0
  ) {
    const csvResult = parseGuestsCsv(parsedPayload.data.csvText, MAX_IMPORT_ROWS);
    validRows = csvResult.rows;
    errors = csvResult.errors;
    truncated = csvResult.truncated;
  } else if (parsedPayload.data.rows) {
    const normalized = normalizeRowInputs(parsedPayload.data.rows);
    validRows = normalized.rows;
    errors = normalized.errors;
  }

  if (validRows.length === 0) {
    return fail(
      "VALIDATION_ERROR",
      errors[0]?.message || "No valid guest rows found to import.",
      422,
      errors.map((err) => ({
        field: `row.${err.row}`,
        message: err.message,
      }))
    );
  }

  const result = await bulkImportGuests(booking.id, validRows);

  return ok(
    {
      importedCount: result.importedCount,
      errors,
      guests: result.guests,
      truncated,
    },
    201
  );
}
