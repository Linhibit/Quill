import type { Metadata } from 'next';
import WordDetailShell from '@/components/WordDetailShell';

export const metadata: Metadata = {
  title: '词条详情',
  description: '查看词条的音标、词性、中英文释义、双语例句与变形。',
};

/** 详情壳：静态预生成之外的词条由客户端读取 JSON 渲染。 */
export default function WordShellPage() {
  return <WordDetailShell />;
}
