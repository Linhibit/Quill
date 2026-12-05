'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { initialLetters, filterWords, paginate } from '@/lib/words';
import { useFavorites } from '@/hooks/useFavorites';
import SearchBar from './SearchBar';
import AlphabetIndex from './AlphabetIndex';
import FilterTabs from './FilterTabs';
import WordList from './WordList';
import Pagination from './Pagination';
import EmptyState from './EmptyState';

type TabValue = 'all' | 'favorites';

const AVAILABLE_LETTERS: ReadonlySet<string> = new Set(initialLetters);

export default function DictionaryBrowser() {
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string | null>(null);
  const [tab, setTab] = useState<TabValue>('all');
  const [page, setPage] = useState(1);

  const listTopRef = useRef<HTMLDivElement>(null);
  const { favorites, count: favoriteCount } = useFavorites();

  const filteredWords = useMemo(
    () =>
      filterWords({
        query,
        letter,
        onlyFavorites: tab === 'favorites',
        favorites,
      }),
    [query, letter, tab, favorites],
  );

  const { items, page: currentPage, pageCount, total } = paginate(filteredWords, page);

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
            availableLetters={AVAILABLE_LETTERS}
            onChange={handleLetterChange}
          />
        </div>
      </div>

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
    </section>
  );
}
