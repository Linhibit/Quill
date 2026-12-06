import type { WordFormKey, WordTag } from './types';

export const TAG_LABELS: Record<WordTag, string> = {
  zk: '初中',
  gk: '高中',
  cet4: '四级',
  academic: '学术',
  derived: '派生',
  polysemy: '熟词僻义',
  phrase: '短语',
};

export const TAG_ORDER: readonly WordTag[] = [
  'zk',
  'gk',
  'cet4',
  'academic',
  'derived',
  'polysemy',
  'phrase',
];

export const FORM_LABELS: Record<WordFormKey, string> = {
  plural: '复数',
  past: '过去式',
  pastParticiple: '过去分词',
  presentParticiple: '现在分词',
  thirdPerson: '第三人称单数',
  comparative: '比较级',
  superlative: '最高级',
};

export const FORM_ORDER: readonly WordFormKey[] = [
  'plural',
  'thirdPerson',
  'past',
  'pastParticiple',
  'presentParticiple',
  'comparative',
  'superlative',
];

/** 按固定顺序展示标签，避免数据里的顺序影响 UI。 */
export function sortTags(tags: readonly WordTag[]): WordTag[] {
  return [...new Set(tags)].sort((a, b) => TAG_ORDER.indexOf(a) - TAG_ORDER.indexOf(b));
}
