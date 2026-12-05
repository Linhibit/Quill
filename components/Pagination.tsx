type PageToken = number | 'ellipsis';

interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

function getPageTokens(page: number, pageCount: number): PageToken[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const middle = [page - 1, page, page + 1].filter((value) => value > 1 && value < pageCount);
  const anchors = [...new Set([1, ...middle, pageCount])].sort((a, b) => a - b);

  const tokens: PageToken[] = [];
  let previous = 0;

  for (const anchor of anchors) {
    if (previous !== 0 && anchor - previous > 1) {
      tokens.push('ellipsis');
    }
    tokens.push(anchor);
    previous = anchor;
  }

  return tokens;
}

export default function Pagination({ page, pageCount, onChange }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const tokens = getPageTokens(page, pageCount);
  const navButtonClass =
    'inline-flex h-9 items-center justify-center rounded-lg border border-line bg-surface px-3 text-sm transition-colors hover:border-accent/50 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav
      aria-label="词条分页"
      className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={navButtonClass}
      >
        上一页
      </button>

      <span className="text-sm text-muted sm:hidden">
        第 {page} / {pageCount} 页
      </span>

      <div className="hidden items-center gap-1 sm:flex">
        {tokens.map((token, index) =>
          token === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="inline-flex h-9 w-9 items-center justify-center text-sm text-muted"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onChange(token)}
              aria-current={token === page ? 'page' : undefined}
              aria-label={`第 ${token} 页`}
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm transition-colors ${
                token === page
                  ? 'bg-accent text-paper'
                  : 'text-muted hover:bg-surface hover:text-ink'
              }`}
            >
              {token}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
        className={navButtonClass}
      >
        下一页
      </button>
    </nav>
  );
}
