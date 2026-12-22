import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { computeWebhookSignature } from "@/server/payments/gateways";
import { getSandboxPaymentByRef } from "@/server/repositories/online-payments.repo";
import { SandboxCheckoutView } from "@/features/payments/SandboxCheckoutView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sandbox Payment Checkout",
  description:
    "Local sandbox checkout for testing SSLCommerz, bKash, and Nagad BDT advance payments.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SandboxCheckoutPage(props: {
  params: Promise<{ txId: string }>;
}) {
  const { txId } = await props.params;
  const decodedTxId = decodeURIComponent(txId);
  const summary = await getSandboxPaymentByRef(decodedTxId);

  if (!summary) {
    return (
      <div className="min-h-[70vh] bg-ivory py-16">
        <div className="section-container max-w-lg">
          <div className="rounded-2xl border border-card-border bg-white p-8 text-center shadow-sm space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
            <h1 className="text-xl font-bold text-navy">
              Sandbox Transaction Not Found
            </h1>
            <p className="text-xs text-navy/70">
              No pending online payment was found for reference{" "}
              <span className="font-mono font-semibold text-navy">
                {decodedTxId}
              </span>
              . Start a new checkout from your My Events Portal.
            </p>
            <div className="pt-2">
              <Link href="/my" className="btn-gold text-xs py-2.5 px-5">
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to /my
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const successSignature = computeWebhookSignature(
    summary.payment.provider,
    summary.payment.transactionRef,
    summary.payment.amountBdt,
    "SUCCESS"
  );

  const failedSignature = computeWebhookSignature(
    summary.payment.provider,
    summary.payment.transactionRef,
    summary.payment.amountBdt,
    "FAILED"
  );

  return (
    <SandboxCheckoutView
      summary={summary}
      successSignature={successSignature}
      failedSignature={failedSignature}
    />
  );
}
