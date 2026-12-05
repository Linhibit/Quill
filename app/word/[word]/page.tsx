import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import FavoriteButton from '@/components/FavoriteButton';
import { getWordBySlug, words } from '@/lib/words';

interface WordPageProps {
  params: { word: string };
}

/** 只生成 data/words.json 中存在的词条，其余路径交给 404。 */
export const dynamicParams = false;

export function generateStaticParams() {
  return words.map((entry) => ({ word: entry.word }));
}

export function generateMetadata({ params }: WordPageProps): Metadata {
  const entry = getWordBySlug(params.word);

  if (!entry) {
    return { title: '词条不存在' };
  }

  return {
    title: `${entry.word} 的意思与例句`,
    description: `${entry.word} ${entry.partOfSpeech}：${entry.definitionCn}。${entry.definitionEn}`,
  };
}

export default function WordPage({ params }: WordPageProps) {
  const entry = getWordBySlug(params.word);

  if (!entry) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
        返回词典
      </Link>

      <header className="mt-7 border-b border-line pb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1
              lang="en"
              className="break-words font-serif text-4xl tracking-tight sm:text-5xl"
            >
              {entry.word}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span lang="en" className="text-base text-muted">
                {entry.phonetic}
              </span>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent">
                {entry.partOfSpeech}
              </span>
            </div>
          </div>

          <FavoriteButton
            word={entry.word}
            showLabel
            className="shrink-0 border border-line bg-surface hover:border-accent/50"
          />
        </div>
      </header>

      <section className="mt-8">
        <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted">释义</h2>
        <p className="mt-3 text-lg leading-relaxed">{entry.definitionCn}</p>
        <p lang="en" className="mt-2 text-base leading-relaxed text-muted">
          {entry.definitionEn}
        </p>
      </section>

      <section className="mt-9">
        <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted">例句</h2>
        <figure className="mt-3 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-6">
          <blockquote>
            <p lang="en" className="font-serif text-lg leading-relaxed">
              {entry.exampleEn}
            </p>
          </blockquote>
          <figcaption className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">
            {entry.exampleCn}
          </figcaption>
        </figure>
      </section>
    </article>
  );
}
