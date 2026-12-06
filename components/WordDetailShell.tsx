'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import WordDetail from './WordDetail';
import type { Word } from '@/lib/types';

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

function getSlug(pathname: string): string {
  const match = pathname.match(/^\/word\/([^/]+)\/?$/);
  if (!match) {
    return '';
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return '';
  }
}

function getChunkFile(slug: string): string {
  const first = slug.trim().charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? `${first.toLowerCase()}.json` : 'other.json';
}

function ShellSkeleton() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="h-4 w-24 animate-pulse rounded bg-line" />
      <div className="mt-9 h-12 w-56 animate-pulse rounded bg-line" />
      <div className="mt-4 h-4 w-40 animate-pulse rounded bg-line" />
      <div className="mt-10 h-px bg-line" />
      <div className="mt-8 h-4 w-20 animate-pulse rounded bg-line" />
      <div className="mt-4 h-6 w-3/4 animate-pulse rounded bg-line" />
      <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-line" />
      <div className="mt-6 h-32 animate-pulse rounded-xl bg-line/60" />
      <p className="mt-6 text-sm text-muted">正在加载词条…</p>
    </article>
  );
}

function ShellMessage({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-serif text-5xl text-accent">!</p>
      <h1 className="mt-4 font-serif text-2xl tracking-tight">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-6 inline-flex items-center rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-accent/50"
      >
        {actionLabel}
      </button>
    </div>
  );
}

export default function WordDetailShell() {
  const pathname = usePathname();
  const slug = getSlug(pathname);
  const [state, setState] = useState<LoadState>('loading');
  const [entry, setEntry] = useState<Word | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!slug) {
      setState('not-found');
      setEntry(null);
      return;
    }

    const controller = new AbortController();
    setState('loading');
    setEntry(null);

    async function load() {
      try {
        const response = await fetch(`/data/words/${getChunkFile(slug)}`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
          setState('not-found');
          return;
        }
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: unknown = await response.json();
        const found = Array.isArray(data)
          ? (data as Word[]).find((item) => item.slug === slug)
          : undefined;

        if (!found) {
          setState('not-found');
          return;
        }

        setEntry(found);
        setState('ready');
        document.title = `${found.word} 的意思与例句 · Quill`;
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
        setState('error');
      }
    }

    void load();

    return () => controller.abort();
  }, [slug, retryCount]);

  if (state === 'loading') {
    return <ShellSkeleton />;
  }

  if (state === 'error') {
    return (
      <ShellMessage
        title="词条暂时加载失败"
        description="数据文件没有成功加载，请检查网络后重试。"
        actionLabel="重新加载"
        onAction={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (state === 'not-found' || !entry) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <p className="font-serif text-6xl text-accent">404</p>
        <h1 className="mt-4 font-serif text-2xl tracking-tight">没有找到这个词条</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {slug ? `“${slug}” 还没有被收录。` : '请从词典首页选择一个词条。'}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-accent/50"
        >
          返回词典
        </Link>
      </div>
    );
  }

  return <WordDetail entry={entry} />;
}
