import bcrypt from "bcryptjs";
import { OccasionCategory, PrismaClient, Role } from "@prisma/client";
import { GALLERY_ITEMS, OCCASIONS, SERVICES } from "../src/data/site";
import { CURATED_VENUES } from "../src/data/venues-catalog";

const prisma = new PrismaClient();

const CATEGORY_MAP: Record<string, OccasionCategory> = {
  social: OccasionCategory.SOCIAL,
  corporate: OccasionCategory.CORPORATE,
  cultural: OccasionCategory.CULTURAL,
  special: OccasionCategory.SPECIAL,
};

async function main() {
  console.log("Seeding Ontor Event Management database...");

  // 1. Seed Services (8)
  const serviceIdBySlug = new Map<string, string>();
  for (let i = 0; i < SERVICES.length; i += 1) {
    const svc = SERVICES[i];
    const record = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {
        titleEn: svc.title.en,
        titleBn: svc.title.bn,
        shortTitleEn: svc.shortTitle.en,
        shortTitleBn: svc.shortTitle.bn,
        taglineEn: svc.tagline.en,
        taglineBn: svc.tagline.bn,
        hookEn: svc.hook.en,
        hookBn: svc.hook.bn,
        descriptionEn: svc.description.en,
        descriptionBn: svc.description.bn,
        gradient: svc.gradient,
        deliverablesJson: svc.deliverables as unknown as object,
        faqsJson: svc.faqs as unknown as object,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        slug: svc.slug,
        titleEn: svc.title.en,
        titleBn: svc.title.bn,
        shortTitleEn: svc.shortTitle.en,
        shortTitleBn: svc.shortTitle.bn,
        taglineEn: svc.tagline.en,
        taglineBn: svc.tagline.bn,
        hookEn: svc.hook.en,
        hookBn: svc.hook.bn,
        descriptionEn: svc.description.en,
        descriptionBn: svc.description.bn,
        gradient: svc.gradient,
        deliverablesJson: svc.deliverables as unknown as object,
        faqsJson: svc.faqs as unknown as object,
        sortOrder: i + 1,
        isActive: true,
      },
    });
    serviceIdBySlug.set(svc.slug, record.id);
  }
  console.log(`  Upserted ${SERVICES.length} services.`);

  // 2. Seed Occasions (18)
  for (let i = 0; i < OCCASIONS.length; i += 1) {
    const occ = OCCASIONS[i];
    const category = CATEGORY_MAP[occ.category] ?? OccasionCategory.SPECIAL;
    const linkedServiceId = occ.serviceSlug
      ? serviceIdBySlug.get(occ.serviceSlug) ?? null
      : null;

    await prisma.occasion.upsert({
      where: { slug: occ.id },
      update: {
        category,
        titleEn: occ.title.en,
        titleBn: occ.title.bn,
        hookEn: occ.hook.en,
        hookBn: occ.hook.bn,
        gradient: occ.gradient,
        serviceId: linkedServiceId,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        slug: occ.id,
        category,
        titleEn: occ.title.en,
        titleBn: occ.title.bn,
        hookEn: occ.hook.en,
        hookBn: occ.hook.bn,
        gradient: occ.gradient,
        serviceId: linkedServiceId,
        sortOrder: i + 1,
        isActive: true,
      },
    });
  }
  console.log(`  Upserted ${OCCASIONS.length} occasions.`);

  // 3. Seed Curated Venues (48)
  for (const venue of CURATED_VENUES) {
    await prisma.venue.upsert({
      where: { slug: venue.slug },
      update: {
        name: venue.name,
        area: venue.area,
        venueType: venue.type,
        capacityMin: venue.capacityMin,
        capacityMax: venue.capacityMax,
        capacityLabel: venue.capacity,
        mapUrl: venue.mapUrl,
        isPartner: venue.isPartner,
        isActive: venue.isActive,
      },
      create: {
        id: venue.id,
        slug: venue.slug,
        name: venue.name,
        area: venue.area,
        venueType: venue.type,
        capacityMin: venue.capacityMin,
        capacityMax: venue.capacityMax,
        capacityLabel: venue.capacity,
        mapUrl: venue.mapUrl,
        isPartner: venue.isPartner,
        isActive: venue.isActive,
      },
    });
  }
  console.log(`  Upserted ${CURATED_VENUES.length} curated venues.`);

  // 4. Seed Gallery Items (8)
  for (let i = 0; i < GALLERY_ITEMS.length; i += 1) {
    const item = GALLERY_ITEMS[i];
    await prisma.galleryItem.upsert({
      where: { slug: item.id },
      update: {
        titleEn: item.title.en,
        titleBn: item.title.bn,
        subtitleEn: item.subtitle.en,
        subtitleBn: item.subtitle.bn,
        category: item.category,
        gradient: item.gradient,
        sortOrder: i + 1,
        isFeatured: true,
        isActive: true,
      },
      create: {
        slug: item.id,
        titleEn: item.title.en,
        titleBn: item.title.bn,
        subtitleEn: item.subtitle.en,
        subtitleBn: item.subtitle.bn,
        category: item.category,
        gradient: item.gradient,
        sortOrder: i + 1,
        isFeatured: true,
        isActive: true,
      },
    });
  }
  console.log(`  Upserted ${GALLERY_ITEMS.length} gallery items.`);

  // 5. Seed Bootstrap / Demo Users
  const isProduction = process.env.NODE_ENV === "production";
  const allowDemoUsers =
    !isProduction || process.env.SEED_DEMO_USERS === "true";
  const seedAdminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (seedAdminEmail && seedAdminPassword) {
    if (seedAdminPassword.length < 8) {
      throw new Error(
        "SEED_ADMIN_PASSWORD must be at least 8 characters long."
      );
    }
    const bootstrapAdminHash = await bcrypt.hash(seedAdminPassword, 10);
    await prisma.user.upsert({
      where: { email: seedAdminEmail },
      update: {
        fullName: "Ontor Operations Admin",
        passwordHash: bootstrapAdminHash,
        role: Role.SUPER_ADMIN,
        preferredLocale: "en",
        isActive: true,
      },
      create: {
        email: seedAdminEmail,
        fullName: "Ontor Operations Admin",
        passwordHash: bootstrapAdminHash,
        role: Role.SUPER_ADMIN,
        preferredLocale: "en",
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });
    console.log(`  Upserted bootstrap admin user (${seedAdminEmail}).`);
  } else if (seedAdminEmail || seedAdminPassword) {
    console.warn(
      "  Skipped bootstrap admin user: set both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD."
    );
  }

  if (allowDemoUsers) {
    const adminHash = await bcrypt.hash("OntorAdmin123!", 10);
    const clientHash = await bcrypt.hash("OntorClient123!", 10);

    await prisma.user.upsert({
      where: { email: "admin@ontorevents.com" },
      update: {
        fullName: "Ontor Operations Admin",
        phone: "+8801700000001",
        passwordHash: adminHash,
        role: Role.ADMIN,
        preferredLocale: "en",
        isActive: true,
      },
      create: {
        email: "admin@ontorevents.com",
        fullName: "Ontor Operations Admin",
        phone: "+8801700000001",
        passwordHash: adminHash,
        role: Role.ADMIN,
        preferredLocale: "en",
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });

    await prisma.user.upsert({
      where: { email: "client@ontorevents.com" },
      update: {
        fullName: "Tasnim Rahman",
        phone: "+8801711223344",
        passwordHash: clientHash,
        role: Role.CLIENT,
        preferredLocale: "en",
        isActive: true,
      },
      create: {
        email: "client@ontorevents.com",
        fullName: "Tasnim Rahman",
        phone: "+8801711223344",
        passwordHash: clientHash,
        role: Role.CLIENT,
        preferredLocale: "en",
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });
    console.log(
      "  Upserted demo users (admin@ontorevents.com, client@ontorevents.com)."
    );
  } else if (!seedAdminEmail || !seedAdminPassword) {
    console.log(
      "  Skipped demo users in production (set SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD or SEED_DEMO_USERS=true to opt in)."
    );
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
