// Hands the entry in: copies game/ and screenshots/ into the output folder and writes the dossier
// the bounty's scorer recomputes from the same files. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The scorer's own caps: the first shapes the dossier's bytes, the rest refuse an entry the scorer
// would refuse, so a local run speaks in the same words the gate would use.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`wrote dossier.json, ${dossier.length} bytes`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: buildDossier refused this entry: ${error.message}`);
  process.exitCode = 1;
}
