"use client";
import { useParams } from "next/navigation";
import { ErrorView } from "@/components/Recover";

// A page that breaks keeps the header and the tabs: only its content is replaced.
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  return <ErrorView error={error} reset={reset} locale={useParams()?.locale === "en" ? "en" : "es"} />;
}
