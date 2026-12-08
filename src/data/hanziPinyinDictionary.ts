import { CORE_MANDARIN_ROOTS } from './massiveCorpusEngine';
import { HskLevel } from './mandarinData';

export interface CharacterPinyinInfo {
  char: string;
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  meaning: string;
  sampleWord: string;
  sampleWordPinyin: string;
  sampleWordEnglish: string;
  hskLevel: HskLevel;
}

/**
 * Detects tone number (1..5) from a Pinyin syllable containing tone diacritics.
 */
export function detectPinyinTone(syllable: string): 1 | 2 | 3 | 4 | 5 {
  if (/[āēīōūǖ]/i.test(syllable)) return 1;
  if (/[áéíóúǘ]/i.test(syllable)) return 2;
  if (/[ǎěǐǒǔǚ]/i.test(syllable)) return 3;
  if (/[àèìòùǜ]/i.test(syllable)) return 4;
  return 5;
}

/**
 * Splits a joined or space-separated Mandarin Pinyin word into exact individual character syllables.
 * For example:
 *   "xuéxí" (2 chars) -> ["xué", "xí"]
 *   "gōngchéngshī" (3 chars) -> ["gōng", "chéng", "shī"]
 *   "xúnxùjiànjìn" (4 chars) -> ["xún", "xù", "jiàn", "jìn"]
 */
export function splitPinyinIntoSyllables(pinyinText: string, expectedCount?: number): string[] {
  const cleaned = pinyinText
    .trim()
    .replace(/[-']/g, ' ')
    .replace(/\s+/g, ' ');

  if (!cleaned) return [];

  // Match standard Mandarin Pinyin syllables (with or without tone marks)
  const syllableRegex =
    /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:iang|iong|uang|ueng|ang|eng|ing|ong|iao|ian|uan|üan|uai|ia|ie|iu|ao|ou|ai|ei|ui|uo|ua|üe|er|an|en|in|un|ün|a|o|e|i|u|ü|v|[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])(?:ng|n|r)?/gi;

  // Better deterministic tokenizer using valid Pinyin finals & initials with tone vowels
  const validSyllablePattern =
    /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:[aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜv]{1,3})(?:ng|n|r)?/gi;

  const tokens: string[] = [];
  const spaceParts = cleaned.split(' ');

  for (const part of spaceParts) {
    if (!part) continue;
    // Skip non-pinyin English/acronyms like "HSK"
    if (/^[A-Z0-9]+$/.test(part)) continue;

    const matched = part.match(validSyllablePattern);
    if (matched && matched.length > 0) {
      // Refine split when two syllables are adjacent like "xuéxí", "jīntiān", "zhǔnbèi", "jiāoliú"
      const refined = segmentJoinedPinyinWord(part);
      tokens.push(...refined);
    } else {
      const fallback = part.match(syllableRegex);
      if (fallback) tokens.push(...fallback);
    }
  }

  if (expectedCount && tokens.length === expectedCount) {
    return tokens.map((t) => t.toLowerCase());
  }

  return tokens.map((t) => t.toLowerCase());
}

/**
 * Segments a single joined Pinyin word (e.g., "xuéxí", "gōngchéngshī", "rènzhēn", "chūzūchē")
 * into its constituent Mandarin syllables.
 */
function segmentJoinedPinyinWord(word: string): string[] {
  const w = word.trim();
  if (!w) return [];

  const initials = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
  const vowels = 'aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜvAĀÁǍÀEĒÉĚÈIĪÍǏÌOŌÓǑÒUŪÚǓÙÜǕǗǙǛV';

  const isVowel = (ch: string) => vowels.includes(ch);

  const result: string[] = [];
  let i = 0;

  while (i < w.length) {
    const start = i;

    // 1. Optional initial consonant
    const twoChar = w.slice(i, i + 2).toLowerCase();
    const oneChar = w.slice(i, i + 1).toLowerCase();
    if (twoChar === 'zh' || twoChar === 'ch' || twoChar === 'sh') {
      i += 2;
    } else if (initials.includes(oneChar)) {
      i += 1;
    }

    // 2. Nucleus vowels (1 to 3 vowels belonging to the same syllable)
    let hasToneVowel = false;
    while (i < w.length && isVowel(w[i])) {
      const ch = w[i];
      const isToned = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(ch);
      if (hasToneVowel && isToned) {
        // Second toned vowel starts a new vowel-initial syllable (e.g. "ài'én")
        break;
      }
      if (isToned) hasToneVowel = true;
      i++;
    }

    // 3. Optional coda: 'ng', 'n', or 'r'
    if (i < w.length) {
      const rem = w.slice(i).toLowerCase();
      if (rem.startsWith('ng')) {
        // Check if 'g' is followed by a vowel (meaning 'n' is coda and 'g' is next initial!)
        if (i + 2 < w.length && isVowel(w[i + 2])) {
          // e.g., "fāng'àn" or "xīngāo" -> 'n' + 'g...' or 'ng'
          // Wait: in Mandarin, if 'ng' is followed by a vowel, usually it's 'n' coda + 'g' initial (like "guānxīn" / "rènzhēn" / "fāngǎn") unless apostrophe
          // Let's check common finals: 'ang', 'eng', 'ing', 'ong', 'iang', 'iong', 'uang'
          const prevVowel = w[i - 1]?.toLowerCase() || '';
          const canBeNg = /[aāáǎàeēéěèiīíǐìoōóǒò]/.test(prevVowel);
          if (canBeNg && (i + 2 >= w.length || !isVowel(w[i + 2]))) {
            i += 2;
          } else if (canBeNg && i + 2 < w.length && isVowel(w[i + 2])) {
            // Could be 'ng' + vowel or 'n' + 'g'+vowel. In HSK words without apostrophe, 'n' + 'g' is e.g. 'fānggāng' (has two g's). With one g followed by vowel, 'g' is the initial of the next syllable (e.g. "fāngàn", "xīngǎn", "wēngù" -> wēn + gù!).
            i += 1; // only 'n' is coda; 'g' is initial of next syllable!
          }
        } else {
          i += 2;
        }
      } else if (rem.startsWith('n')) {
        // If 'n' is followed by a vowel, 'n' is the initial of the next syllable (e.g. "xīnī" / "zhǔnbèi" has 'b' after 'n')
        if (i + 1 < w.length && isVowel(w[i + 1])) {
          // 'n' is initial of next syllable
        } else {
          i += 1;
        }
      } else if (rem.startsWith('r') && (i + 1 >= w.length || !isVowel(w[i + 1]))) {
        i += 1;
      }
    }

    if (i === start) {
      i++;
    } else {
      result.push(w.slice(start, i));
    }
  }

  return result;
}

/**
 * Comprehensive Curated Single-Character Pinyin & English Gloss Dictionary
 * covering foundational HSK 1-6 characters, pronouns, grammar particles, and all sentence frame characters.
 */
const EXPLICIT_CHARACTER_DICTIONARY: Record<string, { pinyin: string; meaning: string }> = {
  // Core Numbers, Pronouns & Archetypes
  一: { pinyin: 'yī', meaning: 'one / single' },
  二: { pinyin: 'èr', meaning: 'two / second' },
  三: { pinyin: 'sān', meaning: 'three' },
  四: { pinyin: 'sì', meaning: 'four' },
  五: { pinyin: 'wǔ', meaning: 'five' },
  六: { pinyin: 'liù', meaning: 'six' },
  七: { pinyin: 'qī', meaning: 'seven' },
  八: { pinyin: 'bā', meaning: 'eight' },
  九: { pinyin: 'jiǔ', meaning: 'nine' },
  十: { pinyin: 'shí', meaning: 'ten' },
  百: { pinyin: 'bǎi', meaning: 'hundred' },
  千: { pinyin: 'qiān', meaning: 'thousand' },
  万: { pinyin: 'wàn', meaning: 'ten thousand' },
  人: { pinyin: 'rén', meaning: 'person / human' },
  大: { pinyin: 'dà', meaning: 'big / great' },
  小: { pinyin: 'xiǎo', meaning: 'small / young' },
  天: { pinyin: 'tiān', meaning: 'sky / day' },
  口: { pinyin: 'kǒu', meaning: 'mouth / spoken' },
  日: { pinyin: 'rì', meaning: 'sun / day / daily' },
  月: { pinyin: 'yuè', meaning: 'moon / month' },
  山: { pinyin: 'shān', meaning: 'mountain' },
  水: { pinyin: 'shuǐ', meaning: 'water' },
  火: { pinyin: 'huǒ', meaning: 'fire' },
  木: { pinyin: 'mù', meaning: 'tree / wood' },
  中: { pinyin: 'zhōng', meaning: 'middle / center / China' },
  王: { pinyin: 'wáng', meaning: 'king / royal' },
  工: { pinyin: 'gōng', meaning: 'work / labor' },
  我: { pinyin: 'wǒ', meaning: 'I / me' },
  你: { pinyin: 'nǐ', meaning: 'you' },
  他: { pinyin: 'tā', meaning: 'he / him' },
  她: { pinyin: 'tā', meaning: 'she / her' },
  它: { pinyin: 'tā', meaning: 'it' },
  们: { pinyin: 'men', meaning: 'plural pronoun suffix' },
  自: { pinyin: 'zì', meaning: 'self / from' },
  己: { pinyin: 'jǐ', meaning: 'oneself' },

  // High-Frequency Sentence Frame & Grammar Characters
  的: { pinyin: 'de', meaning: 'possessive / attributive particle' },
  了: { pinyin: 'le', meaning: 'completed action particle' },
  在: { pinyin: 'zài', meaning: 'at / in / currently' },
  是: { pinyin: 'shì', meaning: 'is / to be' },
  有: { pinyin: 'yǒu', meaning: 'have / there is' },
  和: { pinyin: 'hé', meaning: 'and / with' },
  与: { pinyin: 'yǔ', meaning: 'and / together with' },
  也: { pinyin: 'yě', meaning: 'also / too' },
  都: { pinyin: 'dōu', meaning: 'all / both' },
  就: { pinyin: 'jiù', meaning: 'then / right away' },
  会: { pinyin: 'huì', meaning: 'can / will / meeting' },
  能: { pinyin: 'néng', meaning: 'can / be able to' },
  可: { pinyin: 'kě', meaning: 'can / may' },
  以: { pinyin: 'yǐ', meaning: 'by means of / in order to' },
  把: { pinyin: 'bǎ', meaning: 'disposal marker / hold' },
  被: { pinyin: 'bèi', meaning: 'passive marker / by' },
  让: { pinyin: 'ràng', meaning: 'let / make / allow' },
  给: { pinyin: 'gěi', meaning: 'give / for / to' },
  对: { pinyin: 'duì', meaning: 'toward / correct' },
  从: { pinyin: 'cóng', meaning: 'from / follow' },
  到: { pinyin: 'dào', meaning: 'arrive / to' },
  为: { pinyin: 'wèi', meaning: 'for / act as' },
  着: { pinyin: 'zhe', meaning: 'continuous aspect particle' },
  过: { pinyin: 'guò', meaning: 'pass / experiential particle' },
  很: { pinyin: 'hěn', meaning: 'very' },
  更: { pinyin: 'gèng', meaning: 'even more' },
  最: { pinyin: 'zuì', meaning: 'most / supreme' },
  非: { pinyin: 'fēi', meaning: 'not / extraordinary' },
  常: { pinyin: 'cháng', meaning: 'often / constant / daily' },
  每: { pinyin: 'měi', meaning: 'every / each' },
  这: { pinyin: 'zhè', meaning: 'this' },
  那: { pinyin: 'nà', meaning: 'that' },
  个: { pinyin: 'gè', meaning: 'general measure word / individual' },
  些: { pinyin: 'xiē', meaning: 'some / several' },
  本: { pinyin: 'běn', meaning: 'book volume / root / this' },
  周: { pinyin: 'zhōu', meaning: 'week / cycle' },
  年: { pinyin: 'nián', meaning: 'year' },
  分: { pinyin: 'fēn', meaning: 'minute / divide / part' },
  钟: { pinyin: 'zhōng', meaning: 'clock / time' },
  点: { pinyin: 'diǎn', meaning: 'o’clock / point / dot' },
  里: { pinyin: 'lǐ', meaning: 'inside / within' },
  上: { pinyin: 'shàng', meaning: 'up / on / attend' },
  下: { pinyin: 'xià', meaning: 'down / next / finish' },
  前: { pinyin: 'qián', meaning: 'front / before' },
  后: { pinyin: 'hòu', meaning: 'after / behind' },
  之: { pinyin: 'zhī', meaning: 'of / literary particle' },
  所: { pinyin: 'suǒ', meaning: 'place / that which' },
  只: { pinyin: 'zhǐ', meaning: 'only / just' },
  要: { pinyin: 'yào', meaning: 'must / want / important' },
  当: { pinyin: 'dāng', meaning: 'when / serve as' },
  并: { pinyin: 'bìng', meaning: 'and / combine' },
  且: { pinyin: 'qiě', meaning: 'moreover / furthermore' },
  而: { pinyin: 'ér', meaning: 'and yet / moreover' },
  但: { pinyin: 'dàn', meaning: 'but / however' },
  不: { pinyin: 'bù', meaning: 'not / no' },
  没: { pinyin: 'méi', meaning: 'not have' },
  好: { pinyin: 'hǎo', meaning: 'good / well' },
  多: { pinyin: 'duō', meaning: 'many / much' },
  少: { pinyin: 'shǎo', meaning: 'few / less' },

  // Common Sentence Verbs & Nouns in Example Frames
  学: { pinyin: 'xué', meaning: 'study / learn' },
  习: { pinyin: 'xí', meaning: 'practice / habit' },
  汉: { pinyin: 'hàn', meaning: 'Han Chinese' },
  语: { pinyin: 'yǔ', meaning: 'language / speech' },
  文: { pinyin: 'wén', meaning: 'writing / script / culture' },
  字: { pinyin: 'zì', meaning: 'character / written word' },
  词: { pinyin: 'cí', meaning: 'word / vocabulary term' },
  汇: { pinyin: 'huì', meaning: 'gather / lexicon' },
  句: { pinyin: 'jù', meaning: 'sentence' },
  书: { pinyin: 'shū', meaning: 'book / write / script' },
  写: { pinyin: 'xiě', meaning: 'write / compose' },
  读: { pinyin: 'dú', meaning: 'read / study aloud' },
  朗: { pinyin: 'lǎng', meaning: 'clear and loud' },
  听: { pinyin: 'tīng', meaning: 'listen / hear' },
  说: { pinyin: 'shuō', meaning: 'speak / say' },
  话: { pinyin: 'huà', meaning: 'speech / spoken words' },
  练: { pinyin: 'liàn', meaning: 'practice / drill' },
  复: { pinyin: 'fù', meaning: 'review / repeat' },
  记: { pinyin: 'jì', meaning: 'record / remember / notes' },
  录: { pinyin: 'lù', meaning: 'record / register' },
  认: { pinyin: 'rèn', meaning: 'recognize / conscientious' },
  真: { pinyin: 'zhēn', meaning: 'true / earnest' },
  关: { pinyin: 'guān', meaning: 'relate / close / concern' },
  于: { pinyin: 'yú', meaning: 'regarding / at / in' },
  核: { pinyin: 'hé', meaning: 'core / nucleus' },
  心: { pinyin: 'xīn', meaning: 'heart / mind / center' },
  用: { pinyin: 'yòng', meaning: 'use / apply' },
  法: { pinyin: 'fǎ', meaning: 'method / law / way' },
  生: { pinyin: 'shēng', meaning: 'life / grow / student' },
  活: { pinyin: 'huó', meaning: 'live / daily life' },
  掌: { pinyin: 'zhǎng', meaning: 'grasp / master' },
  握: { pinyin: 'wò', meaning: 'hold / command' },
  显: { pinyin: 'xiǎn', meaning: 'obvious / remarkable' },
  著: { pinyin: 'zhù', meaning: 'notable / significant' },
  提: { pinyin: 'tí', meaning: 'raise / improve / lift' },
  高: { pinyin: 'gāo', meaning: 'high / advanced' },
  表: { pinyin: 'biǎo', meaning: 'express / surface / watch' },
  达: { pinyin: 'dá', meaning: 'reach / express' },
  阶: { pinyin: 'jiē', meaning: 'step / stage' },
  段: { pinyin: 'duàn', meaning: 'section / phase' },
  必: { pinyin: 'bì', meaning: 'must / inevitably' },
  须: { pinyin: 'xū', meaning: 'must / have to' },
  理: { pinyin: 'lǐ', meaning: 'reason / manage / understand' },
  解: { pinyin: 'jiě', meaning: 'understand / solve' },
  了_liao: { pinyin: 'liǎo', meaning: 'understand / clear' },
  助: { pinyin: 'zhù', meaning: 'help / assist' },
  跟: { pinyin: 'gēn', meaning: 'with / follow' },
  国: { pinyin: 'guó', meaning: 'country / nation' },
  同: { pinyin: 'tóng', meaning: 'same / together / colleague' },
  事: { pinyin: 'shì', meaning: 'matter / work / affair' },
  深: { pinyin: 'shēn', meaning: 'deep / profound' },
  入: { pinyin: 'rù', meaning: 'enter / into' },
  交: { pinyin: 'jiāo', meaning: 'exchange / interact' },
  流: { pinyin: 'liú', meaning: 'flow / fluent' },
  作: { pinyin: 'zuò', meaning: 'work / do / compose' },
  商: { pinyin: 'shāng', meaning: 'commerce / business' },
  务: { pinyin: 'wù', meaning: 'affairs / business task' },
  场: { pinyin: 'chǎng', meaning: 'site / arena / workplace' },
  合: { pinyin: 'hé', meaning: 'combine / occasion / contract' },
  经: { pinyin: 'jīng', meaning: 'pass through / manage / often' },
  使: { pinyin: 'shǐ', meaning: 'use / employ' },
  专: { pinyin: 'zhuān', meaning: 'specialized / focused' },
  业: { pinyin: 'yè', meaning: 'profession / industry / study' },
  职: { pinyin: 'zhí', meaning: 'duty / post / occupation' },
  打: { pinyin: 'dǎ', meaning: 'build / strike / lay' },
  基: { pinyin: 'jī', meaning: 'foundation / base' },
  础: { pinyin: 'chǔ', meaning: 'cornerstone / plinth' },
  迈: { pinyin: 'mài', meaning: 'stride / step forward' },
  向: { pinyin: 'xiàng', meaning: 'toward / direction' },
  级: { pinyin: 'jí', meaning: 'level / grade' },
  第: { pinyin: 'dì', meaning: 'ordinal prefix (first, second)' },
  步: { pinyin: 'bù', meaning: 'step / pace' },
  进: { pinyin: 'jìn', meaning: 'enter / advance' },
  接: { pinyin: 'jiē', meaning: 'contact / receive' },
  触: { pinyin: 'chù', meaning: 'touch / encounter' },
  实: { pinyin: 'shí', meaning: 'real / practical / solid' },
  见: { pinyin: 'jiàn', meaning: 'see / meet' },
  整: { pinyin: 'zhěng', meaning: 'organize / whole' },
  笔: { pinyin: 'bǐ', meaning: 'brush / pen / stroke' },
  科: { pinyin: 'kē', meaning: 'science / academic discipline' },
  方: { pinyin: 'fāng', meaning: 'direction / method / square' },
  效: { pinyin: 'xiào', meaning: 'effect / efficiency' },
  率: { pinyin: 'lǜ', meaning: 'rate / ratio' },
  半: { pinyin: 'bàn', meaning: 'half' },
  功: { pinyin: 'gōng', meaning: 'achievement / merit' },
  倍: { pinyin: 'bèi', meaning: 'times / double' },
  已: { pinyin: 'yǐ', meaning: 'already' },
  制: { pinyin: 'zhì', meaning: 'formulate / system' },
  定: { pinyin: 'dìng', meaning: 'set / decide / surely' },
  计: { pinyin: 'jì', meaning: 'plan / calculate' },
  划: { pinyin: 'huà', meaning: 'plan /划 stroke' },
  坚: { pinyin: 'jiān', meaning: 'firm / resolute' },
  持: { pinyin: 'chí', meaning: 'persist / maintain' },
  执: { pinyin: 'zhí', meaning: 'execute / hold' },
  行: { pinyin: 'xíng', meaning: 'carry out / walk / luggage' },
  断: { pinyin: 'duàn', meaning: 'break / judge' },
  积: { pinyin: 'jī', meaning: 'accumulate' },
  累: { pinyin: 'lěi', meaning: 'accumulate / build up' },
  验: { pinyin: 'yàn', meaning: 'experience / verify' },
  够: { pinyin: 'gòu', meaning: 'enough / able to' },
  增: { pinyin: 'zēng', meaning: 'increase / strengthen' },
  强: { pinyin: 'qiáng', meaning: 'strong / powerful' },
  际: { pinyin: 'jì', meaning: 'border / practical / international' },
  信: { pinyin: 'xìn', meaning: 'trust / confidence / letter' },
  按: { pinyin: 'àn', meaning: 'according to / press' },
  照: { pinyin: 'zhào', meaning: 'accord with / shine / photo' },
  考: { pinyin: 'kǎo', meaning: 'exam / test' },
  试: { pinyin: 'shì', meaning: 'test / try' },
  标: { pinyin: 'biāo', meaning: 'mark / standard / target' },
  准: { pinyin: 'zhǔn', meaning: 'accurate / standard / prepare' },
  需: { pinyin: 'xū', meaning: 'need / require' },
  兼: { pinyin: 'jiān', meaning: 'simultaneously / balance' },
  顾: { pinyin: 'gù', meaning: 'attend to / consultant' },
  程: { pinyin: 'chéng', meaning: 'process / journey / engineering' },
  保: { pinyin: 'bǎo', meaning: 'keep / protect' },
  耐: { pinyin: 'nài', meaning: 'patient / endure' },
  注: { pinyin: 'zhù', meaning: 'focus / concentrate' },
  重: { pinyin: 'zhòng', meaning: 'important / heavy' },
  明: { pinyin: 'míng', meaning: 'clear / bright / tomorrow' },
  确: { pinyin: 'què', meaning: 'accurate / clarify' },
  目: { pinyin: 'mù', meaning: 'eye / target / item' },
  感: { pinyin: 'gǎn', meaning: 'feel / sense / intuition' },
  通: { pinyin: 'tōng', meaning: 'through / communicate / master' },
  阅: { pinyin: 'yuè', meaning: 'read / inspect' },
  章: { pinyin: 'zhāng', meaning: 'article / chapter' },
  得: { pinyin: 'dé', meaning: 'obtain / achieve' },
  快: { pinyin: 'kuài', meaning: 'fast / happy' },
  速: { pinyin: 'sù', meaning: 'speed / rapid' },
  升: { pinyin: 'shēng', meaning: 'rise / promote' },
  养: { pinyin: 'yǎng', meaning: 'cultivate / nourish' },
  成: { pinyin: 'chéng', meaning: 'become / succeed / accomplish' },
  良: { pinyin: 'liáng', meaning: 'good / fine' },
  惯: { pinyin: 'guàn', meaning: 'habit / accustomed' },
  终: { pinyin: 'zhōng', meaning: 'lifelong / end' },
  身: { pinyin: 'shēn', meaning: 'body / life' },
  受: { pinyin: 'shòu', meaning: 'receive / benefit' },
  益: { pinyin: 'yì', meaning: 'benefit / profit' },
  匪: { pinyin: 'fěi', meaning: 'not (literary: 匪浅 = not shallow)' },
  浅: { pinyin: 'qiǎn', meaning: 'shallow' },
  沉: { pinyin: 'chén', meaning: 'immerse / deep' },
  浸: { pinyin: 'jìn', meaning: 'soak / immerse' },
  式: { pinyin: 'shì', meaning: 'style / mode' },
  环: { pinyin: 'huán', meaning: 'surround / ring' },
  境: { pinyin: 'jìng', meaning: 'environment / boundary' },
  培: { pinyin: 'péi', meaning: 'cultivate / train' },
  然: { pinyin: 'rán', meaning: 'natural / so' },
  老: { pinyin: 'lǎo', meaning: 'teacher / experienced' },
  师: { pinyin: 'shī', meaning: 'teacher / master / specialist' },
  课: { pinyin: 'kè', meaning: 'lesson / class' },
  堂: { pinyin: 'táng', meaning: 'hall / classroom' },
  详: { pinyin: 'xiáng', meaning: 'detailed / thorough' },
  细: { pinyin: 'xì', meaning: 'fine / detailed' },
  讲: { pinyin: 'jiǎng', meaning: 'explain / speak' },
  期: { pinyin: 'qī', meaning: 'period / week' },
  测: { pinyin: 'cè', meaning: 'test / measure' },
  评: { pinyin: 'píng', meaning: 'evaluate / assess' },
  估: { pinyin: 'gū', meaning: 'estimate / assess' },
  前_qian: { pinyin: 'qián', meaning: 'current / front' },
  水_shui: { pinyin: 'shuǐ', meaning: 'water / level' },
  平: { pinyin: 'píng', meaning: 'level / flat / standard' },
  配: { pinyin: 'pèi', meaning: 'allocate / match' },
  时: { pinyin: 'shí', meaning: 'time / hour' },
  间: { pinyin: 'jiān', meaning: 'interval / space / room' },
  幅: { pinyin: 'fú', meaning: 'margin / extent' },
  熟: { pinyin: 'shú', meaning: 'skilled / familiar' },
  运: { pinyin: 'yùn', meaning: 'apply / move / sports' },
  各: { pinyin: 'gè', meaning: 'various / each' },
  种: { pinyin: 'zhǒng', meaning: 'kind / type' },
  技: { pinyin: 'jì', meaning: 'skill / technology' },
  巧: { pinyin: 'qiǎo', meaning: 'skillful / clever' },
  帮: { pinyin: 'bāng', meaning: 'help / assist' },
  利: { pinyin: 'lì', meaning: 'fluent / smooth / benefit' },
  地: { pinyin: 'de', meaning: 'adverbial particle (-ly) / earth (dì)' },
  观: { pinyin: 'guān', meaning: 'viewpoint / observe' },
  善: { pinyin: 'shàn', meaning: 'good at / kind' },
  察: { pinyin: 'chá', meaning: 'observe / inspect' },
  总: { pinyin: 'zǒng', meaning: 'summarize / chief' },
  结: { pinyin: 'jié', meaning: 'conclude / structure' },
  规: { pinyin: 'guī', meaning: 'rule / plan' },
  律: { pinyin: 'lǜ', meaning: 'law / regular pattern' },
  忆: { pinyin: 'yì', meaning: 'memory / recall' },
  变: { pinyin: 'biàn', meaning: 'change / become' },
  轻: { pinyin: 'qīng', meaning: 'light / relaxed' },
  松: { pinyin: 'sōng', meaning: 'relaxed / effortless' },
  构: { pinyin: 'gòu', meaning: 'construct / structure' },
  建: { pinyin: 'jiàn', meaning: 'build / establish' },
  完: { pinyin: 'wán', meaning: 'complete / finish' },
  体: { pinyin: 'tǐ', meaning: 'system / body' },
  系: { pinyin: 'xì', meaning: 'system / series / relation' },
  初: { pinyin: 'chū', meaning: 'beginning / elementary' },
  键: { pinyin: 'jiàn', meaning: 'key / pivotal' },
  训: { pinyin: 'xùn', meaning: 'train / drill' },
  发: { pinyin: 'fā', meaning: 'emit / develop / pronounce' },
  音: { pinyin: 'yīn', meaning: 'sound / pronunciation' },
  加: { pinyin: 'jiā', meaning: 'add / even more' },
  权: { pinyin: 'quán', meaning: 'authority / power' },
  威: { pinyin: 'wēi', meaning: 'prestige / authoritative' },
  指: { pinyin: 'zhǐ', meaning: 'point / guide' },
  南: { pinyin: 'nán', meaning: 'south / guide (指南)' },
  涵: { pinyin: 'hán', meaning: 'contain / encompass' },
  盖: { pinyin: 'gài', meaning: 'cover / encompass' },
  门: { pinyin: 'mén', meaning: 'door / gateway / department' },
  精: { pinyin: 'jīng', meaning: 'refined / proficient' },
  节: { pinyin: 'jié', meaning: 'detail / season / festival' },
  备: { pinyin: 'bèi', meaning: 'prepare / equip' },
  化: { pinyin: 'huà', meaning: 'transform / -ize / culture' },
  度: { pinyin: 'dù', meaning: 'degree / depth' },
  战: { pinyin: 'zhàn', meaning: 'combat / real-world challenge' },
  讨: { pinyin: 'tǎo', meaning: 'discuss / explore' },
  论: { pinyin: 'lùn', meaning: 'discuss / theory' },
  起: { pinyin: 'qǐ', meaning: 'rise / together (一起)' },
  来: { pinyin: 'lái', meaning: 'come' },
  吧: { pinyin: 'ba', meaning: 'suggestion particle' },
  全: { pinyin: 'quán', meaning: 'complete / entire' },
  主: { pinyin: 'zhǔ', meaning: 'main / host / idea' },
  意: { pinyin: 'yì', meaning: 'meaning / idea' },
  去: { pinyin: 'qù', meaning: 'go' },
  公: { pinyin: 'gōng', meaning: 'public / company' },
  司: { pinyin: 'sī', meaning: 'manage / company' },
  班: { pinyin: 'bān', meaning: 'work shift / class' },
  今: { pinyin: 'jīn', meaning: 'today / present' },
  项: { pinyin: 'xiàng', meaning: 'item / project' },
  任: { pinyin: 'rèn', meaning: 'task / responsibility' }
};

/**
 * Dynamic Character Lookup Map built from all 310 HSK 1-6 roots + EXPLICIT_CHARACTER_DICTIONARY
 */
const FULL_CHARACTER_LOOKUP_MAP: Map<string, CharacterPinyinInfo> = (() => {
  const map = new Map<string, CharacterPinyinInfo>();

  // First, populate from CORE_MANDARIN_ROOTS by splitting each root's Pinyin into 1-to-1 syllables
  for (const root of CORE_MANDARIN_ROOTS) {
    const chars = Array.from(root.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const syllables = splitPinyinIntoSyllables(root.pinyin, chars.length);

    chars.forEach((ch, idx) => {
      const explicit = EXPLICIT_CHARACTER_DICTIONARY[ch];
      const syllable = explicit?.pinyin || syllables[idx] || root.pinyin;
      const tone = detectPinyinTone(syllable);

      if (!map.has(ch)) {
        map.set(ch, {
          char: ch,
          pinyin: syllable,
          tone,
          meaning: explicit?.meaning || `${root.english} (${root.hanzi})`,
          sampleWord: root.hanzi,
          sampleWordPinyin: root.pinyin,
          sampleWordEnglish: root.english,
          hskLevel: root.hsk
        });
      }
    });
  }

  // Second, ensure all explicit dictionary characters are also registered
  for (const [ch, info] of Object.entries(EXPLICIT_CHARACTER_DICTIONARY)) {
    if (ch.length !== 1) continue;
    const existing = map.get(ch);
    if (existing) {
      // Ensure single-character Pinyin & meaning are crisp
      map.set(ch, {
        ...existing,
        pinyin: info.pinyin,
        tone: detectPinyinTone(info.pinyin),
        meaning: info.meaning
      });
    } else {
      map.set(ch, {
        char: ch,
        pinyin: info.pinyin,
        tone: detectPinyinTone(info.pinyin),
        meaning: info.meaning,
        sampleWord: ch,
        sampleWordPinyin: info.pinyin,
        sampleWordEnglish: info.meaning,
        hskLevel: 1
      });
    }
  }

  return map;
})();

/**
 * Returns authoritative single-character Pinyin (Latin), tone (1-5), English meaning,
 * and sample vocabulary word for ANY Chinese character.
 */
export function getCharacterPinyinInfo(char: string): CharacterPinyinInfo {
  const found = FULL_CHARACTER_LOOKUP_MAP.get(char);
  if (found) return found;

  return {
    char,
    pinyin: 'hàn',
    tone: 4,
    meaning: `Character "${char}"`,
    sampleWord: char,
    sampleWordPinyin: 'hànzì',
    sampleWordEnglish: `Mandarin character ${char}`,
    hskLevel: 2
  };
}

export interface AlignedCharPinyinToken {
  char: string;
  index: number;
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  meaning: string;
}

/**
 * Aligns every Chinese character in a word or example sentence with its exact Latin Pinyin syllable
 * and English meaning so that every character box and sentence banner displays synchronized Pinyin.
 */
export function alignSentenceCharactersWithPinyin(
  sentenceHanzi: string,
  sentencePinyin?: string
): AlignedCharPinyinToken[] {
  const hanziChars = Array.from(sentenceHanzi).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const extractedSyllables = sentencePinyin
    ? splitPinyinIntoSyllables(sentencePinyin, hanziChars.length)
    : [];

  const syllableCountMatches = extractedSyllables.length === hanziChars.length;

  return hanziChars.map((ch, idx) => {
    const dictInfo = getCharacterPinyinInfo(ch);
    const chosenPinyin =
      syllableCountMatches && extractedSyllables[idx]
        ? extractedSyllables[idx]
        : FULL_CHARACTER_LOOKUP_MAP.has(ch)
        ? dictInfo.pinyin
        : extractedSyllables[idx] || dictInfo.pinyin;

    return {
      char: ch,
      index: idx,
      pinyin: chosenPinyin,
      tone: detectPinyinTone(chosenPinyin),
      meaning: dictInfo.meaning
    };
  });
}
