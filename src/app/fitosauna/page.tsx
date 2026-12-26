import { notFound } from "next/navigation";
import { FEATURES } from "@/features/feature-flags";
import { FitosaunaPage } from "@/features/fitosauna/FitosaunaPage";

export default function FitosaunaRoutePage() {
  if (!FEATURES.fitosaunaClone) {
    notFound();
  }
  return <FitosaunaPage />;
}
