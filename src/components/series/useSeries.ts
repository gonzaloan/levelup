"use client";
import { useCallback, useEffect, useState } from "react";
import { loadSeries, saveSeries, SERIES_EVENT, type SeriesState } from "@/lib/series";

/** The reader's place in the story, in step across components and tabs. null until mounted. */
export function useSeries() {
  const [state, setState] = useState<SeriesState | null>(null);
  useEffect(() => {
    const sync = () => setState(loadSeries());
    sync();
    window.addEventListener(SERIES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(SERIES_EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);
  const update = useCallback((fn: (s: SeriesState) => void) => {
    const s = loadSeries();
    fn(s);
    saveSeries(s);
    setState({ ...s });
  }, []);
  return [state, update] as const;
}
