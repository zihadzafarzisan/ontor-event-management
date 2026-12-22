import crypto from "node:crypto";
import { prisma } from "@/server/db/prisma";
import { getMemory, makeId, tryDb } from "./memory-state";
import type { StoredNewsletterSub, StoredVendorApplication } from "./types";

function mapNewsletterRow(sub: {
  id: string;
  email: string;
  locale: string;
  status: string;
  verifyToken: string;
  confirmedAt: Date | null;
  createdAt: Date;
}): StoredNewsletterSub {
  return {
    id: sub.id,
    email: sub.email,
    locale: sub.locale === "bn" ? "bn" : "en",
    status: sub.status as StoredNewsletterSub["status"],
    verifyToken: sub.verifyToken,
    confirmedAt: sub.confirmedAt ? sub.confirmedAt.toISOString() : null,
    createdAt: sub.createdAt.toISOString(),
  };
}

function mapVendorRow(v: {
  id: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  serviceCategory: string;
  coverageAreas: string[];
  portfolioUrl: string | null;
  notes: string | null;
  status: string;
  createdAt: Date;
}): StoredVendorApplication {
  return {
    id: v.id,
    businessName: v.businessName,
    contactName: v.contactPerson,
    phone: v.phone,
    email: v.email,
    category: v.serviceCategory,
    serviceAreas: v.coverageAreas,
    portfolioUrl: v.portfolioUrl,
    notes: v.notes,
    status: v.status as StoredVendorApplication["status"],
    createdAt: v.createdAt.toISOString(),
  };
}

export async function subscribeNewsletter(
  email: string,
  locale: "en" | "bn"
): Promise<{ subscriber: StoredNewsletterSub; token: string }> {
  const normalized = email.trim().toLowerCase();
  const token = crypto.randomBytes(20).toString("hex");

  return tryDb(
    async () => {
      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { email: normalized },
      });

      const sub = existing
        ? await prisma.newsletterSubscriber.update({
            where: { email: normalized },
            data: {
              locale,
              status:
                existing.status === "SUBSCRIBED"
                  ? "SUBSCRIBED"
                  : "PENDING_CONFIRM",
              verifyToken: existing.verifyToken || token,
            },
          })
        : await prisma.newsletterSubscriber.create({
            data: {
              email: normalized,
              locale,
              status: "PENDING_CONFIRM",
              verifyToken: token,
            },
          });

      const subscriber = mapNewsletterRow(sub);
      return { subscriber, token: subscriber.verifyToken };
    },
    () => {
      const mem = getMemory();
      const existing = mem.newsletterSubs.find(
        (s) => s.email.toLowerCase() === normalized
      );
      if (existing) {
        existing.locale = locale;
        return { subscriber: existing, token: existing.verifyToken };
      }
      const subscriber: StoredNewsletterSub = {
        id: makeId("nws"),
        email: normalized,
        locale,
        status: "PENDING_CONFIRM",
        verifyToken: token,
        confirmedAt: null,
        createdAt: new Date().toISOString(),
      };
      mem.newsletterSubs.unshift(subscriber);
      return { subscriber, token };
    }
  );
}

export async function confirmNewsletter(
  token: string
): Promise<StoredNewsletterSub | null> {
  const cleaned = token.trim();
  if (!cleaned) return null;

  return tryDb(
    async () => {
      const existing = await prisma.newsletterSubscriber.findUnique({
        where: { verifyToken: cleaned },
      });
      if (!existing) return null;

      const updated = await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          status: "SUBSCRIBED",
          confirmedAt: new Date(),
        },
      });

      return mapNewsletterRow(updated);
    },
    () => {
      const mem = getMemory();
      const existing = mem.newsletterSubs.find(
        (s) => s.verifyToken === cleaned
      );
      if (!existing) return null;
      existing.status = "SUBSCRIBED";
      existing.confirmedAt = new Date().toISOString();
      return existing;
    }
  );
}

export async function createVendorApplication(input: {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
  serviceAreas: string[];
  portfolioUrl?: string;
  notes?: string;
}): Promise<StoredVendorApplication> {
  return tryDb(
    async () => {
      const created = await prisma.vendorApplication.create({
        data: {
          businessName: input.businessName.trim(),
          contactPerson: input.contactName.trim(),
          phone: input.phone.trim(),
          email: input.email.trim().toLowerCase(),
          serviceCategory: input.category.trim(),
          coverageAreas: input.serviceAreas,
          portfolioUrl: input.portfolioUrl?.trim() || null,
          notes: input.notes?.trim() || null,
          status: "SUBMITTED",
        },
      });

      return mapVendorRow(created);
    },
    () => {
      const mem = getMemory();
      const record: StoredVendorApplication = {
        id: makeId("vnd"),
        businessName: input.businessName.trim(),
        contactName: input.contactName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim().toLowerCase(),
        category: input.category.trim(),
        serviceAreas: input.serviceAreas,
        portfolioUrl: input.portfolioUrl?.trim() || null,
        notes: input.notes?.trim() || null,
        status: "SUBMITTED",
        createdAt: new Date().toISOString(),
      };
      mem.vendorApplications.unshift(record);
      return record;
    }
  );
}

export async function listVendorApplications(): Promise<
  StoredVendorApplication[]
> {
  return tryDb(
    async () => {
      const rows = await prisma.vendorApplication.findMany({
        orderBy: { createdAt: "desc" },
      });
      return rows.map(mapVendorRow);
    },
    () => {
      const mem = getMemory();
      return [...mem.vendorApplications];
    }
  );
}
