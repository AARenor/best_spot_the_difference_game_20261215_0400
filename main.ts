// main.ts — hands the Spice Row entry in: it copies game/ and screenshots/ into the output directory and writes
// the make.fun dossier there with the kit's own buildDossier, then prints a one-line summary on stdout.
// Run it locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

/** What the bounty's gate allows: the text cap in bytes, four screenshots of at most 256 KiB each, and game/. */
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

interface Walked {
  /** Every file under the root, as a POSIX path relative to it, in code-unit order. */
  files: string[];
  /** Every directory under the root, likewise (the root itself is not listed). */
  directories: string[];
  /** The files' sizes, summed. */
  bytes: number;
}

/** Every file and directory under `root`, walked once. */
function walk(root: string): Walked {
  const files: string[] = [];
  const directories: string[] = [];
  let bytes = 0;
  const visit = (rel: string): void => {
    for (const name of readdirSync(rel === '' ? root : join(root, rel)).sort()) {
      const path = rel === '' ? name : `${rel}/${name}`;
      const stat = statSync(join(root, path));
      if (stat.isDirectory()) {
        directories.push(path);
        visit(path);
      } else {
        files.push(path);
        bytes += stat.size;
      }
    }
  };
  visit('');
  return { files, directories, bytes };
}

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(source, 'game'), join(output, 'game'), { recursive: true });
cpSync(join(source, 'screenshots'), join(output, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  const tree = walk(join(output, 'game'));
  const shots = readdirSync(join(output, 'screenshots')).sort();
  console.log(
    `dossier.json ${dossier.length} bytes; game/ ${tree.files.length} files, ${tree.directories.length} directories, ` +
      `${tree.bytes} bytes; screenshots ${shots.join(', ')}`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`${err.message}\nNo dossier was written.`);
  process.exitCode = 1;
}
