"use client";
// A small Python editor: a textarea over its colored copy, so it keeps every native behavior (keys,
// paste, a11y, phone keyboards) and ships no editor library. Tab and Shift+Tab indent by 4, Enter
// keeps the indent (and adds 4 after ":"), Ctrl/⌘ + Enter runs.
import { useMemo, useRef } from "react";
import { tokenize } from "@/lib/practice/pyhl";
import { eq } from "../lesson/text";

export function Colored({ code }: { code: string }) {
  const tokens = useMemo(() => tokenize(code), [code]);
  return <>{tokens.map((tk, i) => (tk.k ? <span key={i} className={`t-${tk.k}`}>{tk.s}</span> : tk.s))}</>;
}

/** A sentence about code: what is between `backticks` is set as code. */
export function Words({ text }: { text: string }) {
  return <>{text.split("`").map((x, i) => (i % 2 ? <code key={i}>{x}</code> : eq(x)))}</>;
}

export function Editor({ value, onChange, onRun, onFocus, onPaste, rows, label = "Python" }: {
  value: string; onChange: (v: string) => void; onRun: () => void; onFocus?: () => void; onPaste?: (e: React.ClipboardEvent) => void; rows: number; label?: string;
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  const hl = useRef<HTMLPreElement>(null);
  // The colored copy under the textarea follows its scroll, so they stay aligned.
  const syncScroll = () => { if (hl.current && area.current) { hl.current.scrollTop = area.current.scrollTop; hl.current.scrollLeft = area.current.scrollLeft; } };
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const { selectionStart: a, selectionEnd: b, value: v } = ta;
    const put = (text: string, from: number, to: number, caret: number) => {
      onChange(v.slice(0, from) + text + v.slice(to));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = caret; });
    };
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); onRun(); return; }
    const lineStart = v.lastIndexOf("\n", a - 1) + 1;
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const n = v.slice(lineStart, lineStart + 4).match(/^ */)![0].length;
        if (n) put("", lineStart, lineStart + n, Math.max(lineStart, a - n));
      } else put("    ", a, b, a + 4);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const line = v.slice(lineStart, a);
      const indent = line.match(/^ */)![0] + (line.trimEnd().endsWith(":") ? "    " : "");
      put("\n" + indent, a, b, a + 1 + indent.length);
    }
  };
  return (
    <div className="cr-editor">
      {/* Line numbers: the textarea grows with the code (rows), so the gutter never needs to scroll. */}
      <pre className="cr-gutter" aria-hidden="true">{value.split("\n").map((_, i) => `${i + 1}\n`).join("")}</pre>
      <pre ref={hl} className="cr-hl" aria-hidden="true"><Colored code={value} />{"\n"}</pre>
      <textarea ref={area} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey} onScroll={syncScroll} wrap="off" onFocus={onFocus} onPaste={onPaste}
        spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" aria-label={label} rows={rows} />
    </div>
  );
}
