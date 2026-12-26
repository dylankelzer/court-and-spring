/* Reads the Court & Barbell page this app is built from: its lines and the data embedded in it. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export const DATA_NAMES = ["SPEC", "MEALS", "REFS", "RATIONALE", "TENNIS_INFO", "ROADMAP", "DATA_SOURCES"];
const DATA_RE = /^const ([A-Z_]+) = (.*);\s*$/;

export function readBaseline(dir) {
  const file = path.join(dir, "index.html");
  if (!fs.existsSync(file)) throw new Error("No index.html in " + dir + ". Pass the Court & Barbell checkout with --baseline <folder>.");
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const first = lines.findIndex((l) => l.startsWith("const SPEC = JSON.parse('"));
  if (first < 0) throw new Error("The baseline page has no embedded SPEC line.");
  const data = {};
  DATA_NAMES.forEach((name, i) => {
    const m = DATA_RE.exec(lines[first + i]);
    if (!m || m[1] !== name) throw new Error("Expected the " + name + " data on line " + (first + i + 1) + " of the baseline page.");
    /* The line is data written by the baseline's own build: JSON in a string, or a JSON literal. */
    data[name] = vm.runInNewContext("(" + m[2] + ")", Object.create(null), { timeout: 5000 });
    /* Plain objects of this realm, whatever realm made them. */
    data[name] = JSON.parse(JSON.stringify(data[name]));
  });
  return { dir: dir, lines: lines, first: first, last: first + DATA_NAMES.length - 1, data: data };
}
