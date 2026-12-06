/** 词条标签：初中 / 高中 / 四级 / 学术 / 派生 / 熟词僻义 / 短语。 */
export type WordTag = 'zk' | 'gk' | 'cet4' | 'academic' | 'derived' | 'polysemy' | 'phrase';

export type WordType = 'word' | 'phrase';

/** 一个义项。一词多义时按数组顺序展示。 */
export interface WordSense {
  partOfSpeech: string;
  definitionCn: string;
  definitionEn: string;
  exampleEn: string;
  exampleCn: string;
}

export interface WordForms {
  plural?: string;
  past?: string;
  pastParticiple?: string;
  presentParticiple?: string;
  thirdPerson?: string;
  comparative?: string;
  superlative?: string;
}

export type WordFormKey = keyof WordForms;

/** 完整词条，存于 data/words.json，构建时读取。 */
export interface Word {
  word: string;
  slug: string;
  phonetic: string;
  tags: WordTag[];
  senses: WordSense[];
  forms?: WordForms;
  type?: WordType;
}

/** 首页列表与搜索所需的精简字段，单独生成 public/data/search-index.json。 */
export interface SearchEntry {
  word: string;
  slug: string;
  phonetic: string;
  partOfSpeech: string;
  definitionCn: string;
  tags: WordTag[];
}
