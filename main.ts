import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The hand-in: copy the game and its screenshots to the output folder the grader gives, then write
// the dossier the judge reads, with the kit's own copy of the library so the two agree byte for byte.
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
try {
  mkdirSync(output, { recursive: true });
  for (const dir of ['game', 'screenshots']) {
    cpSync(join(import.meta.dirname, dir), join(output, dir), { recursive: true });
  }
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(output, 'dossier.json'), dossier);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
