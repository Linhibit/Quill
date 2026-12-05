import Link from 'next/link';
import QuillMark from './QuillMark';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Quill 首页">
          <QuillMark className="h-6 w-6 text-accent" />
          <span className="font-serif text-xl font-medium tracking-tight">Quill</span>
          <span className="hidden border-l border-line pl-2.5 text-xs text-muted sm:inline">
            在线词典
          </span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
