// The network's two marks (docs/specs/look.md), for server and client components alike. Both are
// drawings: the name next to them is what a screen reader hears.
import { lineCode } from "@/lib/lines";

/** A line's plate: its code on its colour, as on a platform sign. Goes before the topic's name. */
export function Bullet({ line }: { line: string }) {
  return <span className="bul" data-line={line} aria-hidden="true">{lineCode(line)}</span>;
}

/** A concept's station number: a ring in the line's colour with the code and the number inside. */
export function Station({ line, no, size = "md" }: { line: string; no: number; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`stn stn-${size}`} data-line={line} aria-hidden="true">
      <b>{lineCode(line)}</b><i>{no}</i>
    </span>
  );
}
