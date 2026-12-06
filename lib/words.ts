import rawWords from '@/data/words.json';
import { FORM_ORDER, TAG_ORDER, sortTags } from './labels';
import type { Word, WordFormKey, WordSense, WordTag } from './types';

const TAG_SET = new Set<string>(TAG_ORDER);
const VERB_FORM_KEYS: readonly WordFormKey[] = [
  'thirdPerson',
  'past',
  'pastParticiple',
  'presentParticiple',
];

/** 变形必须和词性匹配：名词只有复数，动词只有动词形式，形容词/副词只有比较级和最高级。 */
function allowedFormKeys(senses: readonly WordSense[]): ReadonlySet<WordFormKey> {
  const allowed = new Set<WordFormKey>();

  for (const sense of senses) {
    switch (sense.partOfSpeech) {
      case 'n.':
        allowed.add('plural');
        break;
      case 'v.':
      case 'aux.':
      case 'phr. v.':
        for (const key of VERB_FORM_KEYS) {
          allowed.add(key);
        }
        break;
      case 'adj.':
      case 'adv.':
        allowed.add('comparative');
        allowed.add('superlative');
        break;
      default:
        break;
    }
  }

  return allowed;
}

/** 展示词条转 URL slug：小写，空格/标点转连字符。 */
export function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeSense(sense: WordSense): WordSense {
  return {
    partOfSpeech: sense.partOfSpeech.trim(),
    definitionCn: sense.definitionCn.trim(),
    definitionEn: sense.definitionEn.trim(),
    exampleEn: sense.exampleEn.trim(),
    exampleCn: sense.exampleCn.trim(),
  };
}

function normalizeForms(forms: Word['forms']): Word['forms'] {
  if (!forms) {
    return undefined;
  }

  const normalized: Record<string, string> = {};
  for (const [key, value] of Object.entries(forms)) {
    if (typeof value === 'string' && value.trim() !== '') {
      normalized[key] = value.trim();
    }
  }

  return Object.keys(normalized).length > 0 ? (normalized as Word['forms']) : undefined;
}

function normalizeWord(entry: Word): Word {
  return {
    word: entry.word.trim(),
    slug: entry.slug.trim().toLowerCase(),
    phonetic: entry.phonetic.trim(),
    tags: sortTags(entry.tags),
    senses: entry.senses.map(normalizeSense),
    forms: normalizeForms(entry.forms),
    type: entry.type === 'phrase' ? 'phrase' : 'word',
  };
}

/** 构建期校验：字段完整、slug 唯一、标签与变形字段合法。出错直接让构建失败。 */
function validateWords(entries: readonly Word[]): void {
  const seenSlugs = new Set<string>();
  const seenWords = new Set<string>();

  for (const entry of entries) {
    if (entry.word === '') {
      throw new Error('[data/words.json] 存在空 word 字段。');
    }
    if (entry.phonetic === '') {
      throw new Error(`[data/words.json] "${entry.word}" 缺少 phonetic。`);
    }
    if (entry.slug === '') {
      throw new Error(`[data/words.json] "${entry.word}" 缺少 slug。`);
    }
    if (entry.slug !== toSlug(entry.word)) {
      throw new Error(
        `[data/words.json] "${entry.word}" 的 slug 应为 "${toSlug(entry.word)}"，实际为 "${entry.slug}"。`,
      );
    }
    if (seenSlugs.has(entry.slug)) {
      throw new Error(`[data/words.json] slug 重复："${entry.slug}"。`);
    }
    seenSlugs.add(entry.slug);

    const wordKey = entry.word.toLowerCase();
    if (seenWords.has(wordKey)) {
      throw new Error(`[data/words.json] 词条重复："${entry.word}"。`);
    }
    seenWords.add(wordKey);

    if (entry.tags.length === 0) {
      throw new Error(`[data/words.json] "${entry.word}" 至少需要一个标签。`);
    }
    for (const tag of entry.tags) {
      if (!TAG_SET.has(tag)) {
        throw new Error(`[data/words.json] "${entry.word}" 含有未知标签 "${tag}"。`);
      }
    }

    if (entry.senses.length === 0) {
      throw new Error(`[data/words.json] "${entry.word}" 至少需要一个义项。`);
    }
    for (const [index, sense] of entry.senses.entries()) {
      for (const field of ['partOfSpeech', 'definitionCn', 'definitionEn'] as const) {
        if (sense[field] === '') {
          throw new Error(
            `[data/words.json] "${entry.word}" 第 ${index + 1} 个义项缺少 ${field}。`,
          );
        }
      }

      // 例句可以整体缺失（批量导入时允许待补），但不能只有中文或只有英文。
      if ((sense.exampleEn === '') !== (sense.exampleCn === '')) {
        throw new Error(
          `[data/words.json] "${entry.word}" 第 ${index + 1} 个义项的例句不完整。`,
        );
      }
    }

    if (entry.forms) {
      const allowedForms = allowedFormKeys(entry.senses);
      for (const [key, value] of Object.entries(entry.forms)) {
        if (!FORM_ORDER.includes(key as WordFormKey)) {
          throw new Error(`[data/words.json] "${entry.word}" 含有未知变形字段 "${key}"。`);
        }
        if (!allowedForms.has(key as WordFormKey)) {
          throw new Error(
            `[data/words.json] "${entry.word}" 的词性 ${entry.senses
              .map((sense) => sense.partOfSpeech)
              .join('/')} 不应有 "${key}" 变形。`,
          );
        }
        if (typeof value !== 'string' || value.trim() === '') {
          throw new Error(`[data/words.json] "${entry.word}" 的 "${key}" 变形为空。`);
        }
      }
    }
  }
}

const normalizedWords: Word[] = (rawWords as Word[]).map(normalizeWord);

validateWords(normalizedWords);

/** 全站词条，构建期读取，按字母序排列且只读。 */
export const words: readonly Word[] = Object.freeze(
  [...normalizedWords].sort((a, b) => a.word.localeCompare(b.word, 'en')),
);

/** 按 slug 取词条，找不到返回 undefined。 */
export function getWordBySlug(slug: string): Word | undefined {
  let target: string;
  try {
    target = decodeURIComponent(slug).trim().toLowerCase();
  } catch {
    target = slug.trim().toLowerCase();
  }

  return words.find((entry) => entry.slug === target);
}

const DEFAULT_STATIC_LIMIT = 300;

function readStaticLimit(): number {
  const parsed = Number.parseInt(process.env.STATIC_WORD_LIMIT ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_STATIC_LIMIT;
}

/** 预生成静态详情的词条数量。可通过 STATIC_WORD_LIMIT 在构建时调整。 */
export const STATIC_WORD_LIMIT = readStaticLimit();

/** 预生成优先级：初中词优先，其次高中，再其他。 */
function staticPriority(entry: Word): number {
  if (entry.tags.includes('zk')) {
    return 0;
  }
  if (entry.tags.includes('gk')) {
    return 1;
  }
  return 2;
}

/** 当前需要预生成 HTML 的核心词条。 */
export function getStaticWords(): readonly Word[] {
  return [...words]
    .sort(
      (a, b) =>
        staticPriority(a) - staticPriority(b) || a.word.localeCompare(b.word, 'en'),
    )
    .slice(0, STATIC_WORD_LIMIT);
}

/** 详情页公用的首字母分组名，用于生成数据 chunk。 */
export function initialOfWord(word: string): string {
  const first = word.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '_';
}

export type { Word, WordFormKey, WordSense, WordTag };
