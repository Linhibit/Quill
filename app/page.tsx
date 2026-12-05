import DictionaryBrowser from '@/components/DictionaryBrowser';
import { words } from '@/lib/words';

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="hero-glow pointer-events-none absolute inset-x-0 -top-24 h-80"
        />
        <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-24">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent">
            Quill · 在线词典
          </p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.15] tracking-tight sm:mt-5 sm:text-6xl">
            查一个词，<span className="text-accent">把它留住。</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:mt-6">
            英文单词、中文释义与双语例句。搜索、收藏和暗色模式，都收在同一处。
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-4 py-1.5 text-sm text-muted sm:mt-8">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            已收录 {words.length} 个词条
          </div>
        </div>
      </section>

      <DictionaryBrowser />
    </>
  );
}
