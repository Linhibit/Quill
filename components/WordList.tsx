import Link from 'next/link';
import FavoriteButton from './FavoriteButton';
import type { Word } from '@/lib/types';

interface WordListProps {
  entries: readonly Word[];
}

export default function WordList({ entries }: WordListProps) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <li key={entry.word} className="group relative">
          <Link
            href={`/word/${entry.word}/`}
            className="flex h-full flex-col rounded-xl border border-line bg-surface p-5 pr-16 shadow-card transition-colors hover:border-accent/50"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-xl tracking-tight">{entry.word}</span>
              <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                {entry.partOfSpeech}
              </span>
            </div>
            <span className="mt-1 text-sm text-muted">{entry.phonetic}</span>
            <span className="mt-3 line-clamp-2 text-sm leading-relaxed">
              {entry.definitionCn}
            </span>
          </Link>

          <FavoriteButton word={entry.word} className="absolute right-3 top-3" />
        </li>
      ))}
    </ul>
  );
}
