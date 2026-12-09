// Give each release of a game asset its own browser cache entry.
// Run locally after editing Sumward. Pages also runs this before uploading.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const game = path.resolve(__dirname, "../Sumward");
const entry = path.join(game, "index.html");
const original = fs.readFileSync(entry, "utf8");
const versioned = original.replace(
  /\b(src|href)="(style\.css|src\/[\w-]+\.js)(?:\?v=[\da-f]+)?"/g,
  (_, attribute, file) => {
    const source = fs.readFileSync(path.join(game, file), "utf8").replace(/\r\n/g, "\n");
    const hash = createHash("sha256").update(source).digest("hex").slice(0, 12);
    return `${attribute}="${file}?v=${hash}"`;
  }
);
if (versioned !== original) fs.writeFileSync(entry, versioned);
