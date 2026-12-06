import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Header from '@/components/Header';
import { themeInitScript } from '@/lib/theme';

export const metadata: Metadata = {
  title: {
    default: 'Quill · 在线词典',
    template: '%s · Quill',
  },
  description:
    'Quill 是一个纯静态的在线词典：搜索英文单词或中文释义，查看双语例句，收藏喜欢的词条。',
  applicationName: 'Quill',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf9f6' },
    { media: '(prefers-color-scheme: dark)', color: '#121110' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="font-serif text-base text-ink">Quill</p>
            <p className="text-xs">
              部分例句来自{' '}
              <a
                href="https://tatoeba.org"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-line underline-offset-2 hover:text-ink"
              >
                Tatoeba
              </a>
              （CC BY 2.0 FR）
            </p>
            <p>纯静态词典 · 数据随构建更新</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
