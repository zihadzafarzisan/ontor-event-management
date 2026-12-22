import type { Metadata } from "next";
import { ForgotResetPasswordCard } from "@/features/auth/ForgotResetPasswordCard";

export const metadata: Metadata = {
  title: "Reset Password | Ontor Event Management",
  description:
    "Request a password reset link or set a new password for your Ontor Event Management client portal account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawToken = Array.isArray(params.token) ? params.token[0] : params.token;
  const initialToken = typeof rawToken === "string" ? rawToken.trim() : "";

  return <ForgotResetPasswordCard initialToken={initialToken} />;
}
