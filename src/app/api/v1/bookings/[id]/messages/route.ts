import { z } from "zod";
import { canAccessResource, hasMinRole } from "@/server/auth/rbac";
import { getSessionFromCookies } from "@/server/auth/session";
import { fail, ok, validationFail } from "@/server/http/response";
import { sendWhatsAppTemplate } from "@/server/notifications/whatsapp";
import { findBookingById } from "@/server/repositories/bookings-payments.repo";
import {
  createBookingMessage,
  listBookingMessages,
} from "@/server/repositories/messages.repo";
import { findUserById } from "@/server/repositories/users.repo";

const safeAttachmentUrlSchema = z
  .string()
  .trim()
  .max(500, "Attachment URL is too long.")
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Attachment URL must start with http://, https://, or /." }
  );

const createMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(2000, "Message must be 2000 characters or fewer."),
  attachmentLabel: z
    .string()
    .trim()
    .max(160, "Attachment label is too long.")
    .optional()
    .nullable(),
  attachmentUrl: safeAttachmentUrlSchema.optional().nullable(),
  notifyWhatsApp: z.boolean().optional().default(false),
});

export async function GET(
  _req: Request,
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
      "You do not have permission to view messages for this booking.",
      403
    );
  }

  const messages = await listBookingMessages(booking.id);
  return ok(messages, 200, {
    total: messages.length,
    bookingCode: booking.bookingCode,
  });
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
      "You do not have permission to post messages on this booking.",
      403
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return fail("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = createMessageSchema.safeParse(rawBody);
  if (!parsed.success) {
    return validationFail(parsed.error);
  }

  const senderName = session.fullName?.trim() || session.email;
  const message = await createBookingMessage({
    bookingId: booking.id,
    senderId: session.id,
    senderName,
    senderRole: session.role,
    body: parsed.data.body,
    attachmentLabel: parsed.data.attachmentLabel || null,
    attachmentUrl: parsed.data.attachmentUrl || null,
    notifyWhatsApp: parsed.data.notifyWhatsApp,
  });

  let whatsappDispatch:
    | {
        delivered: boolean;
        mode: "live" | "sandbox";
        messageId: string;
        error?: string;
      }
    | undefined;

  if (parsed.data.notifyWhatsApp) {
    const isStaff = hasMinRole(session.role, "COORDINATOR");
    const owner = await findUserById(booking.userId);
    const coordinatorPhone =
      process.env.ONTOR_COORDINATOR_PHONE?.trim() || "+8801700000001";
    const toPhone = isStaff
      ? owner?.phone?.trim() || coordinatorPhone
      : coordinatorPhone;
    const recipientLocale = isStaff ? owner?.preferredLocale ?? "en" : "en";
    const preview =
      message.body.length > 120
        ? `${message.body.slice(0, 117)}...`
        : message.body;

    whatsappDispatch = await sendWhatsAppTemplate({
      toPhone,
      template: "booking_message_alert",
      locale: recipientLocale,
      params: [booking.bookingCode, senderName, preview],
    });
  }

  return ok(
    message,
    201,
    whatsappDispatch ? { whatsapp: whatsappDispatch } : undefined
  );
}
