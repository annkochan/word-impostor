// main.ts - the hand-in program for the WORD IMPOSTOR entry.
//
// The game itself is the static site in app/ (index.html, style.css and ES
// modules, no build step, nothing loaded over the network). This program
// copies app/ and screenshots/ into the output folder and writes
// dossier.json there with the vendored make.fun library, exactly as the
// grader expects. vendor/makefun-frontend.ts must stay byte-for-byte the
// kit's copy: the scorer rebuilds the dossier with its own copy and
// compares.
//
// The entry: WORD IMPOSTOR, a detective word game in a case-file design
// (paper sheet, evidence-tag letter tiles, a red LIAR stamp). 60 hand-written
// cases in app/data.js; a run is 10 cases, two phases each — expose the one
// lying letter, then spell the word from the honest tiles.
//
// Run it the way the grader does, or locally with an output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(root, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(root, "screenshots");
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`WORD IMPOSTOR hand-in written to ${outputDir} (app/, screenshots/, dossier.json)`);
