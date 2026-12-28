// The story's drawings on a page: faces, Pío, stamps (public/art, made by `npm run art`). All are
// plain images; the ones that only repeat a name next to them are hidden from screen readers.
/* eslint-disable @next/next/no-img-element -- small static SVGs, nothing to optimise */
import type { Line, Mood, Who } from "@/lib/series";
import type { Locale } from "@/lib/types";
import c from "./series.module.css";

/** A face on its plate. `you` has no face: it is the reader. */
export function Face({ who, mood = "calm", size = 56 }: { who: Who; mood?: Mood; size?: number }) {
  if (who === "you") return null;
  return <span className={`${c.face} ${c[`f-${who}`] ?? ""}`} style={{ ["--fs" as string]: `${size}px` }} aria-hidden="true"><img src={`/art/face/${who}-${mood}.svg`} alt="" width={size} height={size} loading="lazy" /></span>;
}

/** Someone says one thing: the face, the name and a speech bubble. */
export function Says({ line, size = 56, children }: { line: Line; size?: number; children?: React.ReactNode }) {
  return (
    <div className={c.says}>
      <Face who={line.who} mood={line.mood} size={size} />
      <div className={c.bubble}><b>{line.name}</b><p>{line.say}</p>{children}</div>
    </div>
  );
}

export function Pio({ gear, size = 120 }: { gear: number; size?: number }) {
  return <img className={c.pio} src={`/art/pio/${gear}.svg`} alt="" width={size} height={size} />;
}

/** A module's stamp in its line's colour: earned (postmarked), the current one, or still to come. */
export function Stamp({ id, line, state = "ahead", alt = "", big }: { id: string; line: string; state?: "done" | "here" | "ahead"; alt?: string; big?: boolean }) {
  return (
    <span className={`${c.stamp} ${c[state]}${big ? ` ${c.big}` : ""}`} data-line={line}>
      <img src={`/art/stamp/${id}.svg`} alt={alt} width={120} height={150} loading={big ? "eager" : "lazy"} />
      {state === "done" && <Postmark />}
    </span>
  );
}

/** The cancellation: two rings and waves, as a post office would leave it. */
function Postmark() {
  return (
    <svg className={c.postmark} viewBox="0 0 90 60" aria-hidden="true">
      <circle cx="28" cy="30" r="22" /><circle cx="28" cy="30" r="15" />
      <path d="M20 30l6 6 11-12" /><path d="M52 16q5-4 10 0t10 0 10 0M54 26q5-4 10 0t10 0 10 0M54 36q5-4 10 0t10 0 10 0M52 46q5-4 10 0t10 0 10 0" />
    </svg>
  );
}

export const EP = (locale: Locale, no: number) => `${locale === "es" ? "Episodio" : "Episode"} ${no}`;
