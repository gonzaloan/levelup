"use client";
import { useEffect, useState } from "react";
import { loadCode } from "@/lib/practice/code-store";

/** "✓" next to a problem in lists, from this browser's solved marks. */
export function SolvedMark({ id }: { id: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { setOk(!!loadCode().solved[id]); }, [id]);
  return ok ? <span className="cr-solved-mark" title="✓">✓</span> : null;
}

/** A pattern's count on the coding index: "3/10" with a bar once you have solved one, the plain
 *  total before that (the same quiet rule as the path's modules). */
export function SolvedCount({ ids }: { ids: string[] }) {
  const [k, setK] = useState(0);
  useEffect(() => { const solved = loadCode().solved; setK(ids.filter((id) => solved[id]).length); }, [ids]);
  if (!k) return <span className="mr-count mr-quiet">{ids.length}</span>;
  return <><span className="mr-count">{k}/{ids.length}</span><span className="mr-bar"><span style={{ width: `${Math.round((100 * k) / ids.length)}%` }} /></span></>;
}
