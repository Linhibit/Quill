'use client';

import { useFavorites } from '@/hooks/useFavorites';

interface FavoriteButtonProps {
  word: string;
  className?: string;
  /** 详情页使用带文字的版本，列表里保持纯星标。 */
  showLabel?: boolean;
}

/** 星标按钮，收藏状态直接来自 useFavorites。 */
export default function FavoriteButton({
  word,
  className = '',
  showLabel = false,
}: FavoriteButtonProps) {
  const { favorites, toggleFavorite } = useFavorites();
  const active = favorites.has(word);
  const label = active ? `取消收藏 ${word}` : `收藏 ${word}`;

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(word)}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 items-center justify-center rounded-full transition-colors active:scale-95 ${
        showLabel ? 'gap-2 px-3.5' : 'w-10'
      } ${
        active
          ? 'text-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:text-amber-400 dark:hover:bg-amber-400/10 dark:hover:text-amber-300'
          : 'text-muted hover:bg-paper hover:text-ink'
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill={active ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={showLabel ? 'h-4 w-4' : 'h-5 w-5'}
      >
        <path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.3-.9L12 3Z" />
      </svg>
      {showLabel ? (
        <span className="text-sm font-medium">{active ? '已收藏' : '收藏'}</span>
      ) : null}
    </button>
  );
}
