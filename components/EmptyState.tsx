interface EmptyStateProps {
  variant: 'search' | 'favorites';
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

function EmptyIcon({ variant }: { variant: 'search' | 'favorites' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-8 w-8"
    >
      {variant === 'search' ? (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </>
      ) : (
        <path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.3-.9L12 3Z" />
      )}
    </svg>
  );
}

export default function EmptyState({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="mt-3 flex flex-col items-center rounded-xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-paper text-muted">
        <EmptyIcon variant={variant} />
      </span>
      <h2 className="mt-5 font-serif text-lg tracking-tight">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex h-9 items-center rounded-full border border-line bg-surface px-4 text-sm transition-colors hover:border-accent/50"
      >
        {actionLabel}
      </button>
    </div>
  );
}
