import type { SearchEntry } from './types';

/** 列表每页条数。 */
export const PAGE_SIZE = 50;

export interface SearchFilters {
  query?: string;
  letter?: string | null;
  onlyFavorites?: boolean;
  favorites?: ReadonlySet<string>;
}

/** 首页过滤：关键词、首字母、收藏三者同时生效。 */
export function filterEntries(
  entries: readonly SearchEntry[],
  { query = '', letter = null, onlyFavorites = false, favorites }: SearchFilters = {},
): readonly SearchEntry[] {
  const keyword = query.trim().toLowerCase();
  const initial = letter ? letter.trim().toUpperCase() : null;

  return entries.filter((entry) => {
    if (initial && entry.word.charAt(0).toUpperCase() !== initial) {
      return false;
    }

    if (onlyFavorites && !(favorites?.has(entry.slug) ?? false)) {
      return false;
    }

    if (keyword === '') {
      return true;
    }

    return (
      entry.word.toLowerCase().includes(keyword) ||
      entry.slug.includes(keyword) ||
      entry.definitionCn.includes(keyword)
    );
  });
}

export interface PaginatedResult<T> {
  items: T[];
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

/** 数据中出现过的首字母，供 A-Z 索引置灰判断。 */
export function getAvailableLetters(entries: readonly SearchEntry[]): ReadonlySet<string> {
  return new Set(
    entries
      .map((entry) => entry.word.charAt(0).toUpperCase())
      .filter((letter) => /^[A-Z]$/.test(letter)),
  );
}
