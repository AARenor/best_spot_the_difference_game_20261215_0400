import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The hand-in. The grader gives a writable output folder (MAKEFUN_OUTPUT_DIR outside it), so this
// copies the game and its screenshots there and writes the dossier the judge reads, with the kit's own
// library so the two agree byte for byte. A refusal from the library is printed and fails the run.
//
// The caps below are the competition's own: 160 KiB of source text in the dossier, 4 screenshots of at
// most 256 KiB each, 993 files and 48 MiB under game/, and 1,000 bytes for any one path.
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  mkdirSync(output, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(import.meta.dirname, folder), join(output, folder), { recursive: true });
  }
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
  console.log(`Kite Loft handed in: ${output}/dossier.json`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
