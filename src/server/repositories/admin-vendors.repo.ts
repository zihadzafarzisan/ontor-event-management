import type { VendorApplicationStatus } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getMemory, tryDb } from "./memory-state";
import { recordAuditLog, type AuditActor } from "./audit-logs.repo";
import type { StoredVendorApplication } from "./types";

function mapPrismaVendor(v: {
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

export async function reviewVendorApplication(
  id: string,
  status: "APPROVED" | "REJECTED",
  actor: AuditActor,
  note?: string
): Promise<StoredVendorApplication | null> {
  const cleanNote = note?.trim();

  const result = await tryDb<{
    previousStatus: string;
    updated: StoredVendorApplication;
  } | null>(
    async () => {
      const existing = await prisma.vendorApplication.findUnique({
        where: { id },
      });
      if (!existing) return null;

      const mergedNotes = cleanNote
        ? existing.notes
          ? `${existing.notes} | Review note: ${cleanNote}`
          : `Review note: ${cleanNote}`
        : existing.notes;

      const row = await prisma.vendorApplication.update({
        where: { id },
        data: {
          status: status as VendorApplicationStatus,
          reviewedById: actor.id,
          notes: mergedNotes,
        },
      });
      return {
        previousStatus: existing.status,
        updated: mapPrismaVendor(row),
      };
    },
    () => {
      const mem = getMemory();
      const target = mem.vendorApplications.find((v) => v.id === id);
      if (!target) return null;
      const previousStatus = target.status;

      target.status = status;
      if (cleanNote) {
        target.notes = target.notes
          ? `${target.notes} | Review note: ${cleanNote}`
          : `Review note: ${cleanNote}`;
      }
      return { previousStatus, updated: { ...target } };
    }
  );

  if (!result) return null;
  const { previousStatus, updated } = result;

  const action = status === "APPROVED" ? "VENDOR_APPROVED" : "VENDOR_REJECTED";
  const summary = cleanNote
    ? `${status === "APPROVED" ? "Approved" : "Rejected"} vendor "${updated.businessName}" (${updated.category}). Note: ${cleanNote}`
    : `${status === "APPROVED" ? "Approved" : "Rejected"} vendor "${updated.businessName}" (${updated.category}).`;

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType: "VENDOR",
    entityId: updated.id,
    summary,
    before: { status: previousStatus },
    after: { status: updated.status, note: cleanNote ?? null },
  });

  return updated;
}
