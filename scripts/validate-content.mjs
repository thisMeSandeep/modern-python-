// Runs every browser example and every exercise solution in CPython 3.14,
// and compares the real output with the output written in the content.
// Usage: pnpm validate:content [text to match in the file path]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { glob } from 'node:fs/promises';
import { parse } from 'yaml';

// The versions that Pyodide has in the browser.
const LIBRARIES = ['numpy==2.4.6', 'pandas==3.0.2', 'matplotlib==3.10.8', 'pydantic==2.12.5'];

const filter = process.argv[2] ?? '';
const jobs = [];
const problems = [];

const read = async (pattern) => {
  const files = [];
  for await (const file of glob(pattern)) if (file.includes(filter)) files.push(file);
  return files.sort().map((file) => ({ file, text: readFileSync(file, 'utf8') }));
};

for (const { file, text } of await read('src/content/**/*.mdx')) {
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  const found = [...text.matchAll(/<Example\b([^>]*)>([\s\S]*?)<\/Example>/g)];
  const opened = text.match(/<Example\b/g)?.length ?? 0;
  if (found.length !== opened) problems.push(`${file}: an <Example> could not be read`);
  for (const match of found) {
    const where = `${file}:${lineOf(match.index)}`;
    const attribute = (name) =>
      match[1].match(new RegExp(`\\b${name}=(?:"([^"]*)"|\\{(".*?")\\})`));
    const value = (name) => {
      const result = attribute(name);
      return result && (result[1] ?? JSON.parse(result[2]));
    };
    const block = (language) =>
      match[2].match(new RegExp(`\`\`\`${language}\\n([\\s\\S]*?)\`\`\``));
    const code = block('python')?.[1];
    if (!code) {
      problems.push(`${where}: the example has no python block`);
      continue;
    }
    jobs.push({
      where,
      code,
      kind: value('runtime') === 'local' ? 'syntax' : 'program',
      output: block('text')?.[1] ?? '',
      stdin: value('stdin') ?? '',
      raises: value('raises') ?? null,
    });
  }
}

for (const { file, text } of await read('src/content/exercises/**/*.yaml')) {
  const ids = new Set();
  for (const item of parse(text).items) {
    const where = `${file} (${item.id})`;
    if (ids.has(item.id)) problems.push(`${where}: the id is used twice`);
    ids.add(item.id);
    if (item.type === 'predict-the-output') {
      const { code, output } = item;
      jobs.push({ where, kind: 'program', code, output, stdin: '', raises: null });
    } else if (item.type !== 'concept') {
      const { starter, solution, tests } = item;
      jobs.push({ where, kind: 'exercise', starter, code: solution, tests });
    }
  }
}

const report = execFileSync(
  'uv',
  [
    ...['run', '--no-project', '--python', '3.14'],
    ...LIBRARIES.flatMap((library) => ['--with', library]),
    'scripts/validate_content.py',
  ],
  { input: JSON.stringify(jobs), encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] },
);
problems.push(...JSON.parse(report));

if (problems.length) {
  console.error(problems.join('\n\n'));
  console.error(`\n${problems.length} problem(s) found.`);
  process.exit(1);
}
console.log(`All ${jobs.length} examples and exercises are correct.`);
