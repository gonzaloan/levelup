"use client";
// The module you are riding, on a concept's sign: a stop per concept, filled if you have studied
// it, yellow where you are. Tapping it opens the route.
import Link from "next/link";
import { useStudyState } from "./practice/usePractice";
import { statusOf } from "./Mastered";

export function ModuleLine({ ids, id, href, label }: { ids: string[]; id: string; href: string; label: string }) {
  const [s] = useStudyState();
  return (
    <Link className="module-line" href={href}>
      <span className="ml-track" aria-hidden="true">{ids.map((x) => <i key={x} className={x === id ? "now" : statusOf(s, x) !== "none" ? "past" : undefined} />)}</span>
      <span className="ml-name">{label}</span>
    </Link>
  );
}
