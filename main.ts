// Hands the Spice Row game in: copies game/ and screenshots/ into the output directory and writes a
// dossier.json built by the kit's buildDossier, printing a one-line summary on stdout.
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** What the bounty's gate allows: the text cap in bytes, four screenshots of 256 KiB each, and the game/ caps. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** One entry under a root: its path relative to the root, whether it is a directory, and its size in bytes. */
interface Entry {
  path: string;
  dir: boolean;
  bytes: number;
}

/** Every file and directory under `root`, depth first, in name order; the root itself is not listed. */
function walk(root: string, prefix = ''): Entry[] {
  const out: Entry[] = [];
  for (const name of readdirSync(join(root, prefix)).sort()) {
    const path = prefix === '' ? name : `${prefix}/${name}`;
    const full = join(root, path);
    const info = statSync(full);
    const dir = info.isDirectory();
    out.push({ path, dir, bytes: dir ? 0 : info.size });
    if (dir) out.push(...walk(root, path));
  }
  return out;
}

/** How many files a list of entries holds, and their bytes summed. */
function tally(entries: Entry[]): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const e of entries) {
    if (e.dir) continue;
    files += 1;
    bytes += e.bytes;
  }
  return { files, bytes };
}

mkdirSync(output, { recursive: true });
cpSync(join(source, 'game'), join(output, 'game'), { recursive: true });
cpSync(join(source, 'screenshots'), join(output, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(output, caps);
  const target = join(output, 'dossier.json');
  writeFileSync(target, dossier);
  const game = tally(walk(join(output, 'game')));
  const shots = walk(join(output, 'screenshots')).filter((e) => !e.dir).map((e) => e.path);
  console.log(
    `dossier.json: ${dossier.byteLength} bytes; game/: ${game.files} files, ${game.bytes} bytes; screenshots: ${shots.length > 0 ? shots.join(', ') : 'none'}`,
  );
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`${error.message}\nno dossier was written`);
  process.exitCode = 1;
}
