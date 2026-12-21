import { z } from "zod";

export const bdPhoneRegex = /^(?:\+880|0)1[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, "");
}

export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((val) => normalizeBdPhone(val))
  .refine((val) => bdPhoneRegex.test(val), {
    message:
      "Enter a valid Bangladesh phone number (+8801XXXXXXXXX or 01XXXXXXXXX).",
  });

const optionalBdPhoneSchema = z.preprocess(
  (val) => {
    if (typeof val === "string" && val.trim() === "") return undefined;
    return val;
  },
  bdPhoneSchema.optional()
);

const optionalEmailSchema = z.preprocess(
  (val) => {
    if (val === null || val === undefined) return undefined;
    if (typeof val === "string" && val.trim() === "") return undefined;
    return val;
  },
  z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .optional()
);

const optionalUrlSchema = z.preprocess(
  (val) => {
    if (val === null || val === undefined) return undefined;
    if (typeof val === "string" && val.trim() === "") return undefined;
    return val;
  },
  z
    .string()
    .trim()
    .url("Please enter a valid URL starting with http:// or https://.")
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "Portfolio URL must start with http:// or https://."
    )
    .optional()
);

export const createEnquirySchema = z.object({
  contactName: z
    .string()
    .trim()
    .min(2, "Contact name must be at least 2 characters.")
    .max(120, "Contact name is too long."),
  contactPhone: bdPhoneSchema,
  contactEmail: optionalEmailSchema,
  occasionSlug: z
    .string()
    .trim()
    .min(1, "Please choose an occasion.")
    .max(80),
  eventDate: z.string().trim().max(40).optional().nullable(),
  expectedGuests: z.coerce
    .number()
    .int("Expected guests must be a whole number.")
    .min(1, "Expected guests must be at least 1.")
    .max(100000, "Expected guests cannot exceed 100,000."),
  budgetBdt: z.coerce
    .number()
    .int()
    .min(0, "Budget cannot be negative.")
    .max(1_000_000_000)
    .optional()
    .nullable(),
  venueMode: z
    .enum(["RECOMMEND", "CURATED", "OWN_VENUE", "UNLISTED"])
    .optional()
    .default("RECOMMEND"),
  preferredArea: z.string().trim().max(120).optional().nullable(),
  preferredVenueId: z.string().trim().max(120).optional().nullable(),
  preferredVenueName: z.string().trim().max(200).optional().nullable(),
  customVenueNote: z.string().trim().max(500).optional().nullable(),
  needsTransport: z.boolean().optional().default(false),
  needsAccommodation: z.boolean().optional().default(false),
  message: z.string().trim().max(2000).optional().nullable(),
  newsletterOptIn: z.boolean().optional().default(false),
  locale: z.enum(["en", "bn"]).optional().default("en"),
});

export const updateEnquirySchema = z.object({
  status: z
    .enum([
      "NEW",
      "UNDER_REVIEW",
      "QUOTED",
      "CONVERTED",
      "CLOSED_LOST",
      "SPAM",
    ])
    .optional(),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
  assignedToId: z.string().trim().min(1).max(120).optional().nullable(),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  phone: optionalBdPhoneSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  preferredLocale: z.enum(["en", "bn"]).optional().default("en"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required.").max(128),
});

export const quoteLineItemSchema = z.object({
  category: z.string().trim().min(1, "Category is required.").max(60),
  titleEn: z
    .string()
    .trim()
    .min(2, "Item title must be at least 2 characters.")
    .max(200),
  titleBn: z.string().trim().max(200).optional(),
  pricingUnit: z.enum(["FIXED", "PER_GUEST", "PER_DAY"]).default("FIXED"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1.").max(100000),
  unitPriceBdt: z.coerce
    .number()
    .int()
    .min(0, "Unit price cannot be negative.")
    .max(1_000_000_000),
  isOptional: z.boolean().optional().default(false),
});

export const createQuotationSchema = z.object({
  enquiryId: z.string().trim().min(1, "Enquiry ID is required."),
  guestCount: z.coerce
    .number()
    .int()
    .min(1, "Guest count must be at least 1.")
    .max(100000),
  discountType: z.enum(["NONE", "FLAT_BDT", "PERCENT"]).optional().default("NONE"),
  discountValue: z.coerce.number().min(0).optional().default(0),
  serviceChargePercent: z.coerce.number().min(0).max(50).optional().default(0),
  vatPercent: z.coerce.number().min(0).max(30).optional().default(15),
  advancePercent: z.coerce.number().min(0).max(100).optional().default(30),
  validUntil: z.string().trim().optional().nullable(),
  termsNotes: z.string().trim().max(2000).optional().nullable(),
  items: z
    .array(quoteLineItemSchema)
    .min(1, "Quotation must contain at least one item.")
    .max(100),
});

export const offlinePaymentSchema = z.object({
  amountBdt: z.coerce
    .number()
    .int("Amount must be a whole number in BDT.")
    .min(1, "Payment amount must be at least 1 BDT.")
    .max(1_000_000_000),
  method: z.string().trim().min(2, "Payment method is required.").max(80),
  referenceNote: z
    .string()
    .trim()
    .min(3, "Please provide a transfer reference or office receipt note.")
    .max(500),
});

export const verifyPaymentSchema = z.object({
  approve: z.boolean(),
  note: z.string().trim().max(500).optional().nullable(),
});

export const addGuestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Guest name must be at least 2 characters.")
    .max(120),
  phone: optionalBdPhoneSchema,
  email: optionalEmailSchema,
  tableNo: z.string().trim().max(40).optional().nullable(),
  dietaryNotes: z.string().trim().max(300).optional().nullable(),
  rsvpStatus: z
    .enum(["INVITED", "ATTENDING", "DECLINED", "MAYBE"])
    .optional()
    .default("INVITED"),
});

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  locale: z.enum(["en", "bn"]).optional().default("en"),
});

export const vendorApplySchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters.")
    .max(150),
  contactName: z
    .string()
    .trim()
    .min(2, "Contact name must be at least 2 characters.")
    .max(120),
  phone: bdPhoneSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  category: z.string().trim().min(2, "Please select a category.").max(80),
  serviceAreas: z
    .array(z.string().trim().min(1).max(80))
    .min(1, "Please select at least one service area.")
    .max(30),
  portfolioUrl: optionalUrlSchema,
  notes: z.string().trim().max(2000).optional().nullable(),
});
