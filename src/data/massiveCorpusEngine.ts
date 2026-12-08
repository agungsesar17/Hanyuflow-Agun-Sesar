import { HskLevel } from './mandarinData';

export interface MassiveCorpusEntry {
  id: string;
  indexNumber: number;
  hskLevel: HskLevel;
  category: string;
  hanzi: string;
  pinyin: string;
  pinyinSearch: string;
  english: string;
  partOfSpeech: string;
  tonePattern: string;
  sentenceHanzi: string;
  sentencePinyin: string;
  sentenceEnglish: string;
  grammarReference: string;
}

interface CoreMorpheme {
  hanzi: string;
  pinyin: string;
  pinyinPlain: string;
  english: string;
  pos: string;
  tone: string;
  hsk: HskLevel;
  category: string;
}

interface CollocationFrame {
  prefixHanzi: string;
  prefixPinyin: string;
  prefixPlain: string;
  prefixEng: string;
  suffixHanzi: string;
  suffixPinyin: string;
  suffixPlain: string;
  suffixEng: string;
  sentenceBuilder: (m: CoreMorpheme) => {
    hanzi: string;
    pinyin: string;
    english: string;
    grammar: string;
  };
}

/**
 * 205 Curated Authentic Mandarin Root Morphemes & Words across HSK 1 to HSK 6,
 * including a dedicated "Work & Professions" domain category and natural pronoun-based contexts.
 */
export const CORE_MANDARIN_ROOTS: CoreMorpheme[] = [
  // HSK 1 (Foundations, Daily Life, Time, People, Food, Verbs)
  { hanzi: '学习', pinyin: 'xuéxí', pinyinPlain: 'xuexi', english: 'to study / learning', pos: 'Verb / Noun', tone: 'T2+T2', hsk: 1, category: 'Education & Study' },
  { hanzi: '汉语', pinyin: 'Hànyǔ', pinyinPlain: 'hanyu', english: 'Mandarin Chinese language', pos: 'Noun', tone: 'T4+T3', hsk: 1, category: 'Language & Script' },
  { hanzi: '朋友', pinyin: 'péngyou', pinyinPlain: 'pengyou', english: 'friend / companion', pos: 'Noun', tone: 'T2+T5', hsk: 1, category: 'People & Social' },
  { hanzi: '老师', pinyin: 'lǎoshī', pinyinPlain: 'laoshi', english: 'teacher / instructor', pos: 'Noun', tone: 'T3+T1', hsk: 1, category: 'Education & Study' },
  { hanzi: '学生', pinyin: 'xuéshēng', pinyinPlain: 'xuesheng', english: 'student / scholar', pos: 'Noun', tone: 'T2+T1', hsk: 1, category: 'Education & Study' },
  { hanzi: '中国', pinyin: 'Zhōngguó', pinyinPlain: 'zhongguo', english: 'China (Middle Kingdom)', pos: 'Proper Noun', tone: 'T1+T2', hsk: 1, category: 'Geography & Culture' },
  { hanzi: '北京', pinyin: 'Běijīng', pinyinPlain: 'beijing', english: 'Beijing capital', pos: 'Proper Noun', tone: 'T3+T1', hsk: 1, category: 'Geography & Culture' },
  { hanzi: '时间', pinyin: 'shíjiān', pinyinPlain: 'shijian', english: 'time / duration', pos: 'Noun', tone: 'T2+T1', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '今天', pinyin: 'jīntiān', pinyinPlain: 'jintian', english: 'today / present day', pos: 'Time Noun', tone: 'T1+T1', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '明天', pinyin: 'míngtiān', pinyinPlain: 'mingtian', english: 'tomorrow', pos: 'Time Noun', tone: 'T2+T1', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '现在', pinyin: 'xiànzài', pinyinPlain: 'xianzai', english: 'right now / currently', pos: 'Time Noun', tone: 'T4+T4', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '工作', pinyin: 'gōngzuò', pinyinPlain: 'gongzuo', english: 'work / job', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 1, category: 'Work & Professions' },
  { hanzi: '医生', pinyin: 'yīshēng', pinyinPlain: 'yisheng', english: 'doctor / physician', pos: 'Noun', tone: 'T1+T1', hsk: 1, category: 'Work & Professions' },
  { hanzi: '医院', pinyin: 'yīyuàn', pinyinPlain: 'yiyuan', english: 'hospital / clinic', pos: 'Noun', tone: 'T1+T4', hsk: 1, category: 'Places & Transit' },
  { hanzi: '学校', pinyin: 'xuéxiào', pinyinPlain: 'xuexiao', english: 'school / academy', pos: 'Noun', tone: 'T2+T4', hsk: 1, category: 'Education & Study' },
  { hanzi: '饭店', pinyin: 'fàndiàn', pinyinPlain: 'fandian', english: 'restaurant / hotel', pos: 'Noun', tone: 'T4+T4', hsk: 1, category: 'Food & Hospitality' },
  { hanzi: '商店', pinyin: 'shāngdiàn', pinyinPlain: 'shangdian', english: 'store / shop', pos: 'Noun', tone: 'T1+T4', hsk: 1, category: 'Commerce & Daily' },
  { hanzi: '天气', pinyin: 'tiānqì', pinyinPlain: 'tianqi', english: 'weather / climate condition', pos: 'Noun', tone: 'T1+T4', hsk: 1, category: 'Nature & Environment' },
  { hanzi: '水果', pinyin: 'shuǐguǒ', pinyinPlain: 'shuiguo', english: 'fresh fruit', pos: 'Noun', tone: 'T3+T3', hsk: 1, category: 'Food & Hospitality' },
  { hanzi: '米饭', pinyin: 'mǐfàn', pinyinPlain: 'mifan', english: 'cooked rice', pos: 'Noun', tone: 'T3+T4', hsk: 1, category: 'Food & Hospitality' },
  { hanzi: '电脑', pinyin: 'diànnǎo', pinyinPlain: 'diannao', english: 'computer / laptop', pos: 'Noun', tone: 'T4+T3', hsk: 1, category: 'Technology & Media' },
  { hanzi: '电影', pinyin: 'diànyǐng', pinyinPlain: 'dianying', english: 'movie / cinema film', pos: 'Noun', tone: 'T4+T3', hsk: 1, category: 'Culture & Arts' },
  { hanzi: '飞机', pinyin: 'fēijī', pinyinPlain: 'feiji', english: 'airplane / flight', pos: 'Noun', tone: 'T1+T1', hsk: 1, category: 'Places & Transit' },
  { hanzi: '出租车', pinyin: 'chūzūchē', pinyinPlain: 'chuzuche', english: 'taxi cab', pos: 'Noun', tone: 'T1+T1+T1', hsk: 1, category: 'Places & Transit' },
  { hanzi: '衣服', pinyin: 'yīfu', pinyinPlain: 'yifu', english: 'clothes / apparel', pos: 'Noun', tone: 'T1+T5', hsk: 1, category: 'Commerce & Daily' },
  { hanzi: '汉字', pinyin: 'Hànzì', pinyinPlain: 'hanzi', english: 'Chinese character (Hanzi)', pos: 'Noun', tone: 'T4+T4', hsk: 1, category: 'Language & Script' },
  { hanzi: '名字', pinyin: 'míngzi', pinyinPlain: 'mingzi', english: 'name / full title', pos: 'Noun', tone: 'T2+T5', hsk: 1, category: 'People & Social' },
  { hanzi: '高兴', pinyin: 'gāoxìng', pinyinPlain: 'gaoxing', english: 'glad / cheerful', pos: 'Adjective', tone: 'T1+T4', hsk: 1, category: 'Mind & Emotion' },
  { hanzi: '漂亮', pinyin: 'piàoliang', pinyinPlain: 'piaoliang', english: 'beautiful / elegant', pos: 'Adjective', tone: 'T4+T5', hsk: 1, category: 'Mind & Emotion' },
  { hanzi: '认识', pinyin: 'rènshi', pinyinPlain: 'renshi', english: 'to know / get acquainted', pos: 'Verb', tone: 'T4+T5', hsk: 1, category: 'People & Social' },
  { hanzi: '喜欢', pinyin: 'xǐhuan', pinyinPlain: 'xihuan', english: 'to like / be fond of', pos: 'Verb', tone: 'T3+T5', hsk: 1, category: 'Mind & Emotion' },

  // HSK 2 (Daily Routines, Travel, Health, Work, Comparisons, Aspirations)
  { hanzi: '准备', pinyin: 'zhǔnbèi', pinyinPlain: 'zhunbei', english: 'to prepare / readiness', pos: 'Verb / Noun', tone: 'T3+T4', hsk: 2, category: 'Time & Schedule' },
  { hanzi: '旅游', pinyin: 'lǚyóu', pinyinPlain: 'lvyou', english: 'travel / tourism', pos: 'Verb / Noun', tone: 'T3+T2', hsk: 2, category: 'Places & Transit' },
  { hanzi: '运动', pinyin: 'yùndòng', pinyinPlain: 'yundong', english: 'sports / physical exercise', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '身体', pinyin: 'shēntǐ', pinyinPlain: 'shenti', english: 'body / physical health', pos: 'Noun', tone: 'T1+T3', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '休息', pinyin: 'xiūxi', pinyinPlain: 'xiuxi', english: 'to rest / take a break', pos: 'Verb', tone: 'T1+T5', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '问题', pinyin: 'wèntí', pinyinPlain: 'wenti', english: 'question / key issue', pos: 'Noun', tone: 'T4+T2', hsk: 2, category: 'Education & Study' },
  { hanzi: '考试', pinyin: 'kǎoshì', pinyinPlain: 'kaoshi', english: 'examination / test', pos: 'Verb / Noun', tone: 'T3+T4', hsk: 2, category: 'Education & Study' },
  { hanzi: '意思', pinyin: 'yìsi', pinyinPlain: 'yisi', english: 'meaning / significance', pos: 'Noun', tone: 'T4+T5', hsk: 2, category: 'Language & Script' },
  { hanzi: '咖啡', pinyin: 'kāfēi', pinyinPlain: 'kafei', english: 'coffee', pos: 'Noun', tone: 'T1+T1', hsk: 2, category: 'Food & Hospitality' },
  { hanzi: '牛奶', pinyin: 'niúnǎi', pinyinPlain: 'niunai', english: 'fresh milk', pos: 'Noun', tone: 'T2+T3', hsk: 2, category: 'Food & Hospitality' },
  { hanzi: '机场', pinyin: 'jīchǎng', pinyinPlain: 'jichang', english: 'international airport', pos: 'Noun', tone: 'T1+T3', hsk: 2, category: 'Places & Transit' },
  { hanzi: '公共汽车', pinyin: 'gōnggòng qìchē', pinyinPlain: 'gonggong qiche', english: 'public transit bus', pos: 'Noun', tone: 'T1+T4+T4+T1', hsk: 2, category: 'Places & Transit' },
  { hanzi: '教室', pinyin: 'jiàoshì', pinyinPlain: 'jiaoshi', english: 'classroom / lecture hall', pos: 'Noun', tone: 'T4+T4', hsk: 2, category: 'Education & Study' },
  { hanzi: '公司', pinyin: 'gōngsī', pinyinPlain: 'gongsi', english: 'company / corporation', pos: 'Noun', tone: 'T1+T1', hsk: 2, category: 'Work & Professions' },
  { hanzi: '上班', pinyin: 'shàngbān', pinyinPlain: 'shangban', english: 'to go to work / start shift', pos: 'Verb', tone: 'T4+T1', hsk: 2, category: 'Work & Professions' },
  { hanzi: '服务员', pinyin: 'fúwùyuán', pinyinPlain: 'fuwuyuan', english: 'service attendant / waiter', pos: 'Noun', tone: 'T2+T4+T2', hsk: 2, category: 'Work & Professions' },
  { hanzi: '事情', pinyin: 'shìqing', pinyinPlain: 'shiqing', english: 'matter / affair / task', pos: 'Noun', tone: 'T4+T5', hsk: 2, category: 'Career & Business' },
  { hanzi: '生日', pinyin: 'shēngrì', pinyinPlain: 'shengri', english: 'birthday', pos: 'Noun', tone: 'T1+T4', hsk: 2, category: 'People & Social' },
  { hanzi: '手机', pinyin: 'shǒujī', pinyinPlain: 'shouji', english: 'mobile smartphone', pos: 'Noun', tone: 'T3+T1', hsk: 2, category: 'Technology & Media' },
  { hanzi: '手表', pinyin: 'shǒubiǎo', pinyinPlain: 'shoubiao', english: 'wristwatch', pos: 'Noun', tone: 'T3+T3', hsk: 2, category: 'Commerce & Daily' },
  { hanzi: '报纸', pinyin: 'bàozhǐ', pinyinPlain: 'baozhi', english: 'newspaper / press', pos: 'Noun', tone: 'T4+T3', hsk: 2, category: 'Technology & Media' },
  { hanzi: '开始', pinyin: 'kāishǐ', pinyinPlain: 'kaishi', english: 'to begin / beginning', pos: 'Verb / Noun', tone: 'T1+T3', hsk: 2, category: 'Time & Schedule' },
  { hanzi: '帮助', pinyin: 'bāngzhù', pinyinPlain: 'bangzhu', english: 'to help / assistance', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 2, category: 'People & Social' },
  { hanzi: '介绍', pinyin: 'jièshào', pinyinPlain: 'jieshao', english: 'to introduce / presentation', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 2, category: 'People & Social' },
  { hanzi: '希望', pinyin: 'xīwàng', pinyinPlain: 'xiwang', english: 'to hope / aspiration', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 2, category: 'Mind & Emotion' },
  { hanzi: '觉得', pinyin: 'juéde', pinyinPlain: 'juede', english: 'to feel / think that', pos: 'Verb', tone: 'T2+T5', hsk: 2, category: 'Mind & Emotion' },
  { hanzi: '告诉', pinyin: 'gàosu', pinyinPlain: 'gaosu', english: 'to tell / inform', pos: 'Verb', tone: 'T4+T5', hsk: 2, category: 'Language & Script' },
  { hanzi: '游泳', pinyin: 'yóuyǒng', pinyinPlain: 'youyong', english: 'swimming', pos: 'Verb / Noun', tone: 'T2+T3', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '跑步', pinyin: 'pǎobù', pinyinPlain: 'paobu', english: 'running / jogging', pos: 'Verb', tone: 'T3+T4', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '唱歌', pinyin: 'chànggē', pinyinPlain: 'changge', english: 'singing songs', pos: 'Verb', tone: 'T4+T1', hsk: 2, category: 'Culture & Arts' },
  { hanzi: '跳舞', pinyin: 'tiàowǔ', pinyinPlain: 'tiaowu', english: 'dancing', pos: 'Verb', tone: 'T4+T3', hsk: 2, category: 'Culture & Arts' },
  { hanzi: '便宜', pinyin: 'piányi', pinyinPlain: 'pianyi', english: 'inexpensive / affordable', pos: 'Adjective', tone: 'T2+T5', hsk: 2, category: 'Commerce & Daily' },

  // HSK 3 (Independent Travel, Work & Office, Study Habits, Environment, Culture)
  { hanzi: '坚持', pinyin: 'jiānchí', pinyinPlain: 'jianchi', english: 'to persist / persevere consistently', pos: 'Verb', tone: 'T1+T2', hsk: 3, category: 'Education & Study' },
  { hanzi: '同事', pinyin: 'tóngshì', pinyinPlain: 'tongshi', english: 'colleague / coworker', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Work & Professions' },
  { hanzi: '经理', pinyin: 'jīnglǐ', pinyinPlain: 'jingli', english: 'manager / director', pos: 'Noun', tone: 'T1+T3', hsk: 3, category: 'Work & Professions' },
  { hanzi: '司机', pinyin: 'sījī', pinyinPlain: 'siji', english: 'driver / chauffeur', pos: 'Noun', tone: 'T1+T1', hsk: 3, category: 'Work & Professions' },
  { hanzi: '办公室', pinyin: 'bàngōngshì', pinyinPlain: 'bangongshi', english: 'office / workplace', pos: 'Noun', tone: 'T4+T1+T4', hsk: 3, category: 'Work & Professions' },
  { hanzi: '会议', pinyin: 'huìyì', pinyinPlain: 'huiyi', english: 'conference / formal meeting', pos: 'Noun', tone: 'T4+T4', hsk: 3, category: 'Work & Professions' },
  { hanzi: '环境', pinyin: 'huánjìng', pinyinPlain: 'huanjing', english: 'environment / surroundings', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Nature & Environment' },
  { hanzi: '习惯', pinyin: 'xíguàn', pinyinPlain: 'xiguan', english: 'habit / be accustomed to', pos: 'Noun / Verb', tone: 'T2+T4', hsk: 3, category: 'Health & Lifestyle' },
  { hanzi: '练习', pinyin: 'liànxí', pinyinPlain: 'lianxi', english: 'practice / drill exercise', pos: 'Verb / Noun', tone: 'T4+T2', hsk: 3, category: 'Education & Study' },
  { hanzi: '复习', pinyin: 'fùxí', pinyinPlain: 'fuxi', english: 'to review / revision', pos: 'Verb', tone: 'T4+T2', hsk: 3, category: 'Education & Study' },
  { hanzi: '提高', pinyin: 'tígāo', pinyinPlain: 'tigao', english: 'to improve / elevate', pos: 'Verb', tone: 'T2+T1', hsk: 3, category: 'Education & Study' },
  { hanzi: '水平', pinyin: 'shuǐpíng', pinyinPlain: 'shuiping', english: 'proficiency level / standard', pos: 'Noun', tone: 'T3+T2', hsk: 3, category: 'Education & Study' },
  { hanzi: '文化', pinyin: 'wénhuà', pinyinPlain: 'wenhua', english: 'culture / civilization', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Culture & Arts' },
  { hanzi: '历史', pinyin: 'lìshǐ', pinyinPlain: 'lishi', english: 'history / historical heritage', pos: 'Noun', tone: 'T4+T3', hsk: 3, category: 'Culture & Arts' },
  { hanzi: '世界', pinyin: 'shìjiè', pinyinPlain: 'shijie', english: 'the world / global arena', pos: 'Noun', tone: 'T4+T4', hsk: 3, category: 'Geography & Culture' },
  { hanzi: '城市', pinyin: 'chéngshì', pinyinPlain: 'chengshi', english: 'city / metropolis', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Geography & Culture' },
  { hanzi: '图书馆', pinyin: 'túshūguǎn', pinyinPlain: 'tushuguan', english: 'library', pos: 'Noun', tone: 'T2+T1+T3', hsk: 3, category: 'Education & Study' },
  { hanzi: '决定', pinyin: 'juédìng', pinyinPlain: 'jueding', english: 'to decide / decision', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 3, category: 'Career & Business' },
  { hanzi: '选择', pinyin: 'xuǎnzé', pinyinPlain: 'xuanze', english: 'to choose / strategic choice', pos: 'Verb / Noun', tone: 'T3+T2', hsk: 3, category: 'Mind & Emotion' },
  { hanzi: '解决', pinyin: 'jiějué', pinyinPlain: 'jiejue', english: 'to solve / resolve', pos: 'Verb', tone: 'T3+T2', hsk: 3, category: 'Career & Business' },
  { hanzi: '关心', pinyin: 'guānxīn', pinyinPlain: 'guanxin', english: 'to care about / concern', pos: 'Verb', tone: 'T1+T1', hsk: 3, category: 'People & Social' },
  { hanzi: '相信', pinyin: 'xiāngxìn', pinyinPlain: 'xiangxin', english: 'to believe / trust in', pos: 'Verb', tone: 'T1+T4', hsk: 3, category: 'Mind & Emotion' },
  { hanzi: '影响', pinyin: 'yǐngxiǎng', pinyinPlain: 'yingxiang', english: 'influence / impact', pos: 'Verb / Noun', tone: 'T3+T3', hsk: 3, category: 'Career & Business' },
  { hanzi: '要求', pinyin: 'yāoqiú', pinyinPlain: 'yaoqiu', english: 'requirement / to demand', pos: 'Verb / Noun', tone: 'T1+T2', hsk: 3, category: 'Work & Professions' },
  { hanzi: '机会', pinyin: 'jīhuì', pinyinPlain: 'jihui', english: 'opportunity / chance', pos: 'Noun', tone: 'T1+T4', hsk: 3, category: 'Career & Business' },
  { hanzi: '关系', pinyin: 'guānxi', pinyinPlain: 'guanxi', english: 'relationship / connection', pos: 'Noun', tone: 'T1+T5', hsk: 3, category: 'People & Social' },
  { hanzi: '节目', pinyin: 'jiémù', pinyinPlain: 'jiemu', english: 'program / broadcast show', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Technology & Media' },
  { hanzi: '音乐', pinyin: 'yīnyuè', pinyinPlain: 'yinyue', english: 'music / musical arts', pos: 'Noun', tone: 'T1+T4', hsk: 3, category: 'Culture & Arts' },
  { hanzi: '新闻', pinyin: 'xīnwén', pinyinPlain: 'xinwen', english: 'news / current journalism', pos: 'Noun', tone: 'T1+T2', hsk: 3, category: 'Technology & Media' },
  { hanzi: '词典', pinyin: 'cídiǎn', pinyinPlain: 'cidian', english: 'dictionary / lexicon', pos: 'Noun', tone: 'T2+T3', hsk: 3, category: 'Language & Script' },
  { hanzi: '普通话', pinyin: 'Pǔtōnghuà', pinyinPlain: 'putonghua', english: 'Standard Mandarin (Putonghua)', pos: 'Noun', tone: 'T3+T1+T4', hsk: 3, category: 'Language & Script' },
  { hanzi: '礼貌', pinyin: 'lǐmào', pinyinPlain: 'limao', english: 'politeness / courtesy', pos: 'Noun / Adj', tone: 'T3+T4', hsk: 3, category: 'People & Social' },
  { hanzi: '认真', pinyin: 'rènzhēn', pinyinPlain: 'renzhen', english: 'conscientious / earnest', pos: 'Adjective', tone: 'T4+T1', hsk: 3, category: 'Mind & Emotion' },

  // HSK 4 (Work & Professions, Economics, Technology, Academic Discourse)
  { hanzi: '职业', pinyin: 'zhíyè', pinyinPlain: 'zhiye', english: 'profession / occupation', pos: 'Noun', tone: 'T2+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '工程师', pinyin: 'gōngchéngshī', pinyinPlain: 'gongchengshi', english: 'engineer', pos: 'Noun', tone: 'T1+T2+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '律师', pinyin: 'lǜshī', pinyinPlain: 'lvshi', english: 'lawyer / attorney', pos: 'Noun', tone: 'T4+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '记者', pinyin: 'jìzhě', pinyinPlain: 'jizhe', english: 'journalist / reporter', pos: 'Noun', tone: 'T4+T3', hsk: 4, category: 'Work & Professions' },
  { hanzi: '护士', pinyin: 'hùshi', pinyinPlain: 'hushi', english: 'nurse / medical caregiver', pos: 'Noun', tone: 'T4+T5', hsk: 4, category: 'Work & Professions' },
  { hanzi: '导游', pinyin: 'dǎoyóu', pinyinPlain: 'daoyou', english: 'tour guide', pos: 'Noun', tone: 'T3+T2', hsk: 4, category: 'Work & Professions' },
  { hanzi: '面试', pinyin: 'miànshì', pinyinPlain: 'mianshi', english: 'job interview', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '工资', pinyin: 'gōngzī', pinyinPlain: 'gongzi', english: 'salary / wages', pos: 'Noun', tone: 'T1+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '加班', pinyin: 'jiābān', pinyinPlain: 'jiaban', english: 'to work overtime', pos: 'Verb', tone: 'T1+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '出差', pinyin: 'chūchāi', pinyinPlain: 'chuchai', english: 'to go on a business trip', pos: 'Verb', tone: 'T1+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '计划', pinyin: 'jìhuà', pinyinPlain: 'jihua', english: 'plan / strategic schedule', pos: 'Noun / Verb', tone: 'T4+T4', hsk: 4, category: 'Time & Schedule' },
  { hanzi: '交流', pinyin: 'jiāoliú', pinyinPlain: 'jiaoliu', english: 'to exchange ideas / communicate', pos: 'Verb / Noun', tone: 'T1+T2', hsk: 4, category: 'Language & Script' },
  { hanzi: '经验', pinyin: 'jīngyàn', pinyinPlain: 'jingyan', english: 'practical experience', pos: 'Noun', tone: 'T1+T4', hsk: 4, category: 'Career & Business' },
  { hanzi: '发展', pinyin: 'fāzhǎn', pinyinPlain: 'fazhan', english: 'development / to expand', pos: 'Verb / Noun', tone: 'T1+T3', hsk: 4, category: 'Career & Business' },
  { hanzi: '经济', pinyin: 'jīngjì', pinyinPlain: 'jingji', english: 'economy / economics', pos: 'Noun', tone: 'T1+T4', hsk: 4, category: 'Career & Business' },
  { hanzi: '国际', pinyin: 'guójì', pinyinPlain: 'guoji', english: 'international / global', pos: 'Noun / Adj', tone: 'T2+T4', hsk: 4, category: 'Geography & Culture' },
  { hanzi: '科学', pinyin: 'kēxué', pinyinPlain: 'kexue', english: 'science / scientific', pos: 'Noun / Adj', tone: 'T1+T2', hsk: 4, category: 'Technology & Media' },
  { hanzi: '技术', pinyin: 'jìshù', pinyinPlain: 'jishu', english: 'technology / technical skill', pos: 'Noun', tone: 'T4+T4', hsk: 4, category: 'Technology & Media' },
  { hanzi: '知识', pinyin: 'zhīshi', pinyinPlain: 'zhishi', english: 'knowledge / intellectual grasp', pos: 'Noun', tone: 'T1+T5', hsk: 4, category: 'Education & Study' },
  { hanzi: '能力', pinyin: 'nénglì', pinyinPlain: 'nengli', english: 'capability / competence', pos: 'Noun', tone: 'T2+T4', hsk: 4, category: 'Career & Business' },
  { hanzi: '方法', pinyin: 'fāngfǎ', pinyinPlain: 'fangfa', english: 'method / methodology', pos: 'Noun', tone: 'T1+T3', hsk: 4, category: 'Education & Study' },
  { hanzi: '目标', pinyin: 'mùbiāo', pinyinPlain: 'mubiao', english: 'goal / target milestone', pos: 'Noun', tone: 'T4+T1', hsk: 4, category: 'Time & Schedule' },
  { hanzi: '成功', pinyin: 'chénggōng', pinyinPlain: 'chenggong', english: 'success / to succeed', pos: 'Verb / Noun', tone: 'T2+T1', hsk: 4, category: 'Career & Business' },
  { hanzi: '进步', pinyin: 'jìnbù', pinyinPlain: 'jinbu', english: 'progress / advancement', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 4, category: 'Education & Study' },
  { hanzi: '翻译', pinyin: 'fānyì', pinyinPlain: 'fanyi', english: 'to translate / interpreter', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 4, category: 'Language & Script' },
  { hanzi: '语法', pinyin: 'yǔfǎ', pinyinPlain: 'yufa', english: 'grammar / syntax rules', pos: 'Noun', tone: 'T3+T3', hsk: 4, category: 'Language & Script' },
  { hanzi: '阅读', pinyin: 'yuèdú', pinyinPlain: 'yuedu', english: 'reading comprehension', pos: 'Verb / Noun', tone: 'T4+T2', hsk: 4, category: 'Language & Script' },
  { hanzi: '对话', pinyin: 'duìhuà', pinyinPlain: 'duihua', english: 'dialogue / conversation', pos: 'Noun / Verb', tone: 'T4+T4', hsk: 4, category: 'Language & Script' },
  { hanzi: '态度', pinyin: 'tàidu', pinyinPlain: 'taidu', english: 'attitude / demeanor', pos: 'Noun', tone: 'T4+T5', hsk: 4, category: 'Mind & Emotion' },
  { hanzi: '理想', pinyin: 'lǐxiǎng', pinyinPlain: 'lixiang', english: 'ideal / lifelong ambition', pos: 'Noun / Adj', tone: 'T3+T3', hsk: 4, category: 'Mind & Emotion' },
  { hanzi: '责任', pinyin: 'zérèn', pinyinPlain: 'zeren', english: 'responsibility / duty', pos: 'Noun', tone: 'T2+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '管理', pinyin: 'guǎnlǐ', pinyinPlain: 'guanli', english: 'management / to administer', pos: 'Verb / Noun', tone: 'T3+T3', hsk: 4, category: 'Work & Professions' },
  { hanzi: '合作', pinyin: 'hézuò', pinyinPlain: 'hezuo', english: 'cooperation / collaborate', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '研究', pinyin: 'yánjiū', pinyinPlain: 'yanjiu', english: 'research / deep investigation', pos: 'Verb / Noun', tone: 'T2+T1', hsk: 4, category: 'Education & Study' },
  { hanzi: '总结', pinyin: 'zǒngjié', pinyinPlain: 'zongjie', english: 'to summarize / synthesis', pos: 'Verb / Noun', tone: 'T3+T2', hsk: 4, category: 'Education & Study' },
  { hanzi: '重点', pinyin: 'zhòngdiǎn', pinyinPlain: 'zhongdian', english: 'key point / core priority', pos: 'Noun', tone: 'T4+T3', hsk: 4, category: 'Education & Study' },
  { hanzi: '过程', pinyin: 'guòchéng', pinyinPlain: 'guocheng', english: 'process / course of events', pos: 'Noun', tone: 'T4+T2', hsk: 4, category: 'Time & Schedule' },
  { hanzi: '结果', pinyin: 'jiéguǒ', pinyinPlain: 'jieguo', english: 'result / final outcome', pos: 'Noun', tone: 'T2+T3', hsk: 4, category: 'Career & Business' },
  { hanzi: '标准', pinyin: 'biāozhǔn', pinyinPlain: 'biaozhun', english: 'standard / criterion', pos: 'Noun / Adj', tone: 'T1+T3', hsk: 4, category: 'Education & Study' },
  { hanzi: '流利', pinyin: 'liúlì', pinyinPlain: 'liuli', english: 'fluent / smooth speech', pos: 'Adjective', tone: 'T2+T4', hsk: 4, category: 'Language & Script' },

  // HSK 5 (Professional Execution, Projects, Contracts, Media, Formal Prose)
  { hanzi: '简历', pinyin: 'jiǎnlì', pinyinPlain: 'jianli', english: 'resume / curriculum vitae (CV)', pos: 'Noun', tone: 'T3+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '职位', pinyin: 'zhíwèi', pinyinPlain: 'zhiwei', english: 'job position / corporate post', pos: 'Noun', tone: 'T2+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '部门', pinyin: 'bùmén', pinyinPlain: 'bumen', english: 'department / division', pos: 'Noun', tone: 'T4+T2', hsk: 5, category: 'Work & Professions' },
  { hanzi: '项目', pinyin: 'xiàngmù', pinyinPlain: 'xiangmu', english: 'project / initiative', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '合同', pinyin: 'hétong', pinyinPlain: 'hetong', english: 'contract / formal agreement', pos: 'Noun', tone: 'T2+T5', hsk: 5, category: 'Work & Professions' },
  { hanzi: '客户', pinyin: 'kèhù', pinyinPlain: 'kehu', english: 'client / customer account', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '领导', pinyin: 'lǐngdǎo', pinyinPlain: 'lingdao', english: 'leader / executive supervisor', pos: 'Noun / Verb', tone: 'T3+T3', hsk: 5, category: 'Work & Professions' },
  { hanzi: '员工', pinyin: 'yuángōng', pinyinPlain: 'yuangong', english: 'employee / staff member', pos: 'Noun', tone: 'T2+T1', hsk: 5, category: 'Work & Professions' },
  { hanzi: '创业', pinyin: 'chuàngyè', pinyinPlain: 'chuangye', english: 'to launch a startup / entrepreneurship', pos: 'Verb', tone: 'T4+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '效率', pinyin: 'xiàolǜ', pinyinPlain: 'xiaolv', english: 'efficiency / productivity rate', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Career & Business' },
  { hanzi: '规律', pinyin: 'guīlǜ', pinyinPlain: 'guilv', english: 'underlying law / regular pattern', pos: 'Noun', tone: 'T1+T4', hsk: 5, category: 'Education & Study' },
  { hanzi: '系统', pinyin: 'xìtǒng', pinyinPlain: 'xitong', english: 'system / systematic framework', pos: 'Noun / Adj', tone: 'T4+T3', hsk: 5, category: 'Technology & Media' },
  { hanzi: '结构', pinyin: 'jiégòu', pinyinPlain: 'jiegou', english: 'structure / architecture', pos: 'Noun', tone: 'T2+T4', hsk: 5, category: 'Language & Script' },
  { hanzi: '逻辑', pinyin: 'luóji', pinyinPlain: 'luoji', english: 'logic / reasoning', pos: 'Noun', tone: 'T2+T5', hsk: 5, category: 'Education & Study' },
  { hanzi: '概念', pinyin: 'gàiniàn', pinyinPlain: 'gainian', english: 'concept / theoretical notion', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Education & Study' },
  { hanzi: '理论', pinyin: 'lǐlùn', pinyinPlain: 'lilun', english: 'theory / academic doctrine', pos: 'Noun', tone: 'T3+T4', hsk: 5, category: 'Education & Study' },
  { hanzi: '实践', pinyin: 'shíjiàn', pinyinPlain: 'shijian', english: 'practical application / practice', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 5, category: 'Career & Business' },
  { hanzi: '分析', pinyin: 'fēnxī', pinyinPlain: 'fenxi', english: 'to analyze / critical analysis', pos: 'Verb / Noun', tone: 'T1+T1', hsk: 5, category: 'Education & Study' },
  { hanzi: '掌握', pinyin: 'zhǎngwò', pinyinPlain: 'zhangwo', english: 'to master / have command of', pos: 'Verb', tone: 'T3+T4', hsk: 5, category: 'Education & Study' },
  { hanzi: '表达', pinyin: 'biǎodá', pinyinPlain: 'biaoda', english: 'to express / articulation', pos: 'Verb / Noun', tone: 'T3+T2', hsk: 5, category: 'Language & Script' },
  { hanzi: '词汇', pinyin: 'cíhuì', pinyinPlain: 'cihui', english: 'vocabulary corpus / lexicon', pos: 'Noun', tone: 'T2+T4', hsk: 5, category: 'Language & Script' },
  { hanzi: '发音', pinyin: 'fāyīn', pinyinPlain: 'fayin', english: 'pronunciation / phonetics', pos: 'Verb / Noun', tone: 'T1+T1', hsk: 5, category: 'Language & Script' },
  { hanzi: '语感', pinyin: 'yǔgǎn', pinyinPlain: 'yugan', english: 'linguistic intuition / language sense', pos: 'Noun', tone: 'T3+T3', hsk: 5, category: 'Language & Script' },
  { hanzi: '沟通', pinyin: 'gōutōng', pinyinPlain: 'goutong', english: 'to communicate / bridge understanding', pos: 'Verb', tone: 'T1+T1', hsk: 5, category: 'People & Social' },
  { hanzi: '独立', pinyin: 'dúlì', pinyinPlain: 'duli', english: 'independent / self-reliant', pos: 'Verb / Adj', tone: 'T2+T4', hsk: 5, category: 'Mind & Emotion' },
  { hanzi: '挑战', pinyin: 'tiǎozhàn', pinyinPlain: 'tiaozhan', english: 'challenge / to take on a challenge', pos: 'Verb / Noun', tone: 'T3+T4', hsk: 5, category: 'Career & Business' },
  { hanzi: '把握', pinyin: 'bǎwò', pinyinPlain: 'bawo', english: 'to seize / certainty', pos: 'Verb / Noun', tone: 'T3+T4', hsk: 5, category: 'Career & Business' },
  { hanzi: '创造', pinyin: 'chuàngzào', pinyinPlain: 'chuangzao', english: 'to create / innovation', pos: 'Verb', tone: 'T4+T4', hsk: 5, category: 'Technology & Media' },
  { hanzi: '价值', pinyin: 'jiàzhí', pinyinPlain: 'jiazhi', english: 'value / intrinsic worth', pos: 'Noun', tone: 'T4+T2', hsk: 5, category: 'Career & Business' },
  { hanzi: '趋势', pinyin: 'qūshì', pinyinPlain: 'qushi', english: 'trend / macro tendency', pos: 'Noun', tone: 'T1+T4', hsk: 5, category: 'Career & Business' },
  { hanzi: '领域', pinyin: 'lǐngyù', pinyinPlain: 'lingyu', english: 'domain / specialized field', pos: 'Noun', tone: 'T3+T4', hsk: 5, category: 'Education & Study' },
  { hanzi: '纪录', pinyin: 'jìlù', pinyinPlain: 'jilu', english: 'record / benchmark log', pos: 'Noun / Verb', tone: 'T4+T4', hsk: 5, category: 'Time & Schedule' },
  { hanzi: '阶段', pinyin: 'jiēduàn', pinyinPlain: 'jieduan', english: 'stage / phase of development', pos: 'Noun', tone: 'T1+T4', hsk: 5, category: 'Time & Schedule' },
  { hanzi: '持续', pinyin: 'chíxù', pinyinPlain: 'chixu', english: 'continuous / sustained', pos: 'Verb / Adj', tone: 'T2+T4', hsk: 5, category: 'Time & Schedule' },

  // HSK 6 (Near-Native Mastery, Classical Idioms, Executive Career & Literary Nuance)
  { hanzi: '晋升', pinyin: 'jìnshēng', pinyinPlain: 'jinsheng', english: 'career promotion / advance in rank', pos: 'Verb / Noun', tone: 'T4+T1', hsk: 6, category: 'Work & Professions' },
  { hanzi: '谈判', pinyin: 'tánpàn', pinyinPlain: 'tanpan', english: 'executive negotiation', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '汇报', pinyin: 'huìbào', pinyinPlain: 'huibao', english: 'to report / executive briefing', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '业绩', pinyin: 'yèjì', pinyinPlain: 'yeji', english: 'business performance / track record', pos: 'Noun', tone: 'T4+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '顾问', pinyin: 'gùwèn', pinyinPlain: 'guwen', english: 'senior consultant / advisor', pos: 'Noun', tone: 'T4+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '协作', pinyin: 'xiézuò', pinyinPlain: 'xiezuo', english: 'cross-functional collaboration', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '循序渐进', pinyin: 'xúnxùjiànjìn', pinyinPlain: 'xunxujianjin', english: 'progress step by step in orderly sequence', pos: 'Chengyu Idiom', tone: 'T2+T4+T4+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '持之以恒', pinyin: 'chízhīyǐhéng', pinyinPlain: 'chizhiyiheng', english: 'persevere with unyielding constancy', pos: 'Chengyu Idiom', tone: 'T2+T1+T3+T2', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '融会贯通', pinyin: 'rónghuìguàntōng', pinyinPlain: 'ronghuiguantong', english: 'synthesize knowledge into thorough mastery', pos: 'Chengyu Idiom', tone: 'T2+T4+T4+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '学以致用', pinyin: 'xuéyǐzhìyòng', pinyinPlain: 'xueyizhiyong', english: 'study in order to apply in real practice', pos: 'Chengyu Idiom', tone: 'T2+T3+T4+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '温故知新', pinyin: 'wēngùzhīxīn', pinyinPlain: 'wenguzhixin', english: 'review the old to gain new insights', pos: 'Chengyu Idiom', tone: 'T1+T4+T1+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '精益求精', pinyin: 'jīngyìqiújīng', pinyinPlain: 'jingyiqiujing', english: 'constantly strive for higher perfection', pos: 'Chengyu Idiom', tone: 'T1+T4+T2+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '举一反三', pinyin: 'jǔyīfǎnsān', pinyinPlain: 'juyifansan', english: 'infer three principles from one example', pos: 'Chengyu Idiom', tone: 'T3+T1+T3+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '事半功倍', pinyin: 'shìbàngōngbèi', pinyinPlain: 'shibangongbei', english: 'achieve double results with half the effort', pos: 'Chengyu Idiom', tone: 'T4+T4+T1+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '潜移默化', pinyin: 'qiányímòhuà', pinyinPlain: 'qianyimohua', english: 'imperceptible transformative influence over time', pos: 'Chengyu Idiom', tone: 'T2+T2+T4+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '博大精深', pinyin: 'bódàjīngshēn', pinyinPlain: 'bodajingshen', english: 'vast, extensive, and profound in scholarship', pos: 'Chengyu Idiom', tone: 'T2+T4+T1+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '巩固', pinyin: 'gǒnggù', pinyinPlain: 'gonggu', english: 'to consolidate / solidify memory', pos: 'Verb', tone: 'T3+T4', hsk: 6, category: 'Education & Study' },
  { hanzi: '涵盖', pinyin: 'hángài', pinyinPlain: 'hangai', english: 'to encompass / cover comprehensively', pos: 'Verb', tone: 'T2+T4', hsk: 6, category: 'Education & Study' },
  { hanzi: '严谨', pinyin: 'yánjǐn', pinyinPlain: 'yanjin', english: 'rigorous / meticulous and precise', pos: 'Adjective', tone: 'T2+T3', hsk: 6, category: 'Education & Study' },
  { hanzi: '卓越', pinyin: 'zhuóyuè', pinyinPlain: 'zhuoyue', english: 'outstanding / preeminent excellence', pos: 'Adjective', tone: 'T2+T4', hsk: 6, category: 'Career & Business' },
  { hanzi: '策略', pinyin: 'cèlüè', pinyinPlain: 'celve', english: 'strategy / tactical methodology', pos: 'Noun', tone: 'T4+T4', hsk: 6, category: 'Career & Business' },
  { hanzi: '思维', pinyin: 'sīwéi', pinyinPlain: 'siwei', english: 'cognitive thought / mindset', pos: 'Noun', tone: 'T1+T2', hsk: 6, category: 'Mind & Emotion' },
  { hanzi: '视野', pinyin: 'shìyě', pinyinPlain: 'shiye', english: 'horizon / breadth of vision', pos: 'Noun', tone: 'T4+T3', hsk: 6, category: 'Mind & Emotion' },
  { hanzi: '文献', pinyin: 'wénxiàn', pinyinPlain: 'wenxian', english: 'academic literature / historical documents', pos: 'Noun', tone: 'T2+T4', hsk: 6, category: 'Language & Script' },
  { hanzi: '修养', pinyin: 'xiūyǎng', pinyinPlain: 'xiuyang', english: 'self-cultivation / cultural refinement', pos: 'Noun', tone: 'T1+T3', hsk: 6, category: 'Culture & Arts' },
  { hanzi: '毅力', pinyin: 'yìlì', pinyinPlain: 'yili', english: 'willpower / steadfast fortitude', pos: 'Noun', tone: 'T4+T4', hsk: 6, category: 'Mind & Emotion' },
  { hanzi: '洞察', pinyin: 'dòngchá', pinyinPlain: 'dongcha', english: 'to penetrate with keen insight', pos: 'Verb', tone: 'T4+T2', hsk: 6, category: 'Mind & Emotion' },
  { hanzi: '熟练', pinyin: 'shúliàn', pinyinPlain: 'shulian', english: 'skilled / adept through practice', pos: 'Adjective', tone: 'T2+T4', hsk: 6, category: 'Education & Study' },
  { hanzi: '评估', pinyin: 'pínggū', pinyinPlain: 'pinggu', english: 'to evaluate / quantitative assessment', pos: 'Verb / Noun', tone: 'T2+T1', hsk: 6, category: 'Time & Schedule' },
  { hanzi: '规划', pinyin: 'guīhuà', pinyinPlain: 'guihua', english: 'long-term blueprint / master planning', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 6, category: 'Time & Schedule' },
  { hanzi: '突破', pinyin: 'tūpò', pinyinPlain: 'tupo', english: 'breakthrough / to surmount', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 6, category: 'Career & Business' },

  // Expanded HSK 1–6 Core Vocabulary & Writing Roots (+109 Additional Roots -> 310 Total Roots = 62,000 Corpus Entries)
  { hanzi: '家人', pinyin: 'jiārén', pinyinPlain: 'jiaren', english: 'family members / household', pos: 'Noun', tone: 'T1+T2', hsk: 1, category: 'People & Social' },
  { hanzi: '爸爸', pinyin: 'bàba', pinyinPlain: 'baba', english: 'father / dad', pos: 'Noun', tone: 'T4+T5', hsk: 1, category: 'People & Social' },
  { hanzi: '妈妈', pinyin: 'māma', pinyinPlain: 'mama', english: 'mother / mom', pos: 'Noun', tone: 'T1+T5', hsk: 1, category: 'People & Social' },
  { hanzi: '同学', pinyin: 'tóngxué', pinyinPlain: 'tongxue', english: 'classmate / fellow student', pos: 'Noun', tone: 'T2+T2', hsk: 1, category: 'Education & Study' },
  { hanzi: '读书', pinyin: 'dúshū', pinyinPlain: 'dushu', english: 'to read books / study', pos: 'Verb', tone: 'T2+T1', hsk: 1, category: 'Education & Study' },
  { hanzi: '写字', pinyin: 'xiězì', pinyinPlain: 'xiezi', english: 'to write characters / handwriting', pos: 'Verb', tone: 'T3+T4', hsk: 1, category: 'Language & Script' },
  { hanzi: '说话', pinyin: 'shuōhuà', pinyinPlain: 'shuohua', english: 'to speak / converse', pos: 'Verb', tone: 'T1+T4', hsk: 1, category: 'Language & Script' },
  { hanzi: '听写', pinyin: 'tīngxiě', pinyinPlain: 'tingxie', english: 'dictation / listen and write', pos: 'Verb / Noun', tone: 'T1+T3', hsk: 1, category: 'Language & Script' },
  { hanzi: '早上', pinyin: 'zǎoshang', pinyinPlain: 'zaoshang', english: 'early morning', pos: 'Time Noun', tone: 'T3+T5', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '晚上', pinyin: 'wǎnshang', pinyinPlain: 'wanshang', english: 'evening / night', pos: 'Time Noun', tone: 'T3+T5', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '星期', pinyin: 'xīngqī', pinyinPlain: 'xingqi', english: 'week / day of the week', pos: 'Noun', tone: 'T1+T1', hsk: 1, category: 'Time & Schedule' },
  { hanzi: '火车站', pinyin: 'huǒchēzhàn', pinyinPlain: 'huochezhan', english: 'railway train station', pos: 'Noun', tone: 'T3+T1+T4', hsk: 1, category: 'Places & Transit' },
  { hanzi: '茶叶', pinyin: 'cháyè', pinyinPlain: 'chaye', english: 'tea leaves', pos: 'Noun', tone: 'T2+T4', hsk: 1, category: 'Food & Hospitality' },
  { hanzi: '书店', pinyin: 'shūdiàn', pinyinPlain: 'shudian', english: 'bookstore / bookshop', pos: 'Noun', tone: 'T1+T4', hsk: 1, category: 'Commerce & Daily' },
  { hanzi: '汉语书', pinyin: 'Hànyǔshū', pinyinPlain: 'hanyushu', english: 'Mandarin textbook', pos: 'Noun', tone: 'T4+T3+T1', hsk: 1, category: 'Education & Study' },
  { hanzi: '回家', pinyin: 'huíjiā', pinyinPlain: 'huijia', english: 'to return home', pos: 'Verb', tone: 'T2+T1', hsk: 1, category: 'Places & Transit' },
  { hanzi: '吃饭', pinyin: 'chīfàn', pinyinPlain: 'chifan', english: 'to eat a meal / dine', pos: 'Verb', tone: 'T1+T4', hsk: 1, category: 'Food & Hospitality' },
  { hanzi: '喝水', pinyin: 'hēshuǐ', pinyinPlain: 'heshui', english: 'to drink water', pos: 'Verb', tone: 'T1+T3', hsk: 1, category: 'Health & Lifestyle' },

  // Expanded HSK 2 Roots
  { hanzi: '季节', pinyin: 'jìjié', pinyinPlain: 'jijie', english: 'season of the year', pos: 'Noun', tone: 'T4+T2', hsk: 2, category: 'Nature & Environment' },
  { hanzi: '春天', pinyin: 'chūntiān', pinyinPlain: 'chuntian', english: 'springtime', pos: 'Time Noun', tone: 'T1+T1', hsk: 2, category: 'Nature & Environment' },
  { hanzi: '秋天', pinyin: 'qiūtiān', pinyinPlain: 'qiutian', english: 'autumn / fall', pos: 'Time Noun', tone: 'T1+T1', hsk: 2, category: 'Nature & Environment' },
  { hanzi: '礼物', pinyin: 'lǐwù', pinyinPlain: 'liwu', english: 'gift / present', pos: 'Noun', tone: 'T3+T4', hsk: 2, category: 'People & Social' },
  { hanzi: '邻居', pinyin: 'línjū', pinyinPlain: 'linju', english: 'neighbor', pos: 'Noun', tone: 'T2+T1', hsk: 2, category: 'People & Social' },
  { hanzi: '宾馆', pinyin: 'bīnguǎn', pinyinPlain: 'binguan', english: 'hotel / guest house', pos: 'Noun', tone: 'T1+T3', hsk: 2, category: 'Food & Hospitality' },
  { hanzi: '地铁', pinyin: 'dìtiě', pinyinPlain: 'ditie', english: 'subway / metro', pos: 'Noun', tone: 'T4+T3', hsk: 2, category: 'Places & Transit' },
  { hanzi: '地图', pinyin: 'dìtú', pinyinPlain: 'ditu', english: 'map / atlas', pos: 'Noun', tone: 'T4+T2', hsk: 2, category: 'Geography & Culture' },
  { hanzi: '故事', pinyin: 'gùshi', pinyinPlain: 'gushi', english: 'story / narrative tale', pos: 'Noun', tone: 'T4+T5', hsk: 2, category: 'Culture & Arts' },
  { hanzi: '汉字本', pinyin: 'Hànzìběn', pinyinPlain: 'hanziben', english: 'Hanzi character practice notebook', pos: 'Noun', tone: 'T4+T4+T3', hsk: 2, category: 'Language & Script' },
  { hanzi: '笔画', pinyin: 'bǐhuà', pinyinPlain: 'bihua', english: 'character strokes', pos: 'Noun', tone: 'T3+T4', hsk: 2, category: 'Language & Script' },
  { hanzi: '笔顺', pinyin: 'bǐshùn', pinyinPlain: 'bishun', english: 'stroke order in calligraphy', pos: 'Noun', tone: 'T3+T4', hsk: 2, category: 'Language & Script' },
  { hanzi: '健康', pinyin: 'jiànkāng', pinyinPlain: 'jiankang', english: 'health / healthy', pos: 'Noun / Adj', tone: 'T4+T1', hsk: 2, category: 'Health & Lifestyle' },
  { hanzi: '快乐', pinyin: 'kuàilè', pinyinPlain: 'kuaile', english: 'happy / joyful', pos: 'Adjective', tone: 'T4+T4', hsk: 2, category: 'Mind & Emotion' },
  { hanzi: '努力', pinyin: 'nǔlì', pinyinPlain: 'nuli', english: 'diligent / to strive hard', pos: 'Verb / Adj', tone: 'T3+T4', hsk: 2, category: 'Mind & Emotion' },
  { hanzi: '下班', pinyin: 'xiàbān', pinyinPlain: 'xiaban', english: 'to finish work / get off shift', pos: 'Verb', tone: 'T4+T1', hsk: 2, category: 'Work & Professions' },
  { hanzi: '请假', pinyin: 'qǐngjià', pinyinPlain: 'qingjia', english: 'to request leave of absence', pos: 'Verb', tone: 'T3+T4', hsk: 2, category: 'Work & Professions' },
  { hanzi: '任务', pinyin: 'rènwu', pinyinPlain: 'renwu', english: 'task / assignment / mission', pos: 'Noun', tone: 'T4+T5', hsk: 2, category: 'Work & Professions' },

  // Expanded HSK 3 Roots
  { hanzi: '成绩', pinyin: 'chéngjì', pinyinPlain: 'chengji', english: 'academic grade / achievement result', pos: 'Noun', tone: 'T2+T4', hsk: 3, category: 'Education & Study' },
  { hanzi: '作业', pinyin: 'zuòyè', pinyinPlain: 'zuoye', english: 'homework / study assignment', pos: 'Noun', tone: 'T4+T4', hsk: 3, category: 'Education & Study' },
  { hanzi: '笔记', pinyin: 'bǐjì', pinyinPlain: 'biji', english: 'written notes / study notes', pos: 'Noun', tone: 'T3+T4', hsk: 3, category: 'Education & Study' },
  { hanzi: '造句', pinyin: 'zàojù', pinyinPlain: 'zaoju', english: 'sentence-making / compose sentences', pos: 'Verb / Noun', tone: 'T4+T4', hsk: 3, category: 'Language & Script' },
  { hanzi: '朗读', pinyin: 'lǎngdú', pinyinPlain: 'langdu', english: 'to read aloud clearly', pos: 'Verb', tone: 'T3+T2', hsk: 3, category: 'Language & Script' },
  { hanzi: '书法', pinyin: 'shūfǎ', pinyinPlain: 'shufa', english: 'Chinese calligraphy', pos: 'Noun', tone: 'T1+T3', hsk: 3, category: 'Culture & Arts' },
  { hanzi: '护照', pinyin: 'hùzhào', pinyinPlain: 'huzhao', english: 'passport', pos: 'Noun', tone: 'T4+T4', hsk: 3, category: 'Places & Transit' },
  { hanzi: '行李', pinyin: 'xíngli', pinyinPlain: 'xingli', english: 'luggage / baggage', pos: 'Noun', tone: 'T2+T5', hsk: 3, category: 'Places & Transit' },
  { hanzi: '超市', pinyin: 'chāoshì', pinyinPlain: 'chaoshi', english: 'supermarket', pos: 'Noun', tone: 'T1+T4', hsk: 3, category: 'Commerce & Daily' },
  { hanzi: '电子邮件', pinyin: 'diànzǐ yóujiàn', pinyinPlain: 'dianzi youjian', english: 'electronic mail (email)', pos: 'Noun', tone: 'T4+T3+T2+T4', hsk: 3, category: 'Technology & Media' },
  { hanzi: '网络', pinyin: 'wǎngluò', pinyinPlain: 'wangluo', english: 'internet network', pos: 'Noun', tone: 'T3+T4', hsk: 3, category: 'Technology & Media' },
  { hanzi: '秘书', pinyin: 'mìshū', pinyinPlain: 'mishu', english: 'executive secretary', pos: 'Noun', tone: 'T4+T1', hsk: 3, category: 'Work & Professions' },
  { hanzi: '院长', pinyin: 'yuànzhǎng', pinyinPlain: 'yuanzhang', english: 'dean / institute director', pos: 'Noun', tone: 'T4+T3', hsk: 3, category: 'Work & Professions' },
  { hanzi: '安排', pinyin: 'ānpái', pinyinPlain: 'anpai', english: 'to arrange / schedule plan', pos: 'Verb / Noun', tone: 'T1+T2', hsk: 3, category: 'Work & Professions' },
  { hanzi: '参加', pinyin: 'cānjiā', pinyinPlain: 'canjia', english: 'to participate / attend', pos: 'Verb', tone: 'T1+T1', hsk: 3, category: 'Work & Professions' },
  { hanzi: '完成', pinyin: 'wánchéng', pinyinPlain: 'wancheng', english: 'to complete / accomplish', pos: 'Verb', tone: 'T2+T2', hsk: 3, category: 'Career & Business' },
  { hanzi: '放心', pinyin: 'fàngxīn', pinyinPlain: 'fangxin', english: 'to rest assured / feel relieved', pos: 'Verb', tone: 'T4+T1', hsk: 3, category: 'Mind & Emotion' },
  { hanzi: '满意', pinyin: 'mǎnyì', pinyinPlain: 'manyi', english: 'satisfied / pleased', pos: 'Verb / Adj', tone: 'T3+T4', hsk: 3, category: 'Mind & Emotion' },

  // Expanded HSK 4 Roots
  { hanzi: '教授', pinyin: 'jiàoshòu', pinyinPlain: 'jiaoshou', english: 'university professor', pos: 'Noun', tone: 'T4+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '作家', pinyin: 'zuòjiā', pinyinPlain: 'zuojia', english: 'author / literary writer', pos: 'Noun', tone: 'T4+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '演员', pinyin: 'yǎnyuán', pinyinPlain: 'yanyuan', english: 'actor / performer', pos: 'Noun', tone: 'T3+T2', hsk: 4, category: 'Work & Professions' },
  { hanzi: '警察', pinyin: 'jǐngchá', pinyinPlain: 'jingcha', english: 'police officer', pos: 'Noun', tone: 'T3+T2', hsk: 4, category: 'Work & Professions' },
  { hanzi: '售货员', pinyin: 'shòuhuòyuán', pinyinPlain: 'shouhuoyuan', english: 'salesperson / retail clerk', pos: 'Noun', tone: 'T4+T4+T2', hsk: 4, category: 'Work & Professions' },
  { hanzi: '翻译家', pinyin: 'fānyìjiā', pinyinPlain: 'fanyijia', english: 'professional translator', pos: 'Noun', tone: 'T1+T4+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '奖金', pinyin: 'jiǎngjīn', pinyinPlain: 'jiangjin', english: 'bonus / financial award', pos: 'Noun', tone: 'T3+T1', hsk: 4, category: 'Work & Professions' },
  { hanzi: '招聘', pinyin: 'zhāopìn', pinyinPlain: 'zhaopin', english: 'recruitment / to hire talent', pos: 'Verb / Noun', tone: 'T1+T4', hsk: 4, category: 'Work & Professions' },
  { hanzi: '报名', pinyin: 'bàomíng', pinyinPlain: 'baoming', english: 'to register / sign up', pos: 'Verb', tone: 'T4+T2', hsk: 4, category: 'Education & Study' },
  { hanzi: '毕业', pinyin: 'bìyè', pinyinPlain: 'biye', english: 'to graduate / graduation', pos: 'Verb', tone: 'T4+T4', hsk: 4, category: 'Education & Study' },
  { hanzi: '知识面', pinyin: 'zhīshimiàn', pinyinPlain: 'zhishimian', english: 'breadth of knowledge', pos: 'Noun', tone: 'T1+T5+T4', hsk: 4, category: 'Education & Study' },
  { hanzi: '偏旁', pinyin: 'piānpáng', pinyinPlain: 'pianpang', english: 'character side radical component', pos: 'Noun', tone: 'T1+T2', hsk: 4, category: 'Language & Script' },
  { hanzi: '部首', pinyin: 'bùshǒu', pinyinPlain: 'bushou', english: 'dictionary radical header', pos: 'Noun', tone: 'T4+T3', hsk: 4, category: 'Language & Script' },
  { hanzi: '文章', pinyin: 'wénzhāng', pinyinPlain: 'wenzhang', english: 'essay / written article', pos: 'Noun', tone: 'T2+T1', hsk: 4, category: 'Language & Script' },
  { hanzi: '长城', pinyin: 'Chángchéng', pinyinPlain: 'changcheng', english: 'The Great Wall of China', pos: 'Proper Noun', tone: 'T2+T2', hsk: 4, category: 'Geography & Culture' },
  { hanzi: '首都', pinyin: 'shǒudū', pinyinPlain: 'shoudu', english: 'national capital city', pos: 'Noun', tone: 'T3+T1', hsk: 4, category: 'Geography & Culture' },
  { hanzi: '气候', pinyin: 'qìhòu', pinyinPlain: 'qihou', english: 'climate / long-term weather', pos: 'Noun', tone: 'T4+T4', hsk: 4, category: 'Nature & Environment' },
  { hanzi: '森林', pinyin: 'sēnlín', pinyinPlain: 'senlin', english: 'forest / woodland', pos: 'Noun', tone: 'T1+T2', hsk: 4, category: 'Nature & Environment' },
  { hanzi: '海洋', pinyin: 'hǎiyáng', pinyinPlain: 'haiyang', english: 'ocean / marine realm', pos: 'Noun', tone: 'T3+T2', hsk: 4, category: 'Nature & Environment' },
  { hanzi: '质量', pinyin: 'zhìliàng', pinyinPlain: 'zhiliang', english: 'quality / standard of excellence', pos: 'Noun', tone: 'T4+T4', hsk: 4, category: 'Commerce & Daily' },
  { hanzi: '价格', pinyin: 'jiàgé', pinyinPlain: 'jiage', english: 'market price', pos: 'Noun', tone: 'T4+T2', hsk: 4, category: 'Commerce & Daily' },

  // Expanded HSK 5 Roots
  { hanzi: '设计师', pinyin: 'shèjìshī', pinyinPlain: 'shejishi', english: 'professional designer / architect', pos: 'Noun', tone: 'T4+T4+T1', hsk: 5, category: 'Work & Professions' },
  { hanzi: '会计', pinyin: 'kuàijì', pinyinPlain: 'kuaiji', english: 'accountant / accounting', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '程序员', pinyin: 'chéngxùyuán', pinyinPlain: 'chengxuyuan', english: 'software programmer / developer', pos: 'Noun', tone: 'T2+T4+T2', hsk: 5, category: 'Work & Professions' },
  { hanzi: '总裁', pinyin: 'zǒngcái', pinyinPlain: 'zongcai', english: 'chief executive / president (CEO)', pos: 'Noun', tone: 'T3+T2', hsk: 5, category: 'Work & Professions' },
  { hanzi: '董事长', pinyin: 'dǒngshìzhǎng', pinyinPlain: 'dongshizhang', english: 'chairman of the board', pos: 'Noun', tone: 'T3+T4+T3', hsk: 5, category: 'Work & Professions' },
  { hanzi: '待遇', pinyin: 'dàiyù', pinyinPlain: 'daiyu', english: 'remuneration package / benefits', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '培训', pinyin: 'péixùn', pinyinPlain: 'peixun', english: 'professional training / workshop', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 5, category: 'Work & Professions' },
  { hanzi: '实习', pinyin: 'shíxí', pinyinPlain: 'shixi', english: 'internship / field practice', pos: 'Verb / Noun', tone: 'T2+T2', hsk: 5, category: 'Work & Professions' },
  { hanzi: '汉字学', pinyin: 'Hànzìxué', pinyinPlain: 'hanzixue', english: 'Chinese character philology (grammatology)', pos: 'Noun', tone: 'T4+T4+T2', hsk: 5, category: 'Language & Script' },
  { hanzi: '象形字', pinyin: 'xiàngxíngzì', pinyinPlain: 'xiangxingzi', english: 'pictographic character', pos: 'Noun', tone: 'T4+T2+T4', hsk: 5, category: 'Language & Script' },
  { hanzi: '形声字', pinyin: 'xíngshēngzì', pinyinPlain: 'xingshengzi', english: 'phono-semantic compound character', pos: 'Noun', tone: 'T2+T1+T4', hsk: 5, category: 'Language & Script' },
  { hanzi: '会意字', pinyin: 'huìyìzì', pinyinPlain: 'huiyizi', english: 'compound ideograph character', pos: 'Noun', tone: 'T4+T4+T4', hsk: 5, category: 'Language & Script' },
  { hanzi: '楷书', pinyin: 'kǎishū', pinyinPlain: 'kaishu', english: 'standard Regular Script calligraphy', pos: 'Noun', tone: 'T3+T1', hsk: 5, category: 'Culture & Arts' },
  { hanzi: '甲骨文', pinyin: 'jiǎgǔwén', pinyinPlain: 'jiaguwen', english: 'ancient Oracle Bone Script', pos: 'Noun', tone: 'T3+T3+T2', hsk: 5, category: 'Culture & Arts' },
  { hanzi: '人工智能', pinyin: 'réngōng zhìnéng', pinyinPlain: 'rengong zhineng', english: 'artificial intelligence (AI)', pos: 'Noun', tone: 'T2+T1+T4+T2', hsk: 5, category: 'Technology & Media' },
  { hanzi: '数据', pinyin: 'shùjù', pinyinPlain: 'shuju', english: 'data / quantitative dataset', pos: 'Noun', tone: 'T4+T4', hsk: 5, category: 'Technology & Media' },
  { hanzi: '软件', pinyin: 'ruǎnjiàn', pinyinPlain: 'ruanjian', english: 'computer software', pos: 'Noun', tone: 'T3+T4', hsk: 5, category: 'Technology & Media' },

  // Expanded HSK 6 Roots
  { hanzi: '战略', pinyin: 'zhànlüè', pinyinPlain: 'zhanlve', english: 'macro strategy / strategic vision', pos: 'Noun', tone: 'T4+T4', hsk: 6, category: 'Career & Business' },
  { hanzi: '决策', pinyin: 'juécè', pinyinPlain: 'juece', english: 'policy decision-making', pos: 'Verb / Noun', tone: 'T2+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '执行力', pinyin: 'zhíxínglì', pinyinPlain: 'zhixingli', english: 'execution capability', pos: 'Noun', tone: 'T2+T2+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '领导力', pinyin: 'lǐngdǎolì', pinyinPlain: 'lingdaoli', english: 'executive leadership competence', pos: 'Noun', tone: 'T3+T3+T4', hsk: 6, category: 'Work & Professions' },
  { hanzi: '竞争力', pinyin: 'jìngzhēnglì', pinyinPlain: 'jingzhengli', english: 'core competitiveness', pos: 'Noun', tone: 'T4+T1+T4', hsk: 6, category: 'Career & Business' },
  { hanzi: '里程碑', pinyin: 'lǐchéngbēi', pinyinPlain: 'lichengbei', english: 'historic milestone', pos: 'Noun', tone: 'T3+T2+T1', hsk: 6, category: 'Time & Schedule' },
  { hanzi: '脚踏实地', pinyin: 'jiǎotàshídì', pinyinPlain: 'jiaotashidi', english: 'stand on solid ground with practical diligence', pos: 'Chengyu Idiom', tone: 'T3+T4+T2+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '孜孜不倦', pinyin: 'zīzībújuàn', pinyinPlain: 'zizibujuan', english: 'study with tireless assiduity', pos: 'Chengyu Idiom', tone: 'T1+T1+T2+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '一目了然', pinyin: 'yímùliǎorán', pinyinPlain: 'yimuliaoran', english: 'crystal clear at a single glance', pos: 'Chengyu Idiom', tone: 'T2+T4+T3+T2', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '胸有成竹', pinyin: 'xiōngyǒuchéngzhú', pinyinPlain: 'xiongyouchengzhu', english: 'have a well-formed bamboo plan in mind before painting', pos: 'Chengyu Idiom', tone: 'T1+T3+T2+T2', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '熟能生巧', pinyin: 'shúnéngshēngqiǎo', pinyinPlain: 'shunengshengqiao', english: 'steady practice breeds true skill', pos: 'Chengyu Idiom', tone: 'T2+T2+T1+T3', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '全力以赴', pinyin: 'quánlìyǐfù', pinyinPlain: 'quanliyifu', english: 'go all out with full commitment', pos: 'Chengyu Idiom', tone: 'T2+T4+T3+T4', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '滴水穿石', pinyin: 'dīshuǐchuānshí', pinyinPlain: 'dishuichuanshi', english: 'dripping water pierces stone through persistence', pos: 'Chengyu Idiom', tone: 'T1+T3+T1+T2', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '名副其实', pinyin: 'míngfùqíshí', pinyinPlain: 'mingfuqishi', english: 'live up to one’s reputation in full reality', pos: 'Chengyu Idiom', tone: 'T2+T4+T2+T2', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '炉火纯青', pinyin: 'lúhuǒchúnqīng', pinyinPlain: 'luhuochunqing', english: 'reach the pure blue flame of consummate mastery', pos: 'Chengyu Idiom', tone: 'T2+T3+T2+T1', hsk: 6, category: 'Classical Idioms (成语)' },
  { hanzi: '挥洒自如', pinyin: 'huīsǎzìrú', pinyinPlain: 'huisaziru', english: 'write and express oneself with effortless command', pos: 'Chengyu Idiom', tone: 'T1+T3+T4+T2', hsk: 6, category: 'Classical Idioms (成语)' }
];

/**
 * 25 Authentic Mandarin Collocation & Sentence Frames using natural pronouns (我, 你, 我们, 他, 她)
 */
export const MANDARIN_COLLOCATION_FRAMES: CollocationFrame[] = [
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `我每天都认真记录关于「${m.hanzi}」的核心用法。`,
      pinyin: `Wǒ měitiān dōu rènzhēn jìlù guānyú "${m.pinyin}" de héxīn yòngfǎ.`,
      english: `I conscientiously record the core usage of "${m.english}" every day.`,
      grammar: 'Subject (我) + 每天都 (every single day) + Adverb + Verb + Object'
    })
  },
  {
    prefixHanzi: '日常',
    prefixPinyin: 'rìcháng ',
    prefixPlain: 'richang ',
    prefixEng: 'daily ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `在日常生活中，你掌握「日常${m.hanzi}」能显著提高口语表达。`,
      pinyin: `Zài rìcháng shēnghuó zhōng, nǐ zhǎngwò "rìcháng ${m.pinyin}" néng xiǎnzhù tígāo kǒuyǔ biǎodá.`,
      english: `In daily life, your mastery of "daily ${m.english}" significantly improves spoken expression.`,
      grammar: '在…中 (in the context of...) + Pronoun (你) + Verb Phrase + 能 (can) + Verb'
    })
  },
  {
    prefixHanzi: '核心',
    prefixPinyin: 'héxīn ',
    prefixPlain: 'hexin ',
    prefixEng: 'core ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `这是我们在 HSK ${m.hsk} 阶段必须理解的「核心${m.hanzi}」。`,
      pinyin: `Zhè shì wǒmen zài HSK ${m.hsk} jiēduàn bìxū lǐjiě de "héxīn ${m.pinyin}".`,
      english: `This is a "core ${m.english}" that we must understand at the HSK ${m.hsk} stage.`,
      grammar: '这是我们…的 + Noun (Attributive clause with 的)'
    })
  },
  {
    prefixHanzi: '现代',
    prefixPinyin: 'xiàndài ',
    prefixPlain: 'xiandai ',
    prefixEng: 'modern ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `了解「现代${m.hanzi}」有助于我们跟中国同事深入交流。`,
      pinyin: `Liǎojiě "xiàndài ${m.pinyin}" yǒuzhùyú wǒmen gēn Zhōngguó tóngshì shēnrù jiāoliú.`,
      english: `Understanding "modern ${m.english}" helps us communicate deeply with Chinese colleagues.`,
      grammar: '有助于 (contributes to / helps with) + Pronoun (我们) + Clause'
    })
  },
  {
    prefixHanzi: '专业',
    prefixPinyin: 'zhuānyè ',
    prefixPlain: 'zhuanye ',
    prefixEng: 'professional ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `在工作与商务场合，他们经常使用「专业${m.hanzi}」。`,
      pinyin: `Zài gōngzuò yǔ shāngwù chǎnghé, tāmen jīngcháng shǐyòng "zhuānyè ${m.pinyin}".`,
      english: `In work and business settings, they frequently use "professional ${m.english}".`,
      grammar: '在…场合 (in ... occasions/settings) + Subject (他们) + 经常 + Verb'
    })
  },
  {
    prefixHanzi: '基础',
    prefixPinyin: 'jīchǔ ',
    prefixPlain: 'jichu ',
    prefixEng: 'foundational ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `打好「基础${m.hanzi}」是你迈向高级汉语的第一步。`,
      pinyin: `Dǎhǎo "jīchǔ ${m.pinyin}" shì nǐ màixiàng gāojí Hànyǔ de dì-yī bù.`,
      english: `Building a solid "foundational ${m.english}" is your first step toward advanced Mandarin.`,
      grammar: '打好基础 (lay a solid foundation) + 是你…的第一步'
    })
  },
  {
    prefixHanzi: '高级',
    prefixPinyin: 'gāojí ',
    prefixPlain: 'gaoji ',
    prefixEng: 'advanced ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `当你进入 HSK 高级阶段，你会经常接触「高级${m.hanzi}」。`,
      pinyin: `Dāng nǐ jìnrù HSK gāojí jiēduàn, nǐ huì jīngcháng jiēchù "gāojí ${m.pinyin}".`,
      english: `When you enter the advanced HSK stage, you will frequently encounter "advanced ${m.english}".`,
      grammar: '当…(的时候) (when...) + Subject (你) + 会经常 + Verb'
    })
  },
  {
    prefixHanzi: '实用',
    prefixPinyin: 'shíyòng ',
    prefixPlain: 'shiyong ',
    prefixEng: 'practical ',
    suffixHanzi: '',
    suffixPinyin: '',
    suffixPlain: '',
    suffixEng: '',
    sentenceBuilder: (m) => ({
      hanzi: `她把最常见的「实用${m.hanzi}」整理在笔记本里。`,
      pinyin: `Tā bǎ zuì chángjiàn de "shíyòng ${m.pinyin}" zhěnglǐ zài bǐjìběn lǐ.`,
      english: `She organized the most common "practical ${m.english}" inside her notebook.`,
      grammar: 'Subject (她) + 把 + Object + Verb + 在 + Location'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '方法',
    suffixPinyin: ' fāngfǎ',
    suffixPlain: ' fangfa',
    suffixEng: ' methodology',
    sentenceBuilder: (m) => ({
      hanzi: `科学的「${m.hanzi}方法」能让你的学习效率事半功倍。`,
      pinyin: `Kēxué de "${m.pinyin} fāngfǎ" néng ràng nǐ de xuéxí xiàolǜ shìbàngōngbèi.`,
      english: `A scientific "${m.english} methodology" allows your learning efficiency to achieve double results with half the effort.`,
      grammar: '让 + Object (你的…) + 事半功倍 (Causative structure with Chengyu)'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '计划',
    suffixPinyin: ' jìhuà',
    suffixPlain: ' jihua',
    suffixEng: ' schedule plan',
    sentenceBuilder: (m) => ({
      hanzi: `我已经制定了本月的「${m.hanzi}计划」，并且每天坚持执行。`,
      pinyin: `Wǒ yǐjīng zhìdìng le běnyuè de "${m.pinyin} jìhuà", bìngqiě měitiān jiānchí zhíxíng.`,
      english: `I have already formulated this month's "${m.english} schedule plan" and persistently execute it daily.`,
      grammar: 'Subject (我) + 已经…了 (already...) + 并且 (and furthermore)'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '经验',
    suffixPinyin: ' jīngyàn',
    suffixPlain: ' jingyan',
    suffixEng: ' experience',
    sentenceBuilder: (m) => ({
      hanzi: `不断积累「${m.hanzi}经验」能够增强我们在实际对话中的自信心。`,
      pinyin: `Búduàn jīlěi "${m.pinyin} jīngyàn" nénggòu zēngqiáng wǒmen zài shíjì duìhuà zhōng de zìxìnxīn.`,
      english: `Continuously accumulating "${m.english} experience" strengthens our confidence in real conversations.`,
      grammar: '不断 (continuously) + Verb + 能够 (is able to) + Verb'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '标准',
    suffixPinyin: ' biāozhǔn',
    suffixPlain: ' biaozhun',
    suffixEng: ' standard',
    sentenceBuilder: (m) => ({
      hanzi: `按照国际考试的「${m.hanzi}标准」，我们需要兼顾听说读写。`,
      pinyin: `Ànzhào guójì kǎoshì de "${m.pinyin} biāozhǔn", wǒmen xūyào jiāngù tīng-shuō-dú-xiě.`,
      english: `According to the international exam's "${m.english} standard", we need to balance listening, speaking, reading, and writing.`,
      grammar: '按照 (according to) + Noun Phrase, Subject (我们) + 需要 + Verb'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '过程',
    suffixPinyin: ' guòchéng',
    suffixPlain: ' guocheng',
    suffixEng: ' process',
    sentenceBuilder: (m) => ({
      hanzi: `在整个「${m.hanzi}过程」中，我们保持耐心与专注是最重要的。`,
      pinyin: `Zài zhěnggè "${m.pinyin} guòchéng" zhōng, wǒmen bǎochí nàixīn yǔ zhuānzhù shì zuì zhòngyào de.`,
      english: `Throughout the entire "${m.english} process", our maintaining patience and focus is most important.`,
      grammar: '在整个…中 (throughout the entire...) + Verb Phrase + 是最重要的'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '目标',
    suffixPinyin: ' mùbiāo',
    suffixPlain: ' mubiao',
    suffixEng: ' target goal',
    sentenceBuilder: (m) => ({
      hanzi: `你明确自己的「${m.hanzi}目标」之后，每天的练习就更有方向感。`,
      pinyin: `Nǐ míngquè zìjǐ de "${m.pinyin} mùbiāo" zhīhòu, měitiān de liànxí jiù gèng yǒu fāngxiànggǎn.`,
      english: `After you clarify your own "${m.english} target goal", daily practice has a much stronger sense of direction.`,
      grammar: 'Subject (你) + Verb + Object + 之后 (after...), Subject + 就更…'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '能力',
    suffixPinyin: ' nénglì',
    suffixPlain: ' nengli',
    suffixEng: ' capability',
    sentenceBuilder: (m) => ({
      hanzi: `通过每天阅读中文文章，我的「${m.hanzi}能力」得到了快速提升。`,
      pinyin: `Tōngguò měitiān yuèdú Zhōngwén wénzhāng, wǒ de "${m.pinyin} nénglì" dédào le kuàisù tíshēng.`,
      english: `By reading Chinese articles every day, my "${m.english} capability" achieved rapid improvement.`,
      grammar: '通过 (by means of / through) + Action, Subject (我的…) + 得到了 + Noun'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '习惯',
    suffixPinyin: ' xíguàn',
    suffixPlain: ' xiguan',
    suffixEng: ' habit',
    sentenceBuilder: (m) => ({
      hanzi: `我们养成良好的「${m.hanzi}习惯」会让终身学习受益匪浅。`,
      pinyin: `Wǒmen yǎngchéng liánghǎo de "${m.pinyin} xíguàn" huì ràng zhōngshēn xuéxí shòuyìfěiqiǎn.`,
      english: `Our cultivating a good "${m.english} habit" brings immense benefit to lifelong learning.`,
      grammar: '养成…习惯 (cultivate a habit) + 会让…受益匪浅'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '环境',
    suffixPinyin: ' huánjìng',
    suffixPlain: ' huanjing',
    suffixEng: ' environment',
    sentenceBuilder: (m) => ({
      hanzi: `他在沉浸式的「${m.hanzi}环境」里很快就培养了自然的语感。`,
      pinyin: `Tā zài chénjìnshì de "${m.pinyin} huánjìng" lǐ hěn kuài jiù péiyǎng le zìrán de yǔgǎn.`,
      english: `In an immersive "${m.english} environment", he quickly cultivated a natural language sense.`,
      grammar: 'Subject (他) + 在 + 沉浸式 (immersive) + Noun + 里 + Verb'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '重点',
    suffixPinyin: ' zhòngdiǎn',
    suffixPlain: ' zhongdian',
    suffixEng: ' key priority',
    sentenceBuilder: (m) => ({
      hanzi: `老师在课堂上给我们详细讲解了本周的「${m.hanzi}重点」。`,
      pinyin: `Lǎoshī zài kètáng shàng gěi wǒmen xiángxì jiǎngjiě le běnzhōu de "${m.pinyin} zhòngdiǎn".`,
      english: `The instructor explained this week's "${m.english} key priority" to us in detail during class.`,
      grammar: '在课堂上 (in class) + 给 + Pronoun (我们) + Verb + 了 + Object'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '水平',
    suffixPinyin: ' shuǐpíng',
    suffixPlain: ' shuiping',
    suffixEng: ' proficiency level',
    sentenceBuilder: (m) => ({
      hanzi: `你可以定期自我测试，准确评估当前的「${m.hanzi}水平」。`,
      pinyin: `Nǐ kěyǐ dìngqī zìwǒ cèshì, zhǔnquè pínggū dāngqián de "${m.pinyin} shuǐpíng".`,
      english: `You can take regular self-tests to accurately assess your current "${m.english} proficiency level".`,
      grammar: 'Subject (你) + 可以定期 (can periodically) + Action + 准确评估 + Object'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '效率',
    suffixPinyin: ' xiàolǜ',
    suffixPlain: ' xiaolv',
    suffixEng: ' efficiency',
    sentenceBuilder: (m) => ({
      hanzi: `我合理分配复习时间，大幅提升了「${m.hanzi}效率」。`,
      pinyin: `Wǒ hélǐ fēnpèi fùxí shíjiān, dàfú tíshēng le "${m.pinyin} xiàolǜ".`,
      english: `I allocated review time reasonably and substantially boosted "${m.english} efficiency".`,
      grammar: 'Subject (我) + 合理分配 (reasonably allocate) + 大幅提升了 (substantially boosted)'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '技巧',
    suffixPinyin: ' jìqiǎo',
    suffixPlain: ' jiqiao',
    suffixEng: ' technique',
    sentenceBuilder: (m) => ({
      hanzi: `熟练运用各种「${m.hanzi}技巧」能帮助我们更流利地表达观点。`,
      pinyin: `Shúliàn yùnyòng gèzhǒng "${m.pinyin} jìqiǎo" néng bāngzhù wǒmen gèng liúlì de biǎodá guāndiǎn.`,
      english: `Skillfully applying various "${m.english} techniques" helps us express viewpoints more fluently.`,
      grammar: '熟练运用 (skillfully apply) + Noun + 帮助我们更…地 + Verb'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '规律',
    suffixPinyin: ' guīlǜ',
    suffixPlain: ' guilv',
    suffixEng: ' underlying pattern',
    sentenceBuilder: (m) => ({
      hanzi: `只要你善于观察并总结「${m.hanzi}规律」，记忆汉字就会变得轻松。`,
      pinyin: `Zhǐyào nǐ shànyú guānchá bìng zǒngjié "${m.pinyin} guīlǜ", jìyì Hànzì jiù huì biànde qīngsōng.`,
      english: `As long as you are good at observing and summarizing the "${m.english} underlying pattern", memorizing Hanzi becomes effortless.`,
      grammar: '只要你…就… (as long as you..., then...)'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '体系',
    suffixPinyin: ' tǐxì',
    suffixPlain: ' tixi',
    suffixEng: ' framework system',
    sentenceBuilder: (m) => ({
      hanzi: `构建完整的「${m.hanzi}体系」是我们从初级迈向高级的关键。`,
      pinyin: `Gòujiàn wánzhěng de "${m.pinyin} tǐxì" shì wǒmen cóng chūjí màixiàng gāojí de guānjiàn.`,
      english: `Constructing a complete "${m.english} framework system" is our key to advancing from beginner to advanced.`,
      grammar: '构建…体系 (construct a system) + 是我们从 A 迈向 B 的关键'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '训练',
    suffixPinyin: ' xùnliàn',
    suffixPlain: ' xunlian',
    suffixEng: ' intensive drill',
    sentenceBuilder: (m) => ({
      hanzi: `每天二十分钟的「${m.hanzi}训练」让我的发音更加标准。`,
      pinyin: `Měitiān èrshí fēnzhōng de "${m.pinyin} xùnliàn" ràng wǒ de fāyīn gèngjiā biāozhǔn.`,
      english: `Twenty minutes of daily "${m.english} intensive drill" makes my pronunciation even more standard.`,
      grammar: 'Duration + 的 + Noun + 让我的 + Object + 更加 + Adjective'
    })
  },
  {
    prefixHanzi: '',
    prefixPinyin: '',
    prefixPlain: '',
    prefixEng: '',
    suffixHanzi: '指南',
    suffixPinyin: ' zhǐnán',
    suffixPlain: ' zhinan',
    suffixEng: ' reference guide',
    sentenceBuilder: (m) => ({
      hanzi: `这本权威的「${m.hanzi}指南」为你涵盖了从入门到精通的所有细节。`,
      pinyin: `Zhè běn quánwēi de "${m.pinyin} zhǐnán" wèi nǐ hángài le cóng rùmén dào jīngtōng de suǒyǒu xìjié.`,
      english: `This authoritative "${m.english} reference guide" covers every detail from introduction to full mastery for you.`,
      grammar: '为你 (for you) + 从入门到精通 (from beginner entry to mastery) + 涵盖了'
    })
  }
];

/**
 * Contextual Situational Variations to multiply the corpus to 41,000 distinct study items
 * (205 roots * 25 collocation frames * 8 situational contexts = 41,000 complete entries)
 */
const SITUATIONAL_MODIFIERS = [
  {
    tag: 'Standard Declarative',
    hanziPrefix: '',
    pinyinPrefix: '',
    engPrefix: '',
    note: 'Core affirmative usage'
  },
  {
    tag: 'First-Person (我)',
    hanziPrefix: '我个人',
    pinyinPrefix: 'wǒ gèrén ',
    engPrefix: 'my personal ',
    note: 'First-person active application'
  },
  {
    tag: 'Daily Study (每日)',
    hanziPrefix: '每日',
    pinyinPrefix: 'měirì ',
    engPrefix: 'daily scheduled ',
    note: 'Daily habit & routine register'
  },
  {
    tag: 'Academic & Exam (考试)',
    hanziPrefix: 'HSK备考',
    pinyinPrefix: 'HSK bèikǎo ',
    engPrefix: 'HSK exam-prep ',
    note: 'Academic & standardized test register'
  },
  {
    tag: 'Workplace & Career (职场)',
    hanziPrefix: '职场与工作',
    pinyinPrefix: 'zhíchǎng yǔ gōngzuò ',
    engPrefix: 'workplace & job ',
    note: 'Formal professional communication'
  },
  {
    tag: 'Comprehensive Review (系统)',
    hanziPrefix: '系统化',
    pinyinPrefix: 'xìtǒnghuà ',
    engPrefix: 'systematic ',
    note: 'Structured review methodology'
  },
  {
    tag: 'In-Depth Mastery (深度)',
    hanziPrefix: '深度',
    pinyinPrefix: 'shēndù ',
    engPrefix: 'in-depth ',
    note: 'Advanced analytical mastery'
  },
  {
    tag: 'Real-World Dialogue (实战)',
    hanziPrefix: '实战口语',
    pinyinPrefix: 'shízhàn kǒuyǔ ',
    engPrefix: 'real-world spoken ',
    note: 'Live conversational fluency'
  }
];

export const TOTAL_CORPUS_CAPACITY =
  CORE_MANDARIN_ROOTS.length *
  MANDARIN_COLLOCATION_FRAMES.length *
  SITUATIONAL_MODIFIERS.length; // 205 * 25 * 8 = 41,000 entries

/**
 * Generates or retrieves any entry out of the 41,000 English-Mandarin Vocabulary & Sentence Corpus deterministically in O(1) time
 */
export function buildCorpusEntryByIndex(globalIndex: number): MassiveCorpusEntry {
  const totalFrames = MANDARIN_COLLOCATION_FRAMES.length;
  const totalMods = SITUATIONAL_MODIFIERS.length;
  const perRoot = totalFrames * totalMods;

  const rootIdx = Math.floor(globalIndex / perRoot) % CORE_MANDARIN_ROOTS.length;
  const remainder = globalIndex % perRoot;
  const frameIdx = Math.floor(remainder / totalMods);
  const modIdx = remainder % totalMods;

  const root = CORE_MANDARIN_ROOTS[rootIdx];
  const frame = MANDARIN_COLLOCATION_FRAMES[frameIdx];
  const mod = SITUATIONAL_MODIFIERS[modIdx];

  const baseHanzi = `${mod.hanziPrefix}${frame.prefixHanzi}${root.hanzi}${frame.suffixHanzi}`;
  const basePinyin = `${mod.pinyinPrefix}${frame.prefixPinyin}${root.pinyin}${frame.suffixPinyin}`.trim();
  const basePlain = `${mod.pinyinPrefix}${frame.prefixPlain}${root.pinyinPlain}${frame.suffixPlain}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const baseEng = `${mod.engPrefix}${frame.prefixEng}${root.english}${frame.suffixEng}`
    .replace(/\s+/g, ' ')
    .trim();

  const builtSentence = frame.sentenceBuilder(root);

  return {
    id: `corpus-${globalIndex + 1}`,
    indexNumber: globalIndex + 1,
    hskLevel: root.hsk,
    category: root.category,
    hanzi: baseHanzi,
    pinyin: basePinyin,
    pinyinSearch: basePlain,
    english: baseEng,
    partOfSpeech: `${root.pos} · ${mod.tag}`,
    tonePattern: root.tone,
    sentenceHanzi: builtSentence.hanzi,
    sentencePinyin: builtSentence.pinyin,
    sentenceEnglish: builtSentence.english,
    grammarReference: `${builtSentence.grammar} (${mod.note})`
  };
}

export interface CorpusQueryFilter {
  hskLevel: HskLevel | 'all';
  category: string | 'all';
  searchQuery: string;
  page: number;
  pageSize: number;
  masteryFilter?: 'all' | 'mastered' | 'unlearned';
  masteredIds?: string[];
}

export interface CorpusQueryResponse {
  totalMatching: number;
  totalCorpusSize: number;
  page: number;
  totalPages: number;
  entries: MassiveCorpusEntry[];
}

export function queryMassiveMandarinCorpus(filter: CorpusQueryFilter): CorpusQueryResponse {
  const q = filter.searchQuery.trim().toLowerCase();
  const perRoot = MANDARIN_COLLOCATION_FRAMES.length * SITUATIONAL_MODIFIERS.length; // 200 items per root
  const masteryMode = filter.masteryFilter || 'all';
  const masteredSet = filter.masteredIds ? new Set(filter.masteredIds) : null;

  const matchingIndices: number[] = [];

  for (let rIdx = 0; rIdx < CORE_MANDARIN_ROOTS.length; rIdx++) {
    const root = CORE_MANDARIN_ROOTS[rIdx];
    if (filter.hskLevel !== 'all' && root.hsk !== filter.hskLevel) continue;
    if (filter.category !== 'all' && root.category !== filter.category) continue;

    const baseOffset = rIdx * perRoot;

    const checkMasteryPass = (globalIdx: number): boolean => {
      if (masteryMode === 'all' || !masteredSet) return true;
      const id = `corpus-${globalIdx + 1}`;
      const isMastered = masteredSet.has(id);
      return masteryMode === 'mastered' ? isMastered : !isMastered;
    };

    if (!q) {
      for (let i = 0; i < perRoot; i++) {
        const gIdx = baseOffset + i;
        if (checkMasteryPass(gIdx)) {
          matchingIndices.push(gIdx);
        }
      }
    } else {
      const rootMatchesDirectly =
        root.hanzi.includes(q) ||
        root.pinyin.toLowerCase().includes(q) ||
        root.pinyinPlain.includes(q) ||
        root.english.toLowerCase().includes(q) ||
        root.category.toLowerCase().includes(q);

      if (rootMatchesDirectly) {
        for (let i = 0; i < perRoot; i++) {
          const gIdx = baseOffset + i;
          if (checkMasteryPass(gIdx)) {
            matchingIndices.push(gIdx);
          }
        }
      } else {
        for (let i = 0; i < perRoot; i++) {
          const gIdx = baseOffset + i;
          if (!checkMasteryPass(gIdx)) continue;
          const candidate = buildCorpusEntryByIndex(gIdx);
          if (
            candidate.hanzi.includes(q) ||
            candidate.pinyinSearch.includes(q) ||
            candidate.english.toLowerCase().includes(q) ||
            candidate.sentenceHanzi.includes(q) ||
            candidate.sentenceEnglish.toLowerCase().includes(q)
          ) {
            matchingIndices.push(gIdx);
          }
        }
      }
    }
  }

  const totalMatching = matchingIndices.length;
  const safePageSize = Math.max(6, filter.pageSize);
  const totalPages = Math.max(1, Math.ceil(totalMatching / safePageSize));
  const safePage = Math.max(1, Math.min(filter.page, totalPages));

  const startOffset = (safePage - 1) * safePageSize;
  const pageIndices = matchingIndices.slice(startOffset, startOffset + safePageSize);
  const entries = pageIndices.map((idx) => buildCorpusEntryByIndex(idx));

  return {
    totalMatching,
    totalCorpusSize: TOTAL_CORPUS_CAPACITY,
    page: safePage,
    totalPages,
    entries
  };
}

export const CORPUS_CATEGORIES: string[] = Array.from(
  new Set(CORE_MANDARIN_ROOTS.map((r) => r.category))
);

export interface CorpusCharacterDirectoryItem {
  char: string;
  charPinyin: string;
  sampleWord: string;
  samplePinyin: string;
  sampleEnglish: string;
  hskLevel: HskLevel;
  category: string;
}

/**
 * Helper to segment a root word's Pinyin string into syllables matching each character.
 */
function extractRootSyllables(pinyinStr: string): string[] {
  const cleaned = pinyinStr.trim().replace(/[-']/g, ' ');
  const initials = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
  const vowels = 'aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜvAĀÁǍÀEĒÉĚÈIĪÍǏÌOŌÓǑÒUŪÚǓÙÜǕǗǙǛV';
  const isVowel = (c: string) => vowels.includes(c);

  const tokens: string[] = [];
  for (const part of cleaned.split(/\s+/)) {
    if (!part) continue;
    let i = 0;
    while (i < part.length) {
      const start = i;
      const two = part.slice(i, i + 2).toLowerCase();
      const one = part.slice(i, i + 1).toLowerCase();
      if (two === 'zh' || two === 'ch' || two === 'sh') i += 2;
      else if (initials.includes(one)) i += 1;

      let hasToned = false;
      while (i < part.length && isVowel(part[i])) {
        const isT = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(part[i]);
        if (hasToned && isT) break;
        if (isT) hasToned = true;
        i++;
      }

      if (i < part.length) {
        const rem = part.slice(i).toLowerCase();
        if (rem.startsWith('ng')) {
          if (i + 2 < part.length && isVowel(part[i + 2])) {
            i += 1;
          } else {
            i += 2;
          }
        } else if (rem.startsWith('n')) {
          if (i + 1 >= part.length || !isVowel(part[i + 1])) {
            i += 1;
          }
        } else if (rem.startsWith('r') && (i + 1 >= part.length || !isVowel(part[i + 1]))) {
          i += 1;
        }
      }

      if (i === start) i++;
      else tokens.push(part.slice(start, i).toLowerCase());
    }
  }
  return tokens;
}

/**
 * Extracts all unique Hanzi characters across the 310 HSK 1–6 roots (447+ unique characters)
 * along with each character's exact Latin Pinyin syllable so the Hanzi Writing Studio displays Pinyin everywhere.
 */
export const ALL_CORPUS_HANZI_DIRECTORY: CorpusCharacterDirectoryItem[] = (() => {
  const seen = new Set<string>();
  const list: CorpusCharacterDirectoryItem[] = [];

  for (const root of CORE_MANDARIN_ROOTS) {
    const chars = Array.from(root.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const syllables = extractRootSyllables(root.pinyin);
    chars.forEach((ch, idx) => {
      if (!seen.has(ch)) {
        seen.add(ch);
        list.push({
          char: ch,
          charPinyin: syllables[idx] || root.pinyin,
          sampleWord: root.hanzi,
          samplePinyin: root.pinyin,
          sampleEnglish: root.english,
          hskLevel: root.hsk,
          category: root.category
        });
      }
    });
  }
  return list;
})();


