// Hands the entry in: copies game/ and screenshots/ into the output folder and writes the dossier
// the bounty's scorer recomputes from the same files.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(out, { recursive: true });
cpSync(join(import.meta.dirname, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(import.meta.dirname, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  const target = join(out, 'dossier.json');
  writeFileSync(target, dossier);
  console.log(`wrote ${target} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.log(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
