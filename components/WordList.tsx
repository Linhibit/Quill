import FavoriteButton from './FavoriteButton';
import { TAG_LABELS } from '@/lib/labels';
import type { SearchEntry } from '@/lib/types';

interface WordListProps {
  entries: readonly SearchEntry[];
}

export default function WordList({ entries }: WordListProps) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <li key={entry.slug} className="relative">
          {/* 非预生成词条由 Netlify rewrite 到详情壳，必须整页跳转，不能用 next/link。 */}
          <a
            href={`/word/${entry.slug}/`}
            className="flex h-full flex-col rounded-xl border border-line bg-surface p-5 pr-16 shadow-card transition-colors hover:border-accent/50"
          >
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-xl tracking-tight">{entry.word}</span>
              <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                {entry.partOfSpeech}
              </span>
            </div>
            <span lang="en" className="mt-1 text-sm text-muted">
              {entry.phonetic}
            </span>
            <span className="mt-3 line-clamp-2 text-sm leading-relaxed">
              {entry.definitionCn}
            </span>
            <span className="mt-3 flex flex-wrap gap-1.5">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted"
                >
                  {TAG_LABELS[tag]}
                </span>
              ))}
            </span>
          </a>

          <FavoriteButton
            slug={entry.slug}
            label={entry.word}
            className="absolute right-3 top-3"
          />
        </li>
      ))}
    </ul>
  );
}
