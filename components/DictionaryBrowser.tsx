'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { filterEntries, getAvailableLetters, paginate } from '@/lib/search';
import { useFavorites } from '@/hooks/useFavorites';
import type { SearchEntry } from '@/lib/types';
import SearchBar from './SearchBar';
import AlphabetIndex from './AlphabetIndex';
import FilterTabs from './FilterTabs';
import WordList from './WordList';
import Pagination from './Pagination';
import EmptyState from './EmptyState';

type TabValue = 'all' | 'favorites';

function LoadingState() {
  return (
    <div className="mt-6" aria-live="polite">
      <div className="h-9 w-52 animate-pulse rounded-lg bg-line" />
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <li
            key={index}
            className="h-40 animate-pulse rounded-xl border border-line bg-surface"
          />
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">正在加载词条…</p>
    </div>
  );
}

export default function DictionaryBrowser() {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string | null>(null);
  const [tab, setTab] = useState<TabValue>('all');
  const [page, setPage] = useState(1);

  const listTopRef = useRef<HTMLDivElement>(null);
  const { favorites, count: favoriteCount } = useFavorites();

  useEffect(() => {
    const controller = new AbortController();
    setEntries(null);
    setLoadError(false);

    fetch('/data/search-index.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('搜索索引格式不正确');
        }
        setEntries(data as SearchEntry[]);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        setLoadError(true);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const availableLetters = useMemo(() => getAvailableLetters(entries ?? []), [entries]);

  const filteredEntries = useMemo(
    () =>
      filterEntries(entries ?? [], {
        query,
        letter,
        onlyFavorites: tab === 'favorites',
        favorites,
      }),
    [entries, query, letter, tab, favorites],
  );

  const { items, page: currentPage, pageCount, total } = paginate(filteredEntries, page);

  // 删除收藏或切换筛选后，防止页码停留在超出范围的位置。
  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleLetterChange = (value: string | null) => {
    setLetter(value);
    setPage(1);
  };

  const handleTabChange = (value: TabValue) => {
    setTab(value);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery('');
    setLetter(null);
    setPage(1);
  };

  const browseAllWords = () => {
    clearFilters();
    setTab('all');
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const searchDone = query.trim() !== '' || letter !== null;
  const summary =
    tab === 'favorites' && !searchDone
      ? `已收藏 ${total} 个词条`
      : searchDone
        ? `找到 ${total} 个词条`
        : `共 ${total} 个词条`;

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
      <h2 className="sr-only">词条查询</h2>

      <div ref={listTopRef} className="scroll-mt-24">
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <SearchBar value={query} onChange={handleQueryChange} />
          <AlphabetIndex
            activeLetter={letter}
            availableLetters={availableLetters}
            onChange={handleLetterChange}
          />
        </div>
      </div>

      {entries === null && !loadError ? <LoadingState /> : null}

      {loadError ? (
        <EmptyState
          variant="search"
          title="词条加载失败"
          description="搜索索引没有成功加载，请检查网络后重试。"
          actionLabel="重新加载"
          onAction={() => setReloadKey((value) => value + 1)}
        />
      ) : null}

      {entries !== null && !loadError ? (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <FilterTabs value={tab} favoriteCount={favoriteCount} onChange={handleTabChange} />
            <p className="text-sm text-muted" aria-live="polite">
              {summary}
            </p>
          </div>

          {total === 0 ? (
            tab === 'favorites' && favoriteCount === 0 ? (
              <EmptyState
                variant="favorites"
                title="收藏夹还空着"
                description="在词条卡片或词条详情里点一下星标，喜欢的词就会出现在这里。"
                actionLabel="浏览全部词条"
                onAction={browseAllWords}
              />
            ) : (
              <EmptyState
                variant="search"
                title="没有找到匹配的词条"
                description="换个关键词或首字母试试，也可以清除全部筛选条件。"
                actionLabel="清除筛选"
                onAction={clearFilters}
              />
            )
          ) : (
            <>
              <WordList entries={items} />
              <Pagination page={currentPage} pageCount={pageCount} onChange={goToPage} />
            </>
          )}
        </>
      ) : null}
    </section>
  );
}
