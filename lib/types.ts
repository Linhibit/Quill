/** 单条词条，对应 data/words.json 中的一个对象。 */
export interface Word {
  /** 小写英文单词，全站唯一，同时作为详情页 slug。 */
  word: string;
  /** 带斜杠的 IPA 音标。 */
  phonetic: string;
  /** 词性缩写，如 n. / v. / adj.；多词性用 "/" 连接。 */
  partOfSpeech: string;
  /** 中文释义，多义项用 "；" 分隔。 */
  definitionCn: string;
  /** 英文释义。 */
  definitionEn: string;
  /** 英文例句。 */
  exampleEn: string;
  /** 英文例句的中文翻译。 */
  exampleCn: string;
}
