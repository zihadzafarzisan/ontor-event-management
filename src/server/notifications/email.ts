import crypto from "node:crypto";

export type EmailLocale = "en" | "bn";

export type EmailTemplateName =
  | "enquiry_receipt"
  | "quotation_ready"
  | "booking_confirmed"
  | "password_reset"
  | "newsletter_confirm";

export interface DevEmailRecord {
  id: string;
  template: EmailTemplateName;
  locale: EmailLocale;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  createdAt: string;
}

export interface EmailSendResult {
  ok: boolean;
  provider: "resend" | "dev-outbox";
  id?: string;
  error?: string;
}

const MAX_DEV_OUTBOX = 200;

const globalForEmail = globalThis as unknown as {
  __ontorDevEmailOutbox?: DevEmailRecord[];
};

function getOutboxStore(): DevEmailRecord[] {
  if (!globalForEmail.__ontorDevEmailOutbox) {
    globalForEmail.__ontorDevEmailOutbox = [];
  }
  return globalForEmail.__ontorDevEmailOutbox;
}

export function getDevEmailOutbox(): DevEmailRecord[] {
  return [...getOutboxStore()];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBdt(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `BDT ${rounded.toLocaleString("en-US")}`;
}

function renderEmailShell(params: {
  locale: EmailLocale;
  heading: string;
  intro: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const isEn = params.locale === "en";
  const brandSub = isEn
    ? "Banani, Dhaka 1213, Bangladesh | +880 1700-000000"
    : "বনানী, ঢাকা ১২১৩, বাংলাদেশ | +880 1700-000000";
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<p style="margin:24px 0;">
          <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;background-color:#d4b475;color:#10243a;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:6px;font-size:14px;">
            ${escapeHtml(params.ctaLabel)}
          </a>
        </p>`
      : "";
  const extraFooter = params.footerNote
    ? `<p style="margin:18px 0 0;font-size:12px;color:#526071;">${escapeHtml(params.footerNote)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="${params.locale}">
  <body style="margin:0;padding:24px;background-color:#f7f5f0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#10243a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e0ded8;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background-color:#10243a;padding:22px 26px;border-bottom:4px solid #d4b475;">
          <div style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:0.3px;">Ontor Event Management</div>
          <div style="font-size:12px;color:#d4b475;margin-top:4px;">${escapeHtml(brandSub)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:26px;">
          <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#10243a;">${escapeHtml(params.heading)}</h1>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#27384d;">${escapeHtml(params.intro)}</p>
          ${params.bodyHtml}
          ${ctaBlock}
          ${extraFooter}
        </td>
      </tr>
      <tr>
        <td style="background-color:#f7f5f0;padding:16px 26px;border-top:1px solid #e0ded8;font-size:11px;color:#526071;">
          Ontor Event Management Bangladesh | contact@ontorevents.com
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function dispatchEmail(params: {
  template: EmailTemplateName;
  locale: EmailLocale;
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "Ontor Event Management <noreply@ontorevents.com>";
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    const record: DevEmailRecord = {
      id: `dev_mail_${crypto.randomBytes(6).toString("hex")}`,
      template: params.template,
      locale: params.locale,
      from,
      to: params.to.trim(),
      subject: params.subject,
      html: params.html,
      text: params.text,
      createdAt: new Date().toISOString(),
    };
    const outbox = getOutboxStore();
    outbox.push(record);
    if (outbox.length > MAX_DEV_OUTBOX) {
      outbox.splice(0, outbox.length - MAX_DEV_OUTBOX);
    }
    return { ok: true, provider: "dev-outbox", id: record.id };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to.trim()],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      id?: string;
      message?: string;
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        provider: "resend",
        error: data?.message || `Resend request failed with HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      provider: "resend",
      id: data?.id,
    };
  } catch (err) {
    return {
      ok: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Failed to send email via Resend.",
    };
  }
}

export async function sendEnquiryReceiptEmail(input: {
  to: string;
  contactName: string;
  referenceCode: string;
  eventType?: string | null;
  eventDate?: string | null;
  expectedGuests?: number;
  locale?: EmailLocale;
}): Promise<EmailSendResult> {
  const locale: EmailLocale = input.locale === "bn" ? "bn" : "en";
  const isEn = locale === "en";
  const eventType = input.eventType || (isEn ? "Custom Event" : "ইভেন্ট পরিকল্পনা");
  const eventDate = input.eventDate || (isEn ? "To be confirmed" : "নির্ধারিত হয়নি");
  const guests = input.expectedGuests ?? 0;

  const subject = isEn
    ? `Enquiry Received (${input.referenceCode}) | Ontor Event Management`
    : `আপনার অনুসন্ধান গৃহীত হয়েছে (${input.referenceCode}) | অন্তর ইভেন্ট ম্যানেজমেন্ট`;

  const heading = isEn
    ? `Thank you, ${input.contactName}`
    : `ধন্যবাদ, ${input.contactName}`;
  const intro = isEn
    ? "We have received your event enquiry. Our Banani, Dhaka planning team is reviewing your brief and will prepare your itemised BDT quotation shortly."
    : "আমরা আপনার ইভেন্ট অনুসন্ধানটি পেয়েছি। আমাদের বনানী, ঢাকা টিম আপনার তথ্য পর্যালোচনা করে শীঘ্রই বিস্তারিত বিডিটি কোটেশন প্রস্তুত করবে।";

  const bodyHtml = `<table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background-color:#f7f5f0;border:1px solid #e0ded8;border-radius:8px;font-size:13px;">
    <tr><td style="color:#526071;">${isEn ? "Reference Code" : "রেফারেন্স কোড"}</td><td style="font-weight:700;text-align:right;">${escapeHtml(input.referenceCode)}</td></tr>
    <tr><td style="color:#526071;">${isEn ? "Event Type" : "ইভেন্টের ধরন"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(eventType)}</td></tr>
    <tr><td style="color:#526071;">${isEn ? "Target Date" : "সম্ভাব্য তারিখ"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(eventDate)}</td></tr>
    ${guests > 0 ? `<tr><td style="color:#526071;">${isEn ? "Expected Guests" : "সম্ভাব্য অতিথি"}</td><td style="font-weight:600;text-align:right;">${guests}</td></tr>` : ""}
  </table>`;

  const html = renderEmailShell({
    locale,
    heading,
    intro,
    bodyHtml,
    footerNote: isEn
      ? "Venue preferences are not confirmed reservations until team review and advance payment verification."
      : "ভেন্যু পছন্দ কোনো চূড়ান্ত বুকিং নয়; টিম রিভিউ এবং অগ্রিম পেমেন্ট যাচাইয়ের পর বুকিং নিশ্চিত হয়।",
  });

  const text = isEn
    ? `Hello ${input.contactName},\n\nWe have received your enquiry (${input.referenceCode}) for ${eventType} (Target date: ${eventDate}${guests > 0 ? `, Guests: ${guests}` : ""}).\nOur Dhaka team will prepare your itemised BDT quotation shortly.\n\nOntor Event Management`
    : `প্রিয় ${input.contactName},\n\nআপনার ইভেন্ট অনুসন্ধান (${input.referenceCode}) গৃহীত হয়েছে। ইভেন্ট: ${eventType}, তারিখ: ${eventDate}।\nআমাদের ঢাকা টিম শীঘ্রই আপনার বিডিটি কোটেশন প্রস্তুত করবে।\n\nঅন্তর ইভেন্ট ম্যানেজমেন্ট`;

  return dispatchEmail({
    template: "enquiry_receipt",
    locale,
    to: input.to,
    subject,
    html,
    text,
  });
}

export async function sendQuotationReadyEmail(input: {
  to: string;
  contactName?: string;
  quoteNumber: string;
  grandTotalBdt: number;
  advanceRequiredBdt?: number;
  validUntil?: string | null;
  portalUrl?: string;
  locale?: EmailLocale;
}): Promise<EmailSendResult> {
  const locale: EmailLocale = input.locale === "bn" ? "bn" : "en";
  const isEn = locale === "en";
  const name = input.contactName?.trim() || (isEn ? "Valued Client" : "সম্মানিত অতিথি");
  const portalUrl =
    input.portalUrl ||
    `${process.env.NEXT_PUBLIC_SITE_URL || "https://ontorevents.com"}/my`;

  const subject = isEn
    ? `Your BDT Quotation ${input.quoteNumber} is Ready | Ontor Event Management`
    : `আপনার বিডিটি কোটেশন ${input.quoteNumber} প্রস্তুত | অন্তর ইভেন্ট ম্যানেজমেন্ট`;

  const heading = isEn
    ? `Itemised Quotation ${input.quoteNumber} Ready`
    : `আপনার বিস্তারিত কোটেশন ${input.quoteNumber} প্রস্তুত`;

  const intro = isEn
    ? `Hello ${name}, your itemised BDT quotation is now available in your My Events Portal. You can download the PDF breakdown and approve it to create your booking.`
    : `প্রিয় ${name}, আপনার বিস্তারিত বিডিটি কোটেশন এখন আমার ইভেন্ট পোর্টালে যুক্ত হয়েছে। আপনি পিডিএফ ডাউনলোড করে কোটেশনটি অনুমোদন করতে পারবেন।`;

  const bodyHtml = `<table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background-color:#f7f5f0;border:1px solid #e0ded8;border-radius:8px;font-size:13px;">
    <tr><td style="color:#526071;">${isEn ? "Quotation Number" : "কোটেশন নম্বর"}</td><td style="font-weight:700;text-align:right;">${escapeHtml(input.quoteNumber)}</td></tr>
    <tr><td style="color:#526071;">${isEn ? "Grand Total" : "সর্বমোট মূল্য"}</td><td style="font-weight:700;color:#10243a;text-align:right;">${escapeHtml(formatBdt(input.grandTotalBdt))}</td></tr>
    ${typeof input.advanceRequiredBdt === "number" ? `<tr><td style="color:#526071;">${isEn ? "Advance Required" : "প্রয়োজনীয় অগ্রিম"}</td><td style="font-weight:700;color:#176b68;text-align:right;">${escapeHtml(formatBdt(input.advanceRequiredBdt))}</td></tr>` : ""}
    ${input.validUntil ? `<tr><td style="color:#526071;">${isEn ? "Valid Until" : "মেয়াদ"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(input.validUntil.slice(0, 10))}</td></tr>` : ""}
  </table>`;

  const html = renderEmailShell({
    locale,
    heading,
    intro,
    bodyHtml,
    ctaLabel: isEn ? "View Quotation in Portal" : "পোর্টালে কোটেশন দেখুন",
    ctaUrl: portalUrl,
  });

  const text = isEn
    ? `Hello ${name},\n\nYour quotation ${input.quoteNumber} is ready. Grand Total: ${formatBdt(input.grandTotalBdt)}.\nReview and download your PDF at: ${portalUrl}\n\nOntor Event Management`
    : `প্রিয় ${name},\n\nআপনার কোটেশন ${input.quoteNumber} প্রস্তুত হয়েছে। সর্বমোট: ${formatBdt(input.grandTotalBdt)}।\nপোর্টালে দেখুন: ${portalUrl}\n\nঅন্তর ইভেন্ট ম্যানেজমেন্ট`;

  return dispatchEmail({
    template: "quotation_ready",
    locale,
    to: input.to,
    subject,
    html,
    text,
  });
}

export async function sendBookingConfirmedEmail(input: {
  to: string;
  contactName?: string;
  bookingCode: string;
  eventTitle: string;
  eventDate?: string | null;
  venueName?: string | null;
  totalAmountBdt?: number;
  totalPaidBdt?: number;
  locale?: EmailLocale;
}): Promise<EmailSendResult> {
  const locale: EmailLocale = input.locale === "bn" ? "bn" : "en";
  const isEn = locale === "en";
  const name = input.contactName?.trim() || (isEn ? "Valued Client" : "সম্মানিত অতিথি");
  const portalUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "https://ontorevents.com"}/my`;

  const subject = isEn
    ? `Booking Confirmed (${input.bookingCode}) | Ontor Event Management`
    : `বুকিং নিশ্চিত হয়েছে (${input.bookingCode}) | অন্তর ইভেন্ট ম্যানেজমেন্ট`;

  const heading = isEn
    ? `Your Event Booking ${input.bookingCode} is Confirmed`
    : `আপনার ইভেন্ট বুকিং ${input.bookingCode} নিশ্চিত হয়েছে`;

  const intro = isEn
    ? `Hello ${name}, your advance payment has been verified and your booking is now confirmed. You can manage your guest list and RSVP roster anytime in your portal.`
    : `প্রিয় ${name}, আপনার অগ্রিম পেমেন্ট যাচাই সম্পন্ন হয়েছে এবং বুকিংটি নিশ্চিত করা হয়েছে। আপনি পোর্টাল থেকে অতিথি তালিকা ও আরএসভিপি পরিচালনা করতে পারবেন।`;

  const bodyHtml = `<table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background-color:#f7f5f0;border:1px solid #e0ded8;border-radius:8px;font-size:13px;">
    <tr><td style="color:#526071;">${isEn ? "Booking Code" : "বুকিং কোড"}</td><td style="font-weight:700;text-align:right;">${escapeHtml(input.bookingCode)}</td></tr>
    <tr><td style="color:#526071;">${isEn ? "Event" : "ইভেন্ট"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(input.eventTitle)}</td></tr>
    ${input.eventDate ? `<tr><td style="color:#526071;">${isEn ? "Date" : "তারিখ"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(input.eventDate)}</td></tr>` : ""}
    ${input.venueName ? `<tr><td style="color:#526071;">${isEn ? "Venue" : "ভেন্যু"}</td><td style="font-weight:600;text-align:right;">${escapeHtml(input.venueName)}</td></tr>` : ""}
    ${typeof input.totalAmountBdt === "number" ? `<tr><td style="color:#526071;">${isEn ? "Total Amount" : "মোট অর্থ"}</td><td style="font-weight:700;text-align:right;">${escapeHtml(formatBdt(input.totalAmountBdt))}</td></tr>` : ""}
    ${typeof input.totalPaidBdt === "number" ? `<tr><td style="color:#526071;">${isEn ? "Verified Paid" : "পরিশোধিত"}</td><td style="font-weight:700;color:#176b68;text-align:right;">${escapeHtml(formatBdt(input.totalPaidBdt))}</td></tr>` : ""}
  </table>`;

  const html = renderEmailShell({
    locale,
    heading,
    intro,
    bodyHtml,
    ctaLabel: isEn ? "Open My Events Portal" : "আমার ইভেন্ট পোর্টাল খুলুন",
    ctaUrl: portalUrl,
  });

  const text = isEn
    ? `Hello ${name},\n\nBooking ${input.bookingCode} (${input.eventTitle}) is confirmed.\nManage your event at: ${portalUrl}\n\nOntor Event Management`
    : `প্রিয় ${name},\n\nআপনার বুকিং ${input.bookingCode} (${input.eventTitle}) নিশ্চিত হয়েছে।\nপোর্টাল: ${portalUrl}\n\nঅন্তর ইভেন্ট ম্যানেজমেন্ট`;

  return dispatchEmail({
    template: "booking_confirmed",
    locale,
    to: input.to,
    subject,
    html,
    text,
  });
}

export async function sendPasswordResetEmail(input: {
  to: string;
  fullName?: string;
  resetUrl: string;
  expiresInMinutes?: number;
  locale?: EmailLocale;
}): Promise<EmailSendResult> {
  const locale: EmailLocale = input.locale === "bn" ? "bn" : "en";
  const isEn = locale === "en";
  const name = input.fullName?.trim() || (isEn ? "there" : "ব্যবহারকারী");
  const minutes = input.expiresInMinutes ?? 30;

  const subject = isEn
    ? "Reset Your Password | Ontor Event Management"
    : "পাসওয়ার্ড রিসেট লিংক | অন্তর ইভেন্ট ম্যানেজমেন্ট";

  const heading = isEn ? "Reset your portal password" : "আপনার পাসওয়ার্ড রিসেট করুন";
  const intro = isEn
    ? `Hello ${name}, we received a request to reset the password for your Ontor Event Management account. Use the button below to choose a new password. This link expires in ${minutes} minutes.`
    : `প্রিয় ${name}, আপনার অন্তর ইভেন্ট ম্যানেজমেন্ট অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তনের অনুরোধ পাওয়া গেছে। নিচের বাটনে ক্লিক করে নতুন পাসওয়ার্ড সেট করুন। লিংকটি ${minutes} মিনিট কার্যকর থাকবে।`;

  const bodyHtml = `<p style="margin:0;font-size:12px;color:#526071;word-break:break-all;">
    ${isEn ? "Direct link:" : "সরাসরি লিংক:"} <a href="${escapeHtml(input.resetUrl)}" style="color:#176b68;">${escapeHtml(input.resetUrl)}</a>
  </p>`;

  const html = renderEmailShell({
    locale,
    heading,
    intro,
    bodyHtml,
    ctaLabel: isEn ? "Set New Password" : "নতুন পাসওয়ার্ড সেট করুন",
    ctaUrl: input.resetUrl,
    footerNote: isEn
      ? "If you did not request a password reset, you can safely ignore this email."
      : "আপনি যদি এই অনুরোধ না করে থাকেন, তবে এই ইমেইলটি উপেক্ষা করুন।",
  });

  const text = isEn
    ? `Hello ${name},\n\nReset your Ontor Event Management password using the link below (valid for ${minutes} minutes):\n${input.resetUrl}\n\nIf you did not request this, you can safely ignore this message.`
    : `প্রিয় ${name},\n\nনতুন পাসওয়ার্ড সেট করতে নিচের লিংকটি ব্যবহার করুন (${minutes} মিনিট কার্যকর):\n${input.resetUrl}\n\nআপনি এই অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।`;

  return dispatchEmail({
    template: "password_reset",
    locale,
    to: input.to,
    subject,
    html,
    text,
  });
}

export async function sendNewsletterConfirmEmail(input: {
  to: string;
  confirmUrl: string;
  locale?: EmailLocale;
}): Promise<EmailSendResult> {
  const locale: EmailLocale = input.locale === "bn" ? "bn" : "en";
  const isEn = locale === "en";

  const subject = isEn
    ? "Confirm Your Subscription | Ontor Event Management"
    : "নিউজলেটার সাবস্ক্রিপশন নিশ্চিত করুন | অন্তর ইভেন্ট ম্যানেজমেন্ট";

  const heading = isEn
    ? "Confirm your Ontor Events newsletter subscription"
    : "অন্তর ইভেন্টস নিউজলেটার সাবস্ক্রিপশন নিশ্চিত করুন";

  const intro = isEn
    ? "Click below to confirm your email address and receive seasonal venue guides, wedding decor ideas, and corporate planning tips from our Dhaka team."
    : "ঢাকা, কক্সবাজার ও সুন্দরবনের ভেন্যু গাইড এবং ইভেন্ট আইডিয়া পেতে নিচের বাটনে ক্লিক করে আপনার ইমেইল নিশ্চিত করুন।";

  const bodyHtml = `<p style="margin:0;font-size:12px;color:#526071;word-break:break-all;">
    ${isEn ? "Confirmation link:" : "নিশ্চিতকরণ লিংক:"} <a href="${escapeHtml(input.confirmUrl)}" style="color:#176b68;">${escapeHtml(input.confirmUrl)}</a>
  </p>`;

  const html = renderEmailShell({
    locale,
    heading,
    intro,
    bodyHtml,
    ctaLabel: isEn ? "Confirm Subscription" : "সাবস্ক্রিপশন নিশ্চিত করুন",
    ctaUrl: input.confirmUrl,
  });

  const text = isEn
    ? `Confirm your Ontor Event Management newsletter subscription:\n${input.confirmUrl}`
    : `আপনার নিউজলেটার সাবস্ক্রিপশন নিশ্চিত করুন:\n${input.confirmUrl}`;

  return dispatchEmail({
    template: "newsletter_confirm",
    locale,
    to: input.to,
    subject,
    html,
    text,
  });
}
