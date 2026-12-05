import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-serif text-6xl text-accent">404</p>
      <h1 className="mt-4 font-serif text-2xl tracking-tight">这一页还没有被写下</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        你访问的词条不存在，或者链接有误。
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-accent/50"
      >
        返回首页
      </Link>
    </div>
  );
}
