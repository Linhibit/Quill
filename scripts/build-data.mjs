import crypto from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const sourcePath = path.join(root, 'data', 'words.json');
const outputDir = path.join(root, 'public', 'data');

const words = JSON.parse(await readFile(sourcePath, 'utf8'));

if (!Array.isArray(words) || words.length === 0) {
  throw new Error('[data] words.json 必须是非空数组');
}

const seenSlugs = new Set();
const searchIndex = [];
const groups = new Map();

function toSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function initialOf(word) {
  const first = word.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '_';
}

for (const entry of words) {
  if (!entry.word || !entry.slug || !Array.isArray(entry.senses) || entry.senses.length === 0) {
    throw new Error(`[data] 词条缺少必要字段：${entry.word ?? '(unknown)'}`);
  }
  if (entry.slug !== toSlug(entry.word)) {
    throw new Error(`[data] slug 不匹配：${entry.word} -> ${entry.slug}`);
  }
  if (seenSlugs.has(entry.slug)) {
    throw new Error(`[data] slug 重复：${entry.slug}`);
  }
  seenSlugs.add(entry.slug);

  const [primary] = entry.senses;
  searchIndex.push({
    word: entry.word,
    slug: entry.slug,
    phonetic: entry.phonetic,
    partOfSpeech: primary.partOfSpeech,
    definitionCn: entry.senses.map((sense) => sense.definitionCn).join('；'),
    tags: entry.tags ?? [],
  });

  const initial = initialOf(entry.word);
  if (!groups.has(initial)) {
    groups.set(initial, []);
  }
  groups.get(initial).push(entry);
}

searchIndex.sort((a, b) => a.word.localeCompare(b.word, 'en'));

await rm(outputDir, { recursive: true, force: true });
await mkdir(path.join(outputDir, 'words'), { recursive: true });

await writeFile(
  path.join(outputDir, 'search-index.json'),
  JSON.stringify(searchIndex),
  'utf8',
);

for (const [initial, entries] of groups) {
  const fileName = initial === '_' ? 'other' : initial.toLowerCase();
  entries.sort((a, b) => a.word.localeCompare(b.word, 'en'));
  await writeFile(
    path.join(outputDir, 'words', `${fileName}.json`),
    JSON.stringify(entries),
    'utf8',
  );
}

const version = crypto
  .createHash('sha1')
  .update(JSON.stringify(words))
  .digest('hex')
  .slice(0, 10);

await writeFile(
  path.join(outputDir, 'meta.json'),
  JSON.stringify({ count: words.length, version }),
  'utf8',
);

console.log(
  `[data] ${words.length} 个词条 -> public/data（${groups.size} 个首字母分组，版本 ${version}）`,
);
