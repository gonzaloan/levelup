// The lettering: Anybody (SIL OFL, licence next to the file), one variable file with weight and
// width, so a short name can be wide and a long Spanish title narrow. Reading stays in Sofia Sans.
import localFont from "next/font/local";

export const display = localFont({ src: "./fonts/anybody.woff2", weight: "500 900", variable: "--f-anybody", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 130%" }], adjustFontFallback: false, fallback: ["ui-sans-serif", "system-ui", "sans-serif"] });
