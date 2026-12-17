// Puts the pinned Pyodide release in public/pyodide/<version>/.
// Core files come from the npm package. Library wheels come from jsDelivr once,
// and each wheel is checked against the SHA-256 in Pyodide's lock file.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const LIBRARIES = ['numpy', 'pandas', 'matplotlib', 'pydantic', 'tzdata'];
const CORE_FILES = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

const source = new URL('../node_modules/pyodide/', import.meta.url);
const { version } = JSON.parse(await readFile(new URL('package.json', source), 'utf8'));
const { packages } = JSON.parse(await readFile(new URL('pyodide-lock.json', source), 'utf8'));
const root = new URL('../public/pyodide/', import.meta.url);
const target = new URL(`${version}/`, root);
await mkdir(target, { recursive: true });

for (const entry of await readdir(root)) {
  if (entry !== version) await rm(new URL(entry, root), { recursive: true });
}

for (const file of CORE_FILES) {
  if (!existsSync(new URL(file, target)))
    await copyFile(new URL(file, source), new URL(file, target));
}

const needed = new Set();
const collect = (name) => {
  const key = name.toLowerCase().replaceAll('_', '-');
  if (needed.has(key)) return;
  needed.add(key);
  packages[key].depends.forEach(collect);
};
LIBRARIES.forEach(collect);

await Promise.all(
  [...needed].map(async (name) => {
    const { file_name: file, sha256 } = packages[name];
    const destination = new URL(file, target);
    if (existsSync(destination)) return;
    const response = await fetch(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${file}`);
    if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(data).digest('hex') !== sha256) {
      throw new Error(`Checksum mismatch for ${file}`);
    }
    await writeFile(destination, data);
    console.log(`Downloaded ${file}`);
  }),
);
console.log(`Pyodide ${version} is ready.`);
