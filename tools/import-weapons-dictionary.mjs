import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const [, , sourceArgument, outputArgument = "public/locales/rules/common-rules"] =
  process.argv;

if (!sourceArgument) {
  throw new Error(
    "Usage: node tools/import-weapons-dictionary.mjs <source.md> [output-directory]"
  );
}

const sourcePath = resolve(sourceArgument);
const outputDirectory = resolve(outputArgument);
const source = await readFile(sourcePath, "utf8");
const rows = source
  .split(/\r?\n/u)
  .map((line, index) => {
    const match = line.match(/^\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/u);
    if (!match) {
      if (line.trim()) {
        throw new Error(`Invalid row at line ${index + 1}: ${line}`);
      }
      return null;
    }

    return {
      source: match[1].replaceAll("\\&", "&"),
      translation: match[2].replaceAll("\\&", "&"),
    };
  })
  .filter(Boolean);

const uniqueRows = new Map();
const conflicts = [];
for (const row of rows) {
  if (!row.source || !row.translation) {
    throw new Error("Weapon names and translations must not be empty");
  }
  const previous = uniqueRows.get(row.source);
  if (previous && previous.translation !== row.translation) {
    conflicts.push(
      `${row.source}: "${previous.translation}" -> "${row.translation}"`
    );
  }
  uniqueRows.set(row.source, row);
}

const normalizedRows = [...uniqueRows.values()];

const createDictionary = (selectTitle) =>
  Object.fromEntries(
    normalizedRows.map((row) => [row.source, { title: selectTitle(row) }])
  );
const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

await Promise.all([
  writeFile(
    resolve(outputDirectory, "weapons.en.json"),
    serialize(createDictionary((row) => row.source)),
    "utf8"
  ),
  writeFile(
    resolve(outputDirectory, "weapons.fr.json"),
    serialize(createDictionary((row) => row.translation)),
    "utf8"
  ),
]);

console.log(
  `Imported ${normalizedRows.length} weapon translations from ${sourcePath}`
);
if (conflicts.length) {
  console.warn(`Kept the last occurrence for ${conflicts.length} conflicts:`);
  conflicts.forEach((conflict) => console.warn(`- ${conflict}`));
}
