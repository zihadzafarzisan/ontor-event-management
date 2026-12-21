import { describe, expect, it } from "vitest";
import {
  bdPhoneRegex,
  createEnquirySchema,
  newsletterSchema,
  registerSchema,
  vendorApplySchema,
} from "@/server/validators/schemas";

describe("Bangladesh phone validation", () => {
  it("accepts valid +880 and 01 Bangladesh mobile numbers across operators 13-19", () => {
    const validNumbers = [
      "+8801712345678",
      "01712345678",
      "+8801312345678",
      "01412345678",
      "+8801512345678",
      "01612345678",
      "+8801812345678",
      "01912345678",
    ];

    for (const phone of validNumbers) {
      expect(bdPhoneRegex.test(phone), `Expected ${phone} to be valid`).toBe(
        true
      );
    }
  });

  it("rejects short, too-long, invalid-operator, and non-BD phone numbers", () => {
    const invalidNumbers = [
      "0171234567", // too short (10 digits)
      "017123456789", // too long (12 digits)
      "+880171234567", // too short with +880
      "01112345678", // invalid operator prefix 011
      "01212345678", // invalid operator prefix 012
      "+8801012345678", // invalid operator prefix 010
      "+14155552671", // US number
      "+919876543210", // India number
      "+447911123456", // UK number
      "8801712345678", // missing leading +
      "017123456ab", // letters
      "",
    ];

    for (const phone of invalidNumbers) {
      expect(bdPhoneRegex.test(phone), `Expected ${phone} to be invalid`).toBe(
        false
      );
    }
  });
});

describe("createEnquirySchema", () => {
  const validEnquiry = {
    contactName: "Farhana Rahman",
    contactPhone: "+8801712345678",
    contactEmail: "Farhana@Example.com",
    occasionSlug: "wedding",
    expectedGuests: 350,
    venueMode: "CURATED" as const,
    preferredArea: "Gulshan",
    preferredVenueId: "radisson-blu-dhaka",
    needsTransport: true,
    needsAccommodation: false,
    message: "Looking for winter reception decor and catering.",
  };

  it("accepts a valid enquiry with +880 phone and normalizes email & defaults", () => {
    const parsed = createEnquirySchema.safeParse(validEnquiry);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.contactPhone).toBe("+8801712345678");
      expect(parsed.data.contactEmail).toBe("farhana@example.com");
      expect(parsed.data.locale).toBe("en");
      expect(parsed.data.newsletterOptIn).toBe(false);
    }
  });

  it("accepts local 017 format and formatted BD phone numbers with spaces/hyphens", () => {
    const localResult = createEnquirySchema.safeParse({
      contactName: "Tanvir Ahmed",
      contactPhone: "01712345678",
      occasionSlug: "corporate-conference",
      expectedGuests: "120",
    });
    expect(localResult.success).toBe(true);
    if (localResult.success) {
      expect(localResult.data.contactPhone).toBe("01712345678");
      expect(localResult.data.expectedGuests).toBe(120);
      expect(localResult.data.venueMode).toBe("RECOMMEND");
    }

    const spacedResult = createEnquirySchema.safeParse({
      contactName: "Tanvir Ahmed",
      contactPhone: "+880 1712-345678",
      contactEmail: "",
      occasionSlug: "birthday",
      expectedGuests: 60,
    });
    expect(spacedResult.success).toBe(true);
    if (spacedResult.success) {
      expect(spacedResult.data.contactPhone).toBe("+8801712345678");
      expect(spacedResult.data.contactEmail).toBeUndefined();
    }
  });

  it("rejects invalid BD phone numbers in enquiries", () => {
    for (const badPhone of ["0171234", "+14155552671", "01112345678"]) {
      const result = createEnquirySchema.safeParse({
        ...validEnquiry,
        contactPhone: badPhone,
      });
      expect(result.success).toBe(false);
    }
  });

  it("enforces guest count bounds (1 to 100,000 integer)", () => {
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: 1 })
        .success
    ).toBe(true);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: 100000 })
        .success
    ).toBe(true);

    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: 0 })
        .success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: -10 })
        .success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: 100001 })
        .success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, expectedGuests: 50.5 })
        .success
    ).toBe(false);
  });

  it("rejects missing or invalid required fields", () => {
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, contactName: "A" })
        .success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, occasionSlug: "" })
        .success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({
        ...validEnquiry,
        venueMode: "INVALID_MODE",
      }).success
    ).toBe(false);
    expect(
      createEnquirySchema.safeParse({ ...validEnquiry, budgetBdt: -1 }).success
    ).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid registration with or without optional BD phone", () => {
    const withPhone = registerSchema.safeParse({
      fullName: "Nusrat Jahan",
      email: "  Nusrat@Ontor.com ",
      phone: "+8801712345678",
      password: "StrongPassword123!",
      preferredLocale: "bn",
    });
    expect(withPhone.success).toBe(true);
    if (withPhone.success) {
      expect(withPhone.data.email).toBe("nusrat@ontor.com");
      expect(withPhone.data.phone).toBe("+8801712345678");
      expect(withPhone.data.preferredLocale).toBe("bn");
    }

    const withoutPhone = registerSchema.safeParse({
      fullName: "Mahmud Hasan",
      email: "mahmud@example.com",
      phone: "",
      password: "Password123",
    });
    expect(withoutPhone.success).toBe(true);
    if (withoutPhone.success) {
      expect(withoutPhone.data.phone).toBeUndefined();
      expect(withoutPhone.data.preferredLocale).toBe("en");
    }
  });

  it("rejects short password, short name, bad email, or invalid BD phone", () => {
    expect(
      registerSchema.safeParse({
        fullName: "Nusrat Jahan",
        email: "nusrat@example.com",
        password: "short",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        fullName: "N",
        email: "nusrat@example.com",
        password: "ValidPassword123",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        fullName: "Nusrat Jahan",
        email: "not-an-email",
        password: "ValidPassword123",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        fullName: "Nusrat Jahan",
        email: "nusrat@example.com",
        phone: "+14155550199",
        password: "ValidPassword123",
      }).success
    ).toBe(false);
  });
});

describe("newsletterSchema", () => {
  it("accepts valid emails with default or explicit locale and lowercases email", () => {
    const enResult = newsletterSchema.safeParse({
      email: "  Events@OntorEvents.com ",
    });
    expect(enResult.success).toBe(true);
    if (enResult.success) {
      expect(enResult.data.email).toBe("events@ontorevents.com");
      expect(enResult.data.locale).toBe("en");
    }

    const bnResult = newsletterSchema.safeParse({
      email: "client@example.com",
      locale: "bn",
    });
    expect(bnResult.success).toBe(true);
  });

  it("rejects invalid emails and unsupported locales", () => {
    expect(newsletterSchema.safeParse({ email: "invalid-email" }).success).toBe(
      false
    );
    expect(newsletterSchema.safeParse({ email: "" }).success).toBe(false);
    expect(
      newsletterSchema.safeParse({
        email: "valid@example.com",
        locale: "fr",
      }).success
    ).toBe(false);
  });
});

describe("vendorApplySchema", () => {
  const validVendor = {
    businessName: "Dhaka Bloom Florals",
    contactName: "Rafiqul Islam",
    phone: "01712345678",
    email: "hello@dhakabloom.com",
    category: "Decor & Floral",
    serviceAreas: ["Gulshan", "Banani", "Baridhara"],
    portfolioUrl: "https://dhakabloom.com/portfolio",
    notes: "10+ years wedding floral production.",
  };

  it("accepts a valid vendor application with optional or blank portfolioUrl", () => {
    const parsed = vendorApplySchema.safeParse(validVendor);
    expect(parsed.success).toBe(true);

    const blankPortfolio = vendorApplySchema.safeParse({
      ...validVendor,
      phone: "+8801712345678",
      portfolioUrl: "",
    });
    expect(blankPortfolio.success).toBe(true);
    if (blankPortfolio.success) {
      expect(blankPortfolio.data.portfolioUrl).toBeUndefined();
    }
  });

  it("rejects invalid BD phone, empty serviceAreas, missing required fields, or unsafe portfolioUrl", () => {
    expect(
      vendorApplySchema.safeParse({ ...validVendor, phone: "12345" }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({ ...validVendor, phone: "+447911123456" })
        .success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({ ...validVendor, serviceAreas: [] }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({ ...validVendor, businessName: "" }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({ ...validVendor, contactName: "R" }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({ ...validVendor, category: "" }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({
        ...validVendor,
        portfolioUrl: "javascript:alert(1)",
      }).success
    ).toBe(false);
    expect(
      vendorApplySchema.safeParse({
        ...validVendor,
        portfolioUrl: "ftp://dhakabloom.com/files",
      }).success
    ).toBe(false);
  });
});
