// The network (docs/specs/look.md): every topic is a line with a colour and a short code, every
// concept a station with a number (its place in the topic). Colours live in globals.css under
// [data-line="<topic id>"]; the codes live here because the pages print them. A code never stands
// alone: the topic's name is always next to it, or read out by the link around it.
export const LINE_CODE: Record<string, string> = {
  foundations: "LLM", prompting: "CTX", rag: "RAG", agents: "AGT", evals: "EVL", training: "TUN", inference: "INF", security: "SEC",
  architecture: "ARC", design: "DSN", ml: "ML", mlops: "OPS", systems: "DIS", sysdesign: "SYS", coding: "COD", leadership: "STF",
};
export const lineCode = (line: string) => LINE_CODE[line] ?? line.slice(0, 3).toUpperCase();
