// Hands in game/, screenshots/, and the scorer's dossier.json.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const dossierPath = join(output, 'dossier.json');

try {
  mkdirSync(output, { recursive: true });
  for (const directory of ['game', 'screenshots']) {
    cpSync(join(source, directory), join(output, directory), { recursive: true });
  }

  // The caps are the gate's own, so a run that writes a dossier the gate would refuse fails here first.
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(dossierPath, dossier);
  console.log(`main.ts: wrote ${dossierPath} (${dossier.byteLength} bytes)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
