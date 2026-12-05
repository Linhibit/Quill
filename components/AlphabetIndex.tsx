const ALPHABET = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

interface AlphabetIndexProps {
  activeLetter: string | null;
  availableLetters: ReadonlySet<string>;
  onChange: (letter: string | null) => void;
}

/** A-Z 首字母筛选；没有对应词条的字母置灰。 */
export default function AlphabetIndex({
  activeLetter,
  availableLetters,
  onChange,
}: AlphabetIndexProps) {
  const baseClass =
    'inline-flex h-8 min-w-7 items-center justify-center rounded-lg px-1 text-xs font-medium transition-colors';

  return (
    <nav aria-label="按首字母筛选" className="mt-3">
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-pressed={activeLetter === null}
          className={`${baseClass} px-2.5 ${
            activeLetter === null
              ? 'bg-accent text-paper'
              : 'text-muted hover:bg-paper hover:text-ink'
          }`}
        >
          全部
        </button>

        {ALPHABET.map((letter) => {
          const available = availableLetters.has(letter);
          const active = activeLetter === letter;

          return (
            <button
              key={letter}
              type="button"
              disabled={!available}
              onClick={() => onChange(active ? null : letter)}
              aria-pressed={active}
              aria-label={`首字母 ${letter}`}
              className={`${baseClass} ${
                active
                  ? 'bg-accent text-paper'
                  : available
                    ? 'text-muted hover:bg-paper hover:text-ink'
                    : 'cursor-not-allowed text-muted/30'
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
