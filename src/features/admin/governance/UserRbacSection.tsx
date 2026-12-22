"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  RefreshCw,
  ShieldAlert,
  UserCog,
  Users,
} from "lucide-react";
import type { AdminToast, ApiErrorPayload, UserRole } from "../types";
import { extractList } from "../helpers";

export interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  preferredLocale: "en" | "bn";
  isActive: boolean;
  createdAt: string;
}

export interface UserRbacSectionProps {
  currentUserId: string;
  canAdmin: boolean;
  isEn: boolean;
  onNotify: (toast: AdminToast) => void;
  onUserUpdated?: () => void;
}

const ROLES: UserRole[] = ["CLIENT", "COORDINATOR", "ADMIN", "SUPER_ADMIN"];

export function UserRbacSection({
  currentUserId,
  canAdmin,
  isEn,
  onNotify,
  onUserUpdated,
}: UserRbacSectionProps) {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!canAdmin) return;
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/v1/admin/users", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setUsers(extractList<AdminUserRow>(json.data, "users"));
      }
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Failed to load user directory."
          : "ব্যবহারকারীর তালিকা লোড করা যায়নি।",
      });
    } finally {
      setLoadingUsers(false);
    }
  }, [canAdmin, isEn, onNotify]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleUpdateUser = async (
    target: AdminUserRow,
    patch: { role?: UserRole; isActive?: boolean }
  ) => {
    setBusyUserId(target.id);
    try {
      const res = await fetch(
        `/api/v1/admin/users/${encodeURIComponent(target.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );
      const json = (await res.json()) as {
        data?: AdminUserRow;
      } & ApiErrorPayload;

      if (!res.ok || !json.data) {
        onNotify({
          type: "error",
          text:
            json.error?.message ||
            (isEn ? "Failed to update user." : "ব্যবহারকারী আপডেট করা যায়নি।"),
        });
        return;
      }

      const updated = json.data;
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      onNotify({
        type: "success",
        text: isEn
          ? `Updated ${updated.email} (${updated.role}, ${updated.isActive ? "Active" : "Inactive"}).`
          : `${updated.email} আপডেট হয়েছে (${updated.role})।`,
      });
      onUserUpdated?.();
    } catch {
      onNotify({
        type: "error",
        text: isEn
          ? "Network error while updating user."
          : "ব্যবহারকারী আপডেটের সময় নেটওয়ার্ক ত্রুটি হয়েছে।",
      });
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-card-border bg-white shadow-sm overflow-hidden">
      <div className="border-b border-card-border px-5 py-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <UserCog className="h-5 w-5 text-teal" />
            {isEn ? "User & Role Management" : "ব্যবহারকারী ও রোল ব্যবস্থাপনা"}
          </h2>
          <p className="text-xs text-navy/65">
            {isEn
              ? "Assign staff permissions and control account activation. Self-deactivation is blocked."
              : "স্টাফ রোল নির্ধারণ ও অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয় করুন। নিজের অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না।"}
          </p>
        </div>
        {canAdmin && (
          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={loadingUsers}
            className="inline-flex items-center gap-1.5 rounded-lg border border-card-border bg-ivory px-3 py-1.5 text-xs font-semibold text-navy hover:border-teal transition cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingUsers ? "animate-spin" : ""}`}
            />
            {isEn ? "Refresh" : "রিফ্রেশ"}
          </button>
        )}
      </div>

      {!canAdmin ? (
        <div className="p-6 text-center text-xs text-navy/70 flex flex-col items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-amber-600" />
          <span>
            {isEn
              ? "ADMIN or SUPER_ADMIN access required to view and modify user roles."
              : "ব্যবহারকারী ও রোল ব্যবস্থাপনার জন্য ADMIN অনুমতি প্রয়োজন।"}
          </span>
        </div>
      ) : loadingUsers ? (
        <div className="p-8 text-center text-xs text-navy/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-teal" />
          {isEn ? "Loading users..." : "ব্যবহারকারী লোড হচ্ছে..."}
        </div>
      ) : users.length === 0 ? (
        <div className="p-8 text-center text-xs text-navy/60">
          <Users className="mx-auto mb-2 h-5 w-5 text-navy/35" />
          {isEn ? "No user accounts found." : "কোনো ব্যবহারকারী পাওয়া যায়নি।"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-[10px] uppercase tracking-wider text-navy/65">
              <tr>
                <th className="px-5 py-3">{isEn ? "User" : "ব্যবহারকারী"}</th>
                <th className="px-5 py-3">{isEn ? "Phone" : "ফোন"}</th>
                <th className="px-5 py-3">{isEn ? "Role" : "রোল"}</th>
                <th className="px-5 py-3">{isEn ? "Status" : "অবস্থা"}</th>
                <th className="px-5 py-3 text-right">{isEn ? "Access" : "অ্যাক্সেস"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                const busy = busyUserId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3">
                      <div className="font-bold text-navy flex items-center gap-1.5">
                        <span>{u.fullName}</span>
                        {isSelf && (
                          <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-gold-dark">
                            {isEn ? "You" : "আপনি"}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-navy/65">{u.email}</div>
                    </td>
                    <td className="px-5 py-3 text-navy/75">
                      {u.phone || "-"}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        aria-label={`Role for ${u.email}`}
                        value={u.role}
                        disabled={busy}
                        onChange={(e) =>
                          void handleUpdateUser(u, {
                            role: e.target.value as UserRole,
                          })
                        }
                        className="rounded-lg border border-card-border bg-white px-2.5 py-1.5 text-xs font-semibold text-navy focus:border-teal focus:outline-none disabled:opacity-50"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                          u.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-rose-200 bg-rose-50 text-rose-800"
                        }`}
                      >
                        {u.isActive
                          ? isEn
                            ? "Active"
                            : "সক্রিয়"
                          : isEn
                            ? "Inactive"
                            : "নিষ্ক্রিয়"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        disabled={busy || (isSelf && u.isActive)}
                        title={
                          isSelf && u.isActive
                            ? isEn
                              ? "Cannot deactivate your own session"
                              : "নিজের অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না"
                            : undefined
                        }
                        onClick={() =>
                          void handleUpdateUser(u, { isActive: !u.isActive })
                        }
                        className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          u.isActive
                            ? "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {u.isActive
                          ? isEn
                            ? "Deactivate"
                            : "নিষ্ক্রিয় করুন"
                          : isEn
                            ? "Activate"
                            : "সক্রিয় করুন"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
