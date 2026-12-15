// The hand-in for Paper Moon Cinema.
//
// The grader runs this on Node 22 with only /bot readable and /output writable: it copies the game
// and its screenshots into the output folder and writes the dossier the judge reads, with the kit's
// own copy of the dossier builder so the two agree byte for byte. MAKEFUN_OUTPUT_DIR stands in for
// /output when it is run by hand outside the grader.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The caps the gate holds an entry to, written once so the dossier and the gate cannot disagree.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const OUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const HERE = import.meta.dirname;

// game/ and screenshots/ are the whole deliverable; everything else in the repository is tooling.
const SHIPPED = ['game', 'screenshots'];

try {
  mkdirSync(OUT, { recursive: true });
  for (const name of SHIPPED) {
    cpSync(join(HERE, name), join(OUT, name), { recursive: true });
  }
  writeFileSync(join(OUT, 'dossier.json'), buildDossier(OUT, LIMITS));
  process.stdout.write('paper moon cinema: game, screenshots and dossier written to ' + OUT + '\n');
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  process.stderr.write(error.message + '\n');
  process.exitCode = 1;
}
