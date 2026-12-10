// WCAG 2.1 contrast check for the Soulcraft v2 "Calm" token pairs (BRAND.md §1).
// Usage: node tools/contrast.mjs   (prints a table, exits 1 if any pair fails)
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const root = css.match(/:root\s*{([^}]*)}/)[1];
const tokens = {};
for (const m of root.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();

function parse(v) {
  v = v.trim();
  let m;
  if ((m = v.match(/^#([0-9a-f]{6})$/i))) {
    const n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255, 1];
  }
  if ((m = v.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+))?\s*\)$/i)))
    return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  throw new Error("Cannot parse colour " + v);
}
const composite = (fg, bg) => fg[3] >= 1 ? fg : fg.map((c, i) => i < 3 ? Math.round(fg[3] * c + (1 - fg[3]) * bg[i]) : 1);
function luminance([r, g, b]) {
  const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(fgName, bgName) {
  const bg = parse(tokens[bgName]);
  const fg = composite(parse(tokens[fgName]), bg);
  const [a, b] = [luminance(fg), luminance(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// [text token, background token, minimum, where it is used]
const pairs = [
  ["ink", "white", 4.5, "body on white sections"],
  ["ink", "tile", 4.5, "body on grey sections and tiles"],
  ["ink", "photo", 4.5, "story text on the portrait panel"],
  ["muted", "white", 4.5, "secondary text on white"],
  ["muted", "tile", 4.5, "secondary text on grey"],
  ["accent", "white", 4.5, "links, kickers, gains on white"],
  ["accent", "tile", 4.5, "links, kickers, gains on grey"],
  ["accent", "accent-soft", 4.5, "badge text"],
  ["white", "accent", 4.5, "button text"],
  ["white", "accent-hover", 4.5, "button text on hover"],
  ["on-dark", "night", 4.5, "body on the dark tile"],
  ["on-dark-muted", "night", 4.5, "secondary text on the dark tile"],
  ["accent-on-dark", "night", 4.5, "gain line on the dark tile"],
];

let failed = false;
const rows = pairs.map(([fg, bg, min, note]) => {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) failed = true;
  return { pair: `${fg} / ${bg}`, ratio: r.toFixed(2), min: `${min}:1`, result: ok ? "pass" : "FAIL", note };
});
const w = k => Math.max(...rows.map(r => String(r[k]).length), k.length);
const line = r => ["pair", "ratio", "min", "result", "note"].map(k => String(r[k]).padEnd(w(k))).join(" | ");
console.log("| " + line({ pair: "pair", ratio: "ratio", min: "min", result: "result", note: "note" }) + " |");
console.log("|" + ["pair", "ratio", "min", "result", "note"].map(k => "-".repeat(w(k) + 2)).join("|") + "|");
for (const r of rows) console.log("| " + line(r) + " |");
if (failed) { console.error("\nContrast check FAILED"); process.exit(1); }
console.log("\nAll pairs pass WCAG AA.");
