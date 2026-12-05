import rawWords from '@/data/words.json';
import type { Word } from './types';

const WORD_FIELDS: readonly (keyof Word)[] = [
  'word',
  'phonetic',
  'partOfSpeech',
  'definitionCn',
  'definitionEn',
  'exampleEn',
  'exampleCn',
];

/** 单词转详情页 slug：去空格、转小写。 */
export function wordToSlug(word: string): string {
  return word.trim().toLowerCase();
}

function normalizeWord(entry: Word): Word {
  return {
    word: entry.word.trim().toLowerCase(),
    phonetic: entry.phonetic.trim(),
    partOfSpeech: entry.partOfSpeech.trim(),
    definitionCn: entry.definitionCn.trim(),
    definitionEn: entry.definitionEn.trim(),
    exampleEn: entry.exampleEn.trim(),
    exampleCn: entry.exampleCn.trim(),
  };
}

/** 构建期校验：字段齐全、非空、slug 不重复。数据有误时直接让构建失败。 */
function validateWords(entries: readonly Word[]): void {
  const seen = new Set<string>();

  for (const entry of entries) {
    for (const field of WORD_FIELDS) {
      const value = entry[field];
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(
          `[data/words.json] 词条 "${entry.word || '未知'}" 的字段 "${field}" 缺失或为空。`,
        );
      }
    }

    const slug = wordToSlug(entry.word);
    if (seen.has(slug)) {
      throw new Error(`[data/words.json] 出现重复词条："${entry.word}"。`);
    }
    seen.add(slug);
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
  const target = wordToSlug(slug);
  return words.find((entry) => entry.word === target);
}

/** 列表每页条数。 */
export const PAGE_SIZE = 50;

/** 数据中出现过的首字母，供 A-Z 索引置灰判断。 */
export const initialLetters: readonly string[] = Object.freeze(
  [...new Set(words.map((entry) => entry.word.charAt(0).toUpperCase()))]
    .filter((letter) => /^[A-Z]$/.test(letter))
    .sort(),
);

export interface WordFilterOptions {
  /** 英文单词或中文释义关键词。 */
  query?: string;
  /** 首字母，A-Z；null 表示不限。 */
  letter?: string | null;
  /** 是否只看收藏。 */
  onlyFavorites?: boolean;
  /** 已收藏的单词集合。 */
  favorites?: ReadonlySet<string>;
}

/** 首页过滤：关键词、首字母、收藏三者同时生效。 */
export function filterWords({
  query = '',
  letter = null,
  onlyFavorites = false,
  favorites,
}: WordFilterOptions = {}): readonly Word[] {
  const keyword = query.trim().toLowerCase();
  const initial = letter ? letter.trim().toUpperCase() : null;

  return words.filter((entry) => {
    if (initial && entry.word.charAt(0).toUpperCase() !== initial) {
      return false;
    }

    if (onlyFavorites && !(favorites?.has(entry.word) ?? false)) {
      return false;
    }

    if (keyword === '') {
      return true;
    }

    return entry.word.includes(keyword) || entry.definitionCn.includes(keyword);
  });
}

export interface PaginatedResult<T> {
  items: T[];
  /** 实际生效的页码，超出范围时会被收敛到有效区间。 */
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
}

/** 通用本地分页。 */
export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number = PAGE_SIZE,
): PaginatedResult<T> {
  const size = Math.max(1, Math.trunc(pageSize));
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), pageCount);
  const start = (page - 1) * size;

  return {
    items: items.slice(start, start + size),
    page,
    pageCount,
    total,
    pageSize: size,
  };
}
