import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const localesDir = path.resolve(process.cwd(), "locales");
const files = fs.readdirSync(localesDir).filter((file) => file.endsWith(".json")).sort();
const flatten = (value, prefix = "") => Object.entries(value).flatMap(([key, child]) => {
  const fullKey = prefix ? `${prefix}.${key}` : key;
  return child && typeof child === "object" ? flatten(child, fullKey) : [fullKey];
});

const localeKeys = new Map(
  files.map((file) => [file, new Set(flatten(JSON.parse(fs.readFileSync(path.join(localesDir, file), "utf8"))))])
);
const reference = localeKeys.get("en.json");
if (!reference) throw new Error("Missing locales/en.json");

const errors = [];
for (const [file, keys] of localeKeys) {
  const missing = [...reference].filter((key) => !keys.has(key));
  const extra = [...keys].filter((key) => !reference.has(key));
  if (missing.length || extra.length) {
    if (missing.length) errors.push(`${file}: missing ${missing.join(", ")}`);
    if (extra.length) errors.push(`${file}: extra ${extra.join(", ")}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Locale key check passed for ${files.length} files.`);
