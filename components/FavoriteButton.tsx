'use client';

import { useFavorites } from '@/hooks/useFavorites';

interface FavoriteButtonProps {
  /** 收藏存储使用 slug，保证短语等 headword 也稳定。 */
  slug: string;
  /** 用于提示与无障碍标签的展示文字。 */
  label?: string;
  className?: string;
  /** 详情页使用带文字的版本，列表里保持纯星标。 */
  showLabel?: boolean;
}

/** 星标按钮，收藏状态直接来自 useFavorites。 */
export default function FavoriteButton({
  slug,
  label,
  className = '',
  showLabel = false,
}: FavoriteButtonProps) {
  const { favorites, toggleFavorite } = useFavorites();
  const active = favorites.has(slug);
  const text = label ?? slug;
  const ariaLabel = active ? `取消收藏 ${text}` : `收藏 ${text}`;

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(slug)}
      aria-pressed={active}
      aria-label={ariaLabel}
      title={ariaLabel}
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
