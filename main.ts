// DealRadar BF — hand-in program for black-friday-deal-finder-01 (Node 22, stdlib only).
// The site itself is the static app/ folder next to this file: plain files, no build
// step, nothing loaded over the network. This program copies app/ and screenshots/
// into the output directory and writes dossier.json with the vendored make.fun
// library, byte for byte the way the scorer rebuilds it — so vendor/ stays untouched.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(outputDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoDir, "screenshots"))) {
  cpSync(join(repoDir, "screenshots"), shotsDir, { recursive: true });
}

// The caps below mirror the scorer's own limits, so a local run refuses anything
// the gate would refuse: at most 4 screenshots of 256 KiB each, at most 993 app
// entries and 16 MiB of app files, dossier text capped at 160 KiB.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};
writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, dossierOptions));
