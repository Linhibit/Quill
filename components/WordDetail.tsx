import Link from 'next/link';
import FavoriteButton from './FavoriteButton';
import { FORM_LABELS, FORM_ORDER, TAG_LABELS } from '@/lib/labels';
import type { Word } from '@/lib/types';

interface WordDetailProps {
  entry: Word;
}

/** 静态预生成页和客户端兜底页共用的详情视图。 */
export default function WordDetail({ entry }: WordDetailProps) {
  const forms = FORM_ORDER.flatMap((key) => {
    const value = entry.forms?.[key];
    return value ? [{ key, value }] : [];
  });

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
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent"
                >
                  {TAG_LABELS[tag]}
                </span>
              ))}
            </div>
          </div>

          <FavoriteButton
            slug={entry.slug}
            label={entry.word}
            showLabel
            className="shrink-0 border border-line bg-surface hover:border-accent/50"
          />
        </div>
      </header>

      <section className="mt-8">
        <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted">释义</h2>
        <ol className="mt-3">
          {entry.senses.map((sense, index) => (
            <li
              key={`${sense.partOfSpeech}-${index}`}
              className={index > 0 ? 'mt-8 border-t border-line pt-8' : ''}
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent">
                  {sense.partOfSpeech}
                </span>
                {entry.senses.length > 1 ? (
                  <span className="text-xs text-muted">释义 {index + 1}</span>
                ) : null}
              </div>
              <p className="mt-3 text-lg leading-relaxed">{sense.definitionCn}</p>
              <p lang="en" className="mt-2 text-base leading-relaxed text-muted">
                {sense.definitionEn}
              </p>

              {sense.exampleEn && sense.exampleCn ? (
                <figure className="mt-4 rounded-xl border border-line bg-surface p-5 shadow-card sm:p-6">
                  <blockquote>
                    <p lang="en" className="font-serif text-lg leading-relaxed">
                      {sense.exampleEn}
                    </p>
                  </blockquote>
                  <figcaption className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">
                    {sense.exampleCn}
                  </figcaption>
                </figure>
              ) : (
                <p className="mt-4 text-sm text-muted">例句待补充。</p>
              )}
            </li>
          ))}
        </ol>
      </section>

      {forms.length > 0 ? (
        <section className="mt-9">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-muted">变形</h2>
          <dl className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-line bg-surface p-5 shadow-card sm:grid-cols-2 sm:p-6">
            {forms.map(({ key, value }) => (
              <div key={key} className="flex items-baseline gap-3">
                <dt className="w-24 shrink-0 text-sm text-muted">{FORM_LABELS[key]}</dt>
                <dd lang="en" className="font-serif text-lg">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </article>
  );
}
