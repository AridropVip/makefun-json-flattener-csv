// Flatten a JSON array of objects into a dotted-column CSV table.
// Reads the single file in /input (<id>.in), writes /output/<id>.out.
// Local fallback: stdin -> stdout when /input holds no .in file.
//
// Rules: nested plain objects flatten with "."-joined keys; arrays stay
// compact JSON; null and missing fields are empty cells; columns are all
// flattened names sorted lexicographically (UTF-16 code-unit order, i.e.
// JavaScript's default string sort); rows keep input order; a field is
// quoted exactly when it contains a comma, a double quote, LF or CR,
// with inner quotes doubled (RFC 4180 style). Node standard library only.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

function csvField(s) {
  if (s.indexOf('"') !== -1) return '"' + s.replaceAll('"', '""') + '"';
  if (s.indexOf(",") !== -1 || s.indexOf("\n") !== -1 ||
      s.indexOf("\r") !== -1) return '"' + s + '"';
  return s;
}

function cellText(value) {
  if (value === null) return "";
  const t = typeof value;
  if (t === "string") return value;
  if (t === "number" || t === "boolean") return String(value);
  return JSON.stringify(value); // arrays
}

function flattenInto(obj, prefix, row, columns) {
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    const name = prefix === "" ? key : prefix + "." + key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flattenInto(value, name, row, columns);
    } else {
      row[name] = cellText(value);
      columns.add(name);
    }
  }
}

function solve(text) {
  const data = JSON.parse(text);
  const columns = new Set();
  const rows = new Array(data.length);
  for (let i = 0; i < data.length; i++) {
    const row = Object.create(null);
    flattenInto(data[i], "", row, columns);
    rows[i] = row;
  }
  const header = Array.from(columns).sort();
  const lines = new Array(rows.length + 1);
  lines[0] = header.map(csvField).join(",");
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cells = new Array(header.length);
    for (let j = 0; j < header.length; j++) {
      const v = row[header[j]];
      cells[j] = v === undefined ? "" : csvField(v);
    }
    lines[i + 1] = cells.join(",");
  }
  return lines.join("\n") + "\n";
}

let inputName = null;
if (existsSync("/input")) {
  for (const name of readdirSync("/input").sort()) {
    if (name.endsWith(".in")) { inputName = name; break; }
  }
}
if (inputName !== null) {
  const text = readFileSync("/input/" + inputName, "utf8");
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + inputName.slice(0, -3) + ".out", solve(text));
} else {
  process.stdout.write(solve(readFileSync(0, "utf8")));
}
