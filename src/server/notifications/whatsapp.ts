import crypto from "node:crypto";

export type WhatsAppTemplateName =
  | "quotation_ready"
  | "booking_confirmed"
  | "guest_rsvp_invite"
  | "booking_message_alert";

export interface SendWhatsAppTemplateInput {
  toPhone: string;
  template: WhatsAppTemplateName;
  locale?: "en" | "bn";
  params?: string[] | Record<string, string | number>;
}

export interface WhatsAppDispatchResult {
  delivered: boolean;
  mode: "live" | "sandbox";
  messageId: string;
  error?: string;
}

export interface WhatsAppDevLogEntry {
  id: string;
  toPhone: string;
  template: WhatsAppTemplateName;
  locale: "en" | "bn";
  params: string[];
  createdAt: string;
}

const globalForWhatsApp = globalThis as unknown as {
  __ontorWhatsAppDevLog?: WhatsAppDevLogEntry[];
};

function getDevLogStore(): WhatsAppDevLogEntry[] {
  if (!globalForWhatsApp.__ontorWhatsAppDevLog) {
    globalForWhatsApp.__ontorWhatsAppDevLog = [];
  }
  return globalForWhatsApp.__ontorWhatsAppDevLog;
}

export function getDevWhatsAppLog(): WhatsAppDevLogEntry[] {
  return [...getDevLogStore()];
}

function normalizeWhatsAppPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("01") && digits.length === 11) {
    digits = `88${digits}`;
  }
  return digits;
}

function normalizeTemplateParams(
  params?: string[] | Record<string, string | number>
): string[] {
  if (!params) return [];
  if (Array.isArray(params)) {
    return params.map((value) => String(value));
  }
  return Object.values(params).map((value) => String(value));
}

export function buildWhatsAppDeepLink(phone: string, text: string): string {
  const digits = normalizeWhatsAppPhone(phone);
  const trimmedText = text.trim();
  if (!trimmedText) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmedText)}`;
}

export async function sendWhatsAppTemplate({
  toPhone,
  template,
  locale = "en",
  params,
}: SendWhatsAppTemplateInput): Promise<WhatsAppDispatchResult> {
  const normalizedPhone = normalizeWhatsAppPhone(toPhone);
  const bodyParams = normalizeTemplateParams(params);
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!accessToken || !phoneNumberId) {
    const messageId = `wamid.sandbox.${crypto.randomBytes(8).toString("hex")}`;
    const entry: WhatsAppDevLogEntry = {
      id: messageId,
      toPhone: normalizedPhone || toPhone.trim(),
      template,
      locale,
      params: bodyParams,
      createdAt: new Date().toISOString(),
    };
    const store = getDevLogStore();
    store.unshift(entry);
    if (store.length > 200) {
      store.length = 200;
    }
    return {
      delivered: true,
      mode: "sandbox",
      messageId,
    };
  }

  const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(
    phoneNumberId
  )}/messages`;

  const languageCode = locale === "bn" ? "bn" : "en_US";

  const payload = {
    messaging_product: "whatsapp",
    to: normalizedPhone,
    type: "template",
    template: {
      name: template,
      language: { code: languageCode },
      ...(bodyParams.length > 0
        ? {
            components: [
              {
                type: "body",
                parameters: bodyParams.map((text) => ({
                  type: "text",
                  text,
                })),
              },
            ],
          }
        : {}),
    },
  };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => null)) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    } | null;

    if (!res.ok) {
      return {
        delivered: false,
        mode: "live",
        messageId: "",
        error:
          data?.error?.message ||
          `WhatsApp Cloud API responded with status ${res.status}.`,
      };
    }

    const messageId =
      data?.messages?.[0]?.id ||
      `wamid.live.${crypto.randomBytes(8).toString("hex")}`;

    return {
      delivered: true,
      mode: "live",
      messageId,
    };
  } catch (err) {
    return {
      delivered: false,
      mode: "live",
      messageId: "",
      error:
        err instanceof Error
          ? err.message
          : "Network error reaching Meta WhatsApp Cloud API.",
    };
  }
}
