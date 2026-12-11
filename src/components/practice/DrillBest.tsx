"use client";
import { useEffect, useState } from "react";
import { bestScores, loadDrills } from "@/lib/drills";

/** A drill's best self-assessed score in lists, from this browser's attempts. */
export function DrillBest({ id }: { id: string }) {
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => { setBest(bestScores(loadDrills().attempts)[id] ?? null); }, [id]);
  return best === null ? null : <span className="cr-solved-mark drill-best" aria-label={`best ${best}/100`}>{best}</span>;
}
