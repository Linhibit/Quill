interface FilterTabsProps {
  value: 'all' | 'favorites';
  favoriteCount: number;
  onChange: (value: 'all' | 'favorites') => void;
}

/** 首页的两个入口：全部词条 / 我的收藏。 */
export default function FilterTabs({ value, favoriteCount, onChange }: FilterTabsProps) {
  const baseClass =
    'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm transition-colors';

  return (
    <div
      role="group"
      aria-label="词条范围"
      className="inline-flex rounded-lg border border-line bg-surface p-1"
    >
      <button
        type="button"
        onClick={() => onChange('all')}
        aria-pressed={value === 'all'}
        className={`${baseClass} ${
          value === 'all' ? 'bg-accent-soft text-accent' : 'text-muted hover:text-ink'
        }`}
      >
        全部词条
      </button>

      <button
        type="button"
        onClick={() => onChange('favorites')}
        aria-pressed={value === 'favorites'}
        className={`${baseClass} ${
          value === 'favorites' ? 'bg-accent-soft text-accent' : 'text-muted hover:text-ink'
        }`}
      >
        我的收藏
        {favoriteCount > 0 ? (
          <span className="rounded-full bg-accent/15 px-1.5 text-[11px] leading-5 text-accent">
            {favoriteCount}
          </span>
        ) : null}
      </button>
    </div>
  );
}
