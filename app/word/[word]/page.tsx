import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import WordDetail from '@/components/WordDetail';
import { getStaticWords, getWordBySlug } from '@/lib/words';

interface WordPageProps {
  params: { word: string };
}

/** 只为 STATIC_WORD_LIMIT 以内的核心词预生成 HTML，其余走 /word 壳。 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getStaticWords().map((entry) => ({ word: entry.slug }));
}

export function generateMetadata({ params }: WordPageProps): Metadata {
  const entry = getWordBySlug(params.word);

  if (!entry) {
    return { title: '词条不存在' };
  }

  const primary = entry.senses[0];

  return {
    title: `${entry.word} 的意思与例句`,
    description: `${entry.word} ${primary.partOfSpeech}：${primary.definitionCn}。${primary.definitionEn}`,
  };
}

export default function WordPage({ params }: WordPageProps) {
  const entry = getWordBySlug(params.word);

  if (!entry) {
    notFound();
  }

  return <WordDetail entry={entry} />;
}
