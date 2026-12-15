// The entry: copies the game and its screenshots into the output folder and writes the dossier
// the bounty reads. Node 22 runs this file as it is; nothing is installed.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DossierError, buildDossier } from './vendor/makefun-game.ts';

const root: string = import.meta.dirname;
const out: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dossier: Uint8Array = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  const target: string = join(out, 'dossier.json');
  writeFileSync(target, dossier);
  console.log(`wrote ${target}, ${dossier.byteLength} bytes`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
