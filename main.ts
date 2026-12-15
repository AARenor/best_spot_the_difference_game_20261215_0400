// Hands the entry in: copies game/ and screenshots/ from beside this file into the output folder and
// writes the dossier.json the bounty's scorer recomputes from those same files.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p /tmp/mfsplit && MAKEFUN_OUTPUT_DIR=/tmp/mfsplit node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The scorer's own caps. `text_max_bytes` shapes how much of the source the dossier's text carries; the
// rest refuse an entry the scorer would refuse, so a local run speaks in the same words the gate uses.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

mkdirSync(out, { recursive: true });

if (existsSync(gameDir)) {
  cpSync(gameDir, join(out, 'game'), { recursive: true });
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true, force: true });
}

try {
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: buildDossier refused this entry: ${error.message}`);
  process.exitCode = 1;
}
