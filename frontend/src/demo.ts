import type {
  ChatResponse, Flashcard, Formula, MathSolution, QuizQuestion,
  RoutineResponse, Subject, Topic,
} from './types';

export const DEMO_SUBJECTS: Subject[] = [
  { id: 'math', name_en: 'Mathematics', name_bn: 'গণিত', icon: '∑', color: '#6366f1', topic_count: 24, question_count: 320, description: 'বীজগণিত, জ্যামিতি, ত্রিকোণমিতি ও ক্যালকুলাস — ধাপে ধাপে সমাধান।' },
  { id: 'physics', name_en: 'Physics', name_bn: 'পদার্থবিজ্ঞান', icon: '⚛', color: '#06b6d4', topic_count: 18, question_count: 260, description: 'গতি, বল, শক্তি, তাপ, আলো ও বিদ্যুৎ — সহজ বাংলায় ধারণা।' },
  { id: 'chemistry', name_en: 'Chemistry', name_bn: 'রসায়ন', icon: '🧪', color: '#10b981', topic_count: 16, question_count: 230, description: 'মৌল, যৌগ, বিক্রিয়া, এসিড-ক্ষার ও জৈব রসায়ন।' },
  { id: 'biology', name_en: 'Biology', name_bn: 'জীববিজ্ঞান', icon: '🌿', color: '#84cc16', topic_count: 15, question_count: 210, description: 'কোষ, উদ্ভিদ, প্রাণী, মানবদেহ ও পরিবেশ।' },
  { id: 'bangla', name_en: 'Bangla', name_bn: 'বাংলা', icon: 'অ', color: '#f59e0b', topic_count: 20, question_count: 280, description: 'ব্যাকরণ, সাহিত্য, কবিতা, গদ্য ও রচনা লেখার কৌশল।' },
  { id: 'english', name_en: 'English', name_bn: 'ইংরেজি', icon: 'A', color: '#ec4899', topic_count: 18, question_count: 300, description: 'Grammar, vocabulary, paragraph ও comprehension অনুশীলন।' },
  { id: 'ict', name_en: 'ICT', name_bn: 'তথ্য ও যোগাযোগ প্রযুক্তি', icon: '💻', color: '#8b5cf6', topic_count: 12, question_count: 180, description: 'সংখ্যা পদ্ধতি, লজিক গেট, প্রোগ্রামিং ও ডেটাবেজ।' },
];

const t = (
  id: string, title_en: string, title_bn: string, chapter: string,
  summary_bn: string, simple: string, detailed: string,
  key_formulas: string[], examples: string[], common_mistakes: string[],
): Topic => ({
  id, title_en, title_bn, chapter, summary_bn,
  explanation_simple_bn: simple, explanation_detailed_bn: detailed,
  key_formulas, examples, common_mistakes,
});

export const DEMO_TOPICS: Record<string, Topic[]> = {
  math: [
    t('math-quadratic', 'Quadratic Equations', 'দ্বিঘাত সমীকরণ', 'অধ্যায় ৩: বীজগণিত',
      'ax² + bx + c = 0 আকারের সমীকরণের মূল নির্ণয়।',
      'দ্বিঘাত সমীকরণ মানে x-এর সর্বোচ্চ ঘাত ২। মূল বের করার সবচেয়ে নির্ভরযোগ্য উপায় শ্রীধর আচার্যের সূত্র।',
      'নিশ্চায়ক D = b² − 4ac। D > 0 হলে দুটি ভিন্ন বাস্তব মূল, D = 0 হলে সমান মূল, D < 0 হলে জটিল মূল। মূলদ্বয়ের যোগফল = −b/a, গুণফল = c/a।',
      ['x = (−b ± √(b²−4ac)) / 2a', 'D = b² − 4ac', 'মূলের যোগফল = −b/a, গুণফল = c/a'],
      ['x² − 5x + 6 = 0 → (x−2)(x−3)=0 → x = 2, 3', '2x² + 3x − 2 = 0 → x = 1/2, −2'],
      ['চিহ্নে ভুল: −b এর জায়গায় b বসানো', 'a দিয়ে ভাগ করতে ভুলে যাওয়া']),
    t('math-trig', 'Trigonometry', 'ত্রিকোণমিতি', 'অধ্যায় ৮: ত্রিকোণমিতি',
      'সমকোণী ত্রিভুজের কোণ ও বাহুর অনুপাত।',
      'sin = লম্ব/অতিভুজ, cos = ভূমি/অতিভুজ, tan = লম্ব/ভূমি — মনে রাখো “লভূঅ”।',
      'sin²θ + cos²θ = 1 এই অভেদ থেকে বাকি সব বের করা যায়। বিশেষ কোণ 0°, 30°, 45°, 60°, 90°-এর মান মুখস্থ রাখতে হবে।',
      ['sin²θ + cos²θ = 1', 'tanθ = sinθ/cosθ', '1 + tan²θ = sec²θ'],
      ['sin 30° = 1/2, cos 60° = 1/2', 'tan 45° = 1'],
      ['ডিগ্রি ও রেডিয়ান গুলিয়ে ফেলা', 'sin²θ মানে (sinθ)² — sin(θ²) নয়']),
  ],
  physics: [
    t('phy-motion', 'Motion & Newton Laws', 'গতি ও নিউটনের সূত্র', 'অধ্যায় ২: গতি',
      'বেগ, ত্বরণ ও বলের সম্পর্ক।',
      'বস্তু কত দ্রুত যাচ্ছে তা বেগ, আর বেগ কত দ্রুত বদলাচ্ছে তা ত্বরণ। বল = ভর × ত্বরণ।',
      'গতির সমীকরণ: v = u + at, s = ut + ½at², v² = u² + 2as। নিউটনের তৃতীয় সূত্র: প্রত্যেক ক্রিয়ার সমান ও বিপরীত প্রতিক্রিয়া আছে।',
      ['F = ma', 'v = u + at', 's = ut + ½at²', 'v² = u² + 2as'],
      ['u=0, a=2 m/s², t=5s → v = 10 m/s', 'm=5kg, a=3 → F = 15 N'],
      ['একক রূপান্তর না করা (km/h → m/s)', 'মন্দন হলে a ঋণাত্মক ধরতে ভুল']),
    t('phy-electricity', 'Current Electricity', 'চল তড়িৎ', 'অধ্যায় ১১: চল তড়িৎ',
      'ওহমের সূত্র, রোধ ও ক্ষমতা।',
      'ভোল্টেজ বাড়ালে কারেন্ট বাড়ে, রোধ বাড়ালে কমে — এটাই ওহমের সূত্র V = IR।',
      'শ্রেণি সংযোগে রোধ যোগ হয়, সমান্তরালে 1/R = Σ1/Rᵢ। ক্ষমতা P = VI = I²R = V²/R।',
      ['V = IR', 'P = VI', 'শ্রেণি: R = R₁+R₂', 'সমান্তরাল: 1/R = 1/R₁+1/R₂'],
      ['V=12V, R=4Ω → I = 3A', 'P = 12×3 = 36W'],
      ['শ্রেণি ও সমান্তরালের সূত্র উল্টে ফেলা']),
  ],
  chemistry: [
    t('chem-mole', 'Mole Concept', 'মোলের ধারণা', 'অধ্যায় ৬: মোলের ধারণা',
      'মোল, মোলার ভর ও অ্যাভোগাড্রো সংখ্যা।',
      '১ মোল মানে 6.022×10²³টি কণা — ডজনের মতোই একটা গণনার একক, শুধু অনেক বড়।',
      'মোল সংখ্যা n = ভর/মোলার ভর = আয়তন(L, STP)/22.4। STP-তে ১ মোল গ্যাসের আয়তন 22.4 L।',
      ['n = m/M', 'N = n × 6.022×10²³', 'STP-তে V = n × 22.4 L'],
      ['18g পানি = 1 mol = 6.022×10²³ অণু', '44g CO₂ = 1 mol'],
      ['মোলার ভর হিসাবের সময় পরমাণুর সংখ্যা গুনতে ভুল']),
    t('chem-acid', 'Acid, Base & pH', 'এসিড, ক্ষার ও pH', 'অধ্যায় ১০: এসিড-ক্ষার',
      'pH স্কেল দিয়ে এসিড/ক্ষারের শক্তি মাপা।',
      'pH 7-এর কম = এসিডিক, 7 = নিরপেক্ষ, 7-এর বেশি = ক্ষারীয়।',
      'pH = −log[H⁺]। pH ১ একক কমলে H⁺ ঘনমাত্রা ১০ গুণ বাড়ে।',
      ['pH = −log[H⁺]', 'pH + pOH = 14'],
      ['[H⁺]=10⁻³ → pH = 3 (এসিডিক)', 'লেবুর রস pH ≈ 2'],
      ['pH কম মানে দুর্বল এসিড — উল্টোটা সত্য']),
  ],
  biology: [
    t('bio-cell', 'Cell & Its Structure', 'কোষ ও এর গঠন', 'অধ্যায় ১: কোষ',
      'কোষের অঙ্গাণু ও তাদের কাজ।',
      'কোষ হলো জীবের গঠন ও কাজের একক। মাইটোকন্ড্রিয়া শক্তি বানায়, নিউক্লিয়াস নিয়ন্ত্রণ করে।',
      'উদ্ভিদ কোষে কোষপ্রাচীর ও ক্লোরোপ্লাস্ট থাকে, প্রাণী কোষে থাকে না। রাইবোসোম প্রোটিন সংশ্লেষণ করে।',
      ['মাইটোকন্ড্রিয়া = শক্তিঘর (ATP)', 'ক্লোরোপ্লাস্ট = সালোকসংশ্লেষণ'],
      ['পেঁয়াজের কোষে কোষপ্রাচীর দেখা যায়'],
      ['উদ্ভিদ ও প্রাণী কোষের পার্থক্য গুলিয়ে ফেলা']),
    t('bio-photo', 'Photosynthesis', 'সালোকসংশ্লেষণ', 'অধ্যায় ৪: উদ্ভিদ শারীরস্থান',
      'আলো ব্যবহার করে খাদ্য তৈরি।',
      'সবুজ উদ্ভিদ সূর্যের আলো, পানি ও CO₂ দিয়ে গ্লুকোজ বানায় আর O₂ ছাড়ে।',
      '6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O। আলোক পর্যায় থাইলাকয়েডে, অন্ধকার পর্যায় স্ট্রোমায় হয়।',
      ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'],
      ['হারে (rate) প্রভাব ফেলে: আলোর তীব্রতা, CO₂, তাপমাত্রা'],
      ['অন্ধকার পর্যায় মানেই রাতে হয় — ভুল ধারণা']),
  ],
  bangla: [
    t('ban-sandhi', 'Sandhi', 'সন্ধি', 'ব্যাকরণ: ধ্বনিতত্ত্ব',
      'পাশাপাশি দুই ধ্বনির মিলন।',
      'দুটি শব্দ জোড়া লাগার সময় ধ্বনি বদলে গেলে সেটাই সন্ধি। যেমন: বিদ্যা + আলয় = বিদ্যালয়।',
      'স্বরসন্ধি, ব্যঞ্জনসন্ধি ও বিসর্গসন্ধি — তিন প্রকার। অ/আ + অ/আ = আ (মহা + আত্মা = মহাত্মা)।',
      ['অ + অ = আ', 'ই + ই = ঈ', 'উ + উ = ঊ'],
      ['দেব + আলয় = দেবালয়', 'সূর্য + উদয় = সূর্যোদয়'],
      ['সমাসের সঙ্গে সন্ধি গুলিয়ে ফেলা']),
    t('ban-samas', 'Samas', 'সমাস', 'ব্যাকরণ: শব্দতত্ত্ব',
      'অর্থসম্বন্ধযুক্ত একাধিক পদের এক পদে পরিণত হওয়া।',
      'ছোট করে বলার জন্য দুটি শব্দ এক হয়ে গেলে সমাস। যেমন: সিংহ চিহ্নিত আসন = সিংহাসন।',
      'সমাসে পূর্বপদ ও পরপদ মিলে সমস্তপদ হয়, আর ভেঙে দেখানো বাক্যটি ব্যাসবাক্য। দ্বন্দ্ব, কর্মধারয়, তৎপুরুষ, বহুব্রীহি, দ্বিগু ও অব্যয়ীভাব — ছয় প্রকার।',
      ['দ্বন্দ্ব: মা-বাবা', 'বহুব্রীহি: দশানন (রাবণ)'],
      ['মা ও বাবা = মা-বাবা (দ্বন্দ্ব)', 'দশ আনন যার = দশানন (বহুব্রীহি)'],
      ['ব্যাসবাক্য না ভেঙে সমাসের নাম বলা']),
  ],
  english: [
    t('eng-tense', 'Tenses', 'Tenses', 'Grammar: Verb',
      'Present, past and future forms of verbs.',
      'Tense tells WHEN an action happens. “He goes” (habit), “He is going” (now), “He went” (past).',
      '12 tenses = 3 times × 4 aspects (simple, continuous, perfect, perfect continuous). Signal words: yesterday → past, since/for → perfect.',
      ['Subject + V1/V5 (present simple)', 'Subject + have/has + V3 (present perfect)'],
      ['She has finished her homework.', 'They were playing at 5 pm.'],
      ['“He go” instead of “He goes”', 'Using past form after did: “did went” ✗']),
    t('eng-voice', 'Narration & Voice', 'Narration ও Voice', 'Grammar: Sentence',
      'Direct/indirect speech and active/passive voice.',
      'Voice বদলালে object সামনে আসে: “Rahim wrote a letter” → “A letter was written by Rahim.”',
      'Narration-এ reporting verb past হলে tense এক ধাপ পিছিয়ে যায়, pronoun ও time word বদলায়।',
      ['Active: S + V + O', 'Passive: O + be + V3 + by + S'],
      ['He said, “I am busy.” → He said that he was busy.'],
      ['Passive-এ be verb-এর সঠিক form না বসানো']),
  ],
  ict: [
    t('ict-number', 'Number Systems', 'সংখ্যা পদ্ধতি', 'অধ্যায় ৩: সংখ্যা পদ্ধতি',
      'Binary, octal, decimal ও hexadecimal রূপান্তর।',
      'কম্পিউটার শুধু 0 আর 1 বোঝে — এটাই বাইনারি। দশমিক 10 = বাইনারি 1010।',
      '2’s complement দিয়ে ঋণাত্মক সংখ্যা প্রকাশ করা হয়। Hex-এ A=10 … F=15।',
      ['(1010)₂ = 8+2 = (10)₁₀', '(FF)₁₆ = 255'],
      ['(13)₁₀ = (1101)₂', '(25)₁₀ = (31)₈'],
      ['ভগ্নাংশ রূপান্তরে গুণ/ভাগ উল্টে ফেলা']),
    t('ict-logic', 'Logic Gates', 'লজিক গেট', 'অধ্যায় ৩: ডিজিটাল ডিভাইস',
      'AND, OR, NOT, NAND, NOR, XOR গেট।',
      'AND গেটে সব input 1 হলেই output 1; OR গেটে যেকোনো একটা 1 হলেই 1।',
      'NAND ও NOR হলো universal gate — এগুলো দিয়েই সব গেট বানানো যায়। De Morgan: (A+B)′ = A′·B′।',
      ['AND: Y = A·B', 'OR: Y = A+B', 'XOR: Y = A⊕B'],
      ['A=1,B=0 → AND=0, OR=1, XOR=1'],
      ['NAND আর AND-এর truth table গুলিয়ে ফেলা']),
  ],
};

const q = (id: string, question: string, options: string[], answer_index: number, explanation: string, difficulty = 'medium', topic_id: string | null = null): QuizQuestion =>
  ({ id, question, options, answer_index, explanation, difficulty, topic_id });

export const DEMO_QUIZ: Record<string, QuizQuestion[]> = {
  math: [
    q('mq1', 'x² − 5x + 6 = 0 সমীকরণের মূলদ্বয় কোনটি?', ['2 ও 3', '−2 ও −3', '1 ও 6', '−1 ও −6'], 0, '(x−2)(x−3)=0, তাই x=2 অথবা x=3।', 'easy', 'math-quadratic'),
    q('mq2', 'sin²θ + cos²θ = ?', ['0', '1', '2', 'tanθ'], 1, 'এটি ত্রিকোণমিতির মৌলিক অভেদ, মান সবসময় 1।', 'easy', 'math-trig'),
    q('mq3', 'log₂ 32 = কত?', ['4', '5', '6', '16'], 1, '2⁵ = 32, তাই log₂32 = 5।'),
    q('mq4', 'একটি বৃত্তের ব্যাসার্ধ 7 cm হলে ক্ষেত্রফল কত? (π=22/7)', ['44 cm²', '154 cm²', '49 cm²', '308 cm²'], 1, 'πr² = (22/7)×49 = 154 cm²।'),
    q('mq5', 'd/dx (x³) = ?', ['x²', '3x²', '3x', 'x³/3'], 1, 'ঘাতের নিয়ম: d/dx xⁿ = n·xⁿ⁻¹, তাই 3x²।', 'hard'),
    q('mq6', '2, 5, 8, 11, … ধারার 10ম পদ কত?', ['27', '29', '31', '32'], 1, 'a₁₀ = 2 + 9×3 = 29।'),
  ],
  physics: [
    q('pq1', 'বলের একক কোনটি?', ['জুল', 'নিউটন', 'ওয়াট', 'প্যাসকেল'], 1, 'SI পদ্ধতিতে বলের একক নিউটন (N)।', 'easy', 'phy-motion'),
    q('pq2', 'u=0, a=2 m/s² হলে 5 সেকেন্ডে বেগ কত?', ['2.5 m/s', '5 m/s', '10 m/s', '25 m/s'], 2, 'v = u + at = 0 + 2×5 = 10 m/s।', 'easy', 'phy-motion'),
    q('pq3', 'V=12V, R=4Ω হলে তড়িৎপ্রবাহ কত?', ['0.33 A', '3 A', '16 A', '48 A'], 1, 'I = V/R = 12/4 = 3 A।', 'easy', 'phy-electricity'),
    q('pq4', 'আলোর বেগ শূন্যস্থানে কত?', ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '340 m/s'], 1, 'c = 3×10⁸ m/s।'),
    q('pq5', 'ক্ষমতার সূত্র কোনটি?', ['P = F×s', 'P = W/t', 'P = m×a', 'P = V/R'], 1, 'ক্ষমতা = কাজ/সময়, P = W/t।'),
    q('pq6', 'অভিকর্ষজ ত্বরণ g-এর মান প্রায়—', ['9.8 m/s²', '6.67 m/s²', '10.8 m/s²', '1.6 m/s²'], 0, 'পৃথিবীপৃষ্ঠে g ≈ 9.8 m/s²।', 'easy'),
  ],
  chemistry: [
    q('cq1', 'পানির রাসায়নিক সংকেত কোনটি?', ['H₂O₂', 'H₂O', 'HO', 'H₃O'], 1, 'দুটি হাইড্রোজেন ও একটি অক্সিজেন: H₂O।', 'easy'),
    q('cq2', '18g পানিতে কত মোল আছে?', ['0.5 mol', '1 mol', '2 mol', '18 mol'], 1, 'পানির মোলার ভর 18 g/mol, তাই 18g = 1 mol।', 'easy', 'chem-mole'),
    q('cq3', 'pH = 3 হলে দ্রবণটি—', ['ক্ষারীয়', 'নিরপেক্ষ', 'এসিডিক', 'লবণাক্ত'], 2, 'pH < 7 মানে এসিডিক।', 'easy', 'chem-acid'),
    q('cq4', 'কার্বনের পারমাণবিক সংখ্যা কত?', ['4', '6', '12', '14'], 1, 'কার্বনের প্রোটন সংখ্যা 6।'),
    q('cq5', 'NaCl-এ কোন ধরনের বন্ধন আছে?', ['সমযোজী', 'আয়নিক', 'ধাতব', 'হাইড্রোজেন'], 1, 'Na⁺ ও Cl⁻-এর মধ্যে আয়নিক বন্ধন।'),
    q('cq6', 'STP-তে 1 মোল গ্যাসের আয়তন—', ['11.2 L', '22.4 L', '24 L', '44.8 L'], 1, 'STP-তে মোলার আয়তন 22.4 L।', 'medium', 'chem-mole'),
  ],
  biology: [
    q('bq1', 'কোষের শক্তিঘর কোনটি?', ['নিউক্লিয়াস', 'রাইবোসোম', 'মাইটোকন্ড্রিয়া', 'গলজি বস্তু'], 2, 'মাইটোকন্ড্রিয়ায় ATP তৈরি হয়।', 'easy', 'bio-cell'),
    q('bq2', 'সালোকসংশ্লেষণে কোন গ্যাস নির্গত হয়?', ['CO₂', 'O₂', 'N₂', 'H₂'], 1, 'পানির ফটোলাইসিস থেকে O₂ বের হয়।', 'easy', 'bio-photo'),
    q('bq3', 'DNA-তে কোন ক্ষারক থাকে না?', ['অ্যাডেনিন', 'থায়ামিন', 'ইউরাসিল', 'গুয়ানিন'], 2, 'ইউরাসিল RNA-তে থাকে, DNA-তে থায়ামিন।'),
    q('bq4', 'মানুষের ক্রোমোজোম সংখ্যা কত?', ['23', '44', '46', '48'], 2, '23 জোড়া = 46টি।', 'easy'),
    q('bq5', 'ইনসুলিন কোন গ্রন্থি থেকে নিঃসৃত হয়?', ['থাইরয়েড', 'অগ্ন্যাশয়', 'পিটুইটারি', 'অ্যাড্রেনাল'], 1, 'অগ্ন্যাশয়ের বিটা কোষ থেকে ইনসুলিন বের হয়।'),
    q('bq6', 'উদ্ভিদ কোষে থাকে কিন্তু প্রাণী কোষে থাকে না—', ['নিউক্লিয়াস', 'কোষপ্রাচীর', 'সাইটোপ্লাজম', 'রাইবোসোম'], 1, 'কোষপ্রাচীর ও ক্লোরোপ্লাস্ট শুধু উদ্ভিদে।', 'easy', 'bio-cell'),
  ],
  bangla: [
    q('bnq1', '“বিদ্যালয়” শব্দে কোন সন্ধি হয়েছে?', ['স্বরসন্ধি', 'ব্যঞ্জনসন্ধি', 'বিসর্গসন্ধি', 'নিপাতনে সিদ্ধ'], 0, 'বিদ্যা + আলয় = বিদ্যালয় (আ + আ = আ)।', 'easy', 'ban-sandhi'),
    q('bnq2', '“মা-বাবা” কোন সমাস?', ['কর্মধারয়', 'দ্বন্দ্ব', 'তৎপুরুষ', 'বহুব্রীহি'], 1, 'উভয় পদের অর্থই প্রধান — দ্বন্দ্ব সমাস।', 'easy', 'ban-samas'),
    q('bnq3', 'বাংলা বর্ণমালায় মোট বর্ণ কয়টি?', ['39', '49', '50', '52'], 2, 'স্বরবর্ণ 11 + ব্যঞ্জনবর্ণ 39 = 50।', 'easy'),
    q('bnq4', '“সোনার তরী” কবিতার কবি কে?', ['কাজী নজরুল ইসলাম', 'রবীন্দ্রনাথ ঠাকুর', 'জীবনানন্দ দাশ', 'সুকান্ত ভট্টাচার্য'], 1, 'সোনার তরী রবীন্দ্রনাথের বিখ্যাত কবিতা।'),
    q('bnq5', '“অপরিচিতা” গল্পের লেখক কে?', ['শরৎচন্দ্র চট্টোপাধ্যায়', 'রবীন্দ্রনাথ ঠাকুর', 'মানিক বন্দ্যোপাধ্যায়', 'বিভূতিভূষণ বন্দ্যোপাধ্যায়'], 1, 'অপরিচিতা রবীন্দ্রনাথ ঠাকুরের গল্প।'),
    q('bnq6', 'কোনটি তৎসম শব্দ?', ['হাত', 'চন্দ্র', 'কাজ', 'গাঁ'], 1, 'চন্দ্র সরাসরি সংস্কৃত থেকে এসেছে।'),
  ],
  english: [
    q('eq1', 'He ___ to school every day.', ['go', 'goes', 'going', 'gone'], 1, 'Third person singular + present simple → goes.', 'easy', 'eng-tense'),
    q('eq2', 'She has ___ her homework.', ['finish', 'finishes', 'finished', 'finishing'], 2, 'Present perfect: has + past participle (finished).', 'easy', 'eng-tense'),
    q('eq3', 'Passive voice of “Rahim wrote a letter” is—', ['A letter is written by Rahim.', 'A letter was written by Rahim.', 'A letter has written by Rahim.', 'A letter wrote by Rahim.'], 1, 'Past simple passive: was + V3.', 'medium', 'eng-voice'),
    q('eq4', 'Synonym of “rapid” is—', ['slow', 'fast', 'weak', 'late'], 1, 'Rapid মানে দ্রুত = fast।', 'easy'),
    q('eq5', 'I have been reading ___ 2019.', ['for', 'from', 'since', 'by'], 2, 'Point of time-এর আগে since বসে।'),
    q('eq6', 'Which is a correct sentence?', ['He did not went.', 'He did not go.', 'He does not went.', 'He not go.'], 1, 'did-এর পরে verb-এর base form বসে।'),
  ],
  ict: [
    q('iq1', 'দশমিক 10-এর বাইনারি মান কত?', ['1001', '1010', '1100', '1111'], 1, '10 = 8+2 = 1010₂।', 'easy', 'ict-number'),
    q('iq2', 'কোনটি universal gate?', ['AND', 'OR', 'NAND', 'XOR'], 2, 'NAND ও NOR universal gate।', 'easy', 'ict-logic'),
    q('iq3', '1 byte = কত bit?', ['4', '8', '16', '1024'], 1, '1 byte = 8 bit।', 'easy'),
    q('iq4', '(FF)₁₆-এর দশমিক মান—', ['15', '255', '256', '100'], 1, '15×16 + 15 = 255।', 'medium', 'ict-number'),
    q('iq5', 'HTML-এর পূর্ণরূপ কোনটি?', ['HyperText Markup Language', 'HighText Machine Language', 'Hyperlink Text Mode Language', 'Home Tool Markup Language'], 0, 'HTML = HyperText Markup Language।', 'easy'),
    q('iq6', 'A=1, B=0 হলে XOR গেটের output—', ['0', '1', 'A', 'B'], 1, 'Input ভিন্ন হলে XOR output 1।', 'easy', 'ict-logic'),
  ],
};

export const DEMO_FORMULAS: Formula[] = [
  { subject_id: 'math', name: 'দ্বিঘাত সূত্র', formula: 'x = (−b ± √(b²−4ac)) / 2a', note: 'ax²+bx+c=0 এর মূল' },
  { subject_id: 'math', name: 'ত্রিকোণমিতিক অভেদ', formula: 'sin²θ + cos²θ = 1', note: 'সব কোণের জন্য সত্য' },
  { subject_id: 'math', name: 'বৃত্তের ক্ষেত্রফল', formula: 'A = πr²', note: 'r = ব্যাসার্ধ' },
  { subject_id: 'math', name: 'সমান্তর ধারার যোগফল', formula: 'Sₙ = n/2 · (2a + (n−1)d)', note: 'a=প্রথম পদ, d=সাধারণ অন্তর' },
  { subject_id: 'physics', name: 'নিউটনের দ্বিতীয় সূত্র', formula: 'F = ma', note: 'বল = ভর × ত্বরণ' },
  { subject_id: 'physics', name: 'গতির সমীকরণ', formula: 'v² = u² + 2as', note: 'সমত্বরণে প্রযোজ্য' },
  { subject_id: 'physics', name: 'ওহমের সূত্র', formula: 'V = IR', note: 'V=ভোল্টেজ, I=কারেন্ট, R=রোধ' },
  { subject_id: 'physics', name: 'গতিশক্তি', formula: 'Eₖ = ½mv²', note: 'একক জুল (J)' },
  { subject_id: 'chemistry', name: 'মোল সংখ্যা', formula: 'n = m / M', note: 'm=ভর, M=মোলার ভর' },
  { subject_id: 'chemistry', name: 'pH', formula: 'pH = −log[H⁺]', note: 'pH<7 এসিডিক' },
  { subject_id: 'chemistry', name: 'আদর্শ গ্যাস সমীকরণ', formula: 'PV = nRT', note: 'R = 0.0821 L·atm/mol·K' },
  { subject_id: 'biology', name: 'সালোকসংশ্লেষণ', formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', note: 'আলো ও ক্লোরোফিলের উপস্থিতিতে' },
  { subject_id: 'biology', name: 'শ্বসন', formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + শক্তি', note: 'ATP উৎপন্ন হয়' },
  { subject_id: 'bangla', name: 'স্বরসন্ধি', formula: 'অ/আ + অ/আ = আ', note: 'মহা + আত্মা = মহাত্মা' },
  { subject_id: 'english', name: 'Present Perfect', formula: 'Subject + have/has + V3', note: 'She has finished.' },
  { subject_id: 'english', name: 'Passive Voice', formula: 'Object + be + V3 + by + Subject', note: 'A letter was written by him.' },
  { subject_id: 'ict', name: 'বাইনারি → দশমিক', formula: 'Σ (bit × 2^position)', note: '1010₂ = 8+2 = 10' },
  { subject_id: 'ict', name: 'De Morgan', formula: '(A+B)′ = A′·B′', note: 'লজিক সরলীকরণে ব্যবহৃত' },
];

const fc = (id: string, front: string, back: string, hint: string): Flashcard => ({ id, front, back, hint });

export const DEMO_FLASHCARDS: Record<string, Flashcard[]> = {
  math: [
    fc('fm1', 'দ্বিঘাত সমীকরণের মূলের সূত্র কী?', 'x = (−b ± √(b²−4ac)) / 2a', 'শ্রীধর আচার্যের সূত্র'),
    fc('fm2', 'sin 30° = ?', '1/2', 'বিশেষ কোণের মান'),
    fc('fm3', 'logₐ(mn) = ?', 'logₐm + logₐn', 'লগের গুণন নিয়ম'),
    fc('fm4', 'বৃত্তের পরিধি?', '2πr', 'π ≈ 3.1416'),
  ],
  physics: [
    fc('fp1', 'বলের সূত্র ও একক?', 'F = ma, একক নিউটন (N)', 'নিউটনের দ্বিতীয় সূত্র'),
    fc('fp2', 'ওহমের সূত্র?', 'V = IR', 'ভোল্টেজ = কারেন্ট × রোধ'),
    fc('fp3', 'আলোর বেগ কত?', '3×10⁸ m/s', 'শূন্যস্থানে'),
    fc('fp4', 'ক্ষমতার একক?', 'ওয়াট (W) = জুল/সেকেন্ড', 'P = W/t'),
  ],
  chemistry: [
    fc('fc1', 'অ্যাভোগাড্রো সংখ্যা কত?', '6.022×10²³', '১ মোলে কণার সংখ্যা'),
    fc('fc2', 'pH স্কেলে নিরপেক্ষ মান?', '7', 'এর কম এসিডিক, বেশি ক্ষারীয়'),
    fc('fc3', 'পানির মোলার ভর?', '18 g/mol', 'H=1, O=16'),
    fc('fc4', 'সবচেয়ে হালকা মৌল কোনটি?', 'হাইড্রোজেন (H)', 'পারমাণবিক সংখ্যা 1'),
  ],
  biology: [
    fc('fb1', 'কোষের শক্তিঘর কোনটি?', 'মাইটোকন্ড্রিয়া', 'ATP তৈরি হয় এখানে'),
    fc('fb2', 'সালোকসংশ্লেষণ কোথায় হয়?', 'ক্লোরোপ্লাস্টে', 'সবুজ রঞ্জক ক্লোরোফিল'),
    fc('fb3', 'মানুষের ক্রোমোজোম কয়টি?', '46টি (23 জোড়া)', 'শেষ জোড়া লিঙ্গ নির্ধারণ করে'),
    fc('fb4', 'ইনসুলিন কোথা থেকে আসে?', 'অগ্ন্যাশয়ের বিটা কোষ', 'রক্তে শর্করা নিয়ন্ত্রণ করে'),
  ],
  bangla: [
    fc('fbn1', 'সন্ধি কয় প্রকার?', '৩ প্রকার: স্বর, ব্যঞ্জন, বিসর্গ', 'বিদ্যা+আলয়=বিদ্যালয়'),
    fc('fbn2', 'সমাস কয় প্রকার?', '৬ প্রকার', 'দ্বন্দ্ব, কর্মধারয়, তৎপুরুষ…'),
    fc('fbn3', 'বাংলা স্বরবর্ণ কয়টি?', '১১টি', 'অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ'),
    fc('fbn4', '“অপরিচিতা” কার লেখা?', 'রবীন্দ্রনাথ ঠাকুর', 'অনুপম ও কল্যাণী'),
  ],
  english: [
    fc('fe1', 'Present perfect structure?', 'Subject + have/has + V3', 'She has finished.'),
    fc('fe2', '“Since” vs “For”?', 'Since + point of time, For + duration', 'since 2019, for 5 years'),
    fc('fe3', 'Synonym of “rapid”?', 'Fast / quick', 'Rapid মানে দ্রুত'),
    fc('fe4', 'Passive of “He wrote a letter”?', 'A letter was written by him.', 'be + V3'),
  ],
  ict: [
    fc('fi1', '1 byte = কত bit?', '8 bit', 'KB = 1024 byte'),
    fc('fi2', '(1010)₂ = দশমিকে?', '10', '8+2'),
    fc('fi3', 'Universal gate কোনগুলো?', 'NAND ও NOR', 'সব গেট বানানো যায়'),
    fc('fi4', 'HTML-এর পূর্ণরূপ?', 'HyperText Markup Language', 'ওয়েব পেজের ভাষা'),
  ],
};

export function demoChat(message: string, subjectId?: string): ChatResponse {
  const m = message.toLowerCase();
  const suggestions = ['দ্বিঘাত সমীকরণ বুঝিয়ে দাও', 'Newton er sutro ki?', 'pH ki jinish?', 'আমাকে একটা কুইজ দাও'];
  let reply: string;
  let topic_id: string | null = null;
  let sid: string | null = subjectId ?? null;

  if (m.includes('দ্বিঘাত') || m.includes('quadratic') || m.includes('x²') || m.includes('x^2')) {
    sid = 'math'; topic_id = 'math-quadratic';
    reply = 'দ্বিঘাত সমীকরণ হলো ax² + bx + c = 0 আকারের সমীকরণ।\n\nমূল বের করার সূত্র: x = (−b ± √(b²−4ac)) / 2a\n\nউদাহরণ: x² − 5x + 6 = 0\n→ (x−2)(x−3) = 0\n→ x = 2 অথবা x = 3\n\nMath Solver ট্যাবে গিয়ে নিজের অঙ্কটা বসিয়ে দেখো, ধাপে ধাপে সমাধান পাবে!';
  } else if (m.includes('newton') || m.includes('নিউটন') || m.includes('bol') || m.includes('বল')) {
    sid = 'physics'; topic_id = 'phy-motion';
    reply = 'নিউটনের তিনটি সূত্র:\n\n১ম: বাইরে থেকে বল না দিলে স্থির বস্তু স্থিরই থাকে, চলমান বস্তু সমবেগে চলতে থাকে (জড়তা)।\n২য়: F = ma — বল = ভর × ত্বরণ।\n৩য়: প্রত্যেক ক্রিয়ার সমান ও বিপরীত প্রতিক্রিয়া আছে।\n\nউদাহরণ: 5 kg ভরের বস্তুতে 15 N বল দিলে ত্বরণ a = F/m = 3 m/s²।';
  } else if (m.includes('ph') || m.includes('এসিড') || m.includes('acid')) {
    sid = 'chemistry'; topic_id = 'chem-acid';
    reply = 'pH দিয়ে বোঝা যায় দ্রবণ কতটা এসিডিক বা ক্ষারীয়।\n\n• pH < 7 → এসিডিক (লেবুর রস ≈ 2)\n• pH = 7 → নিরপেক্ষ (বিশুদ্ধ পানি)\n• pH > 7 → ক্ষারীয় (সাবান পানি ≈ 9-10)\n\nসূত্র: pH = −log[H⁺]। মনে রাখবে, pH যত কম, এসিড তত শক্তিশালী!';
  } else if (m.includes('quiz') || m.includes('কুইজ') || m.includes('mcq')) {
    reply = 'অবশ্যই! উপরের Quiz ট্যাবে যাও, বিষয় আর difficulty বেছে নাও, তারপর “কুইজ শুরু করো” চাপ দাও। টাইমারসহ অনুশীলন হবে আর শেষে ব্যাখ্যাসহ স্কোর দেখতে পাবে। শুভকামনা! 🎯';
  } else if (m.includes('সালোক') || m.includes('photosynthesis')) {
    sid = 'biology'; topic_id = 'bio-photo';
    reply = 'সালোকসংশ্লেষণে সবুজ উদ্ভিদ সূর্যের আলো ব্যবহার করে খাদ্য তৈরি করে:\n\n6CO₂ + 6H₂O →(আলো, ক্লোরোফিল) C₆H₁₂O₆ + 6O₂\n\nঅর্থাৎ কার্বন ডাই-অক্সাইড ও পানি থেকে গ্লুকোজ তৈরি হয় এবং অক্সিজেন নির্গত হয়। এটা ক্লোরোপ্লাস্টে ঘটে।';
  } else if (m.includes('সন্ধি') || m.includes('sandhi')) {
    sid = 'bangla'; topic_id = 'ban-sandhi';
    reply = 'সন্ধি হলো পাশাপাশি দুটি ধ্বনির মিলন। তিন প্রকার: স্বরসন্ধি, ব্যঞ্জনসন্ধি, বিসর্গসন্ধি।\n\nউদাহরণ:\n• বিদ্যা + আলয় = বিদ্যালয় (আ + আ = আ)\n• সূর্য + উদয় = সূর্যোদয় (অ + উ = ও)\n• দেব + আলয় = দেবালয়';
  } else if (m.includes('tense') || m.includes('grammar')) {
    sid = 'english'; topic_id = 'eng-tense';
    reply = 'Tense মানে ক্রিয়ার সময়। মূল ৩টি: Present, Past, Future — প্রতিটির ৪টি করে form (simple, continuous, perfect, perfect continuous), মোট ১২টি।\n\nSignal words মনে রাখো:\n• yesterday/last night → Past simple\n• since/for → Perfect\n• now/at this moment → Continuous\n\nউদাহরণ: She has finished her homework. (present perfect)';
  } else if (m.includes('binary') || m.includes('বাইনারি') || m.includes('সংখ্যা পদ্ধতি')) {
    sid = 'ict'; topic_id = 'ict-number';
    reply = 'বাইনারি হলো 0 আর 1 দিয়ে গঠিত সংখ্যা পদ্ধতি — কম্পিউটারের ভাষা।\n\nদশমিক → বাইনারি: 2 দিয়ে ভাগ করে ভাগশেষ উল্টো করে সাজাও।\n10 ÷ 2 = 5 ভাগশেষ 0\n5 ÷ 2 = 2 ভাগশেষ 1\n2 ÷ 2 = 1 ভাগশেষ 0\n1 ÷ 2 = 0 ভাগশেষ 1\n→ (10)₁₀ = (1010)₂';
  } else if (m.includes('routine') || m.includes('রুটিন') || m.includes('porar plan') || m.includes('পড়ার')) {
    reply = 'ভালো রুটিনের মূলমন্ত্র: প্রতিদিন অল্প অল্প করে, দুর্বল বিষয়ে বেশি সময়। Study Routine ট্যাবে তোমার পরীক্ষার তারিখ আর প্রতিদিনের ঘণ্টা বসালে আমি দিন অনুযায়ী প্ল্যান বানিয়ে দেব। 📅';
  } else if (m.includes('hello') || m.includes('hi') || m.includes('হ্যালো') || m.includes('আসসালামু') || m.includes('salam')) {
    reply = 'ওয়ালাইকুম আসসালাম! 👋 আমি তোমার Bangla AI Study Assistant। গণিত, পদার্থ, রসায়ন, জীববিজ্ঞান, বাংলা, ইংরেজি বা ICT — যেকোনো বিষয়ে প্রশ্ন করো, বাংলায় বা Banglish-এ, যেভাবে স্বস্তি লাগে।';
  } else {
    reply = `ভালো প্রশ্ন! “${message}” — এটা নিয়ে বিস্তারিত জানতে উপরে বিষয়টা সিলেক্ট করে Topics দেখো, অথবা আরেকটু নির্দিষ্ট করে জিজ্ঞেস করো (যেমন: “দ্বিঘাত সমীকরণ বুঝিয়ে দাও” বা “Newton er 2nd law ki?”)।\n\n(ডেমো মোডে আছি — ব্যাকএন্ড চালু হলে আরও বিস্তারিত AI উত্তর পাবে।)`;
  }
  return { reply, language: /[\u0980-\u09FF]/.test(message) ? 'bn' : 'banglish', subject_id: sid, topic_id, intent: 'explain', suggestions };
}

export function demoQuiz(subjectId: string, difficulty: string, count: number): QuizQuestion[] {
  const pool = DEMO_QUIZ[subjectId] ?? DEMO_QUIZ.math;
  const filtered = difficulty === 'all' ? pool : pool.filter((x) => x.difficulty === difficulty);
  const base = filtered.length >= 2 ? filtered : pool;
  const out: QuizQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const src = base[i % base.length];
    out.push({ ...src, id: `${src.id}-${i}`, difficulty });
  }
  return out;
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10000) / 10000);
}

export function demoMathSolve(problem: string): MathSolution {
  const raw = problem.trim();
  const p = raw.replace(/\s+/g, '').replace(/²/g, '^2').replace(/³/g, '^3');

  // Quadratic ax^2+bx+c=0
  const quad = p.match(/^([+-]?\d*\.?\d*)x\^2([+-]\d*\.?\d*)x([+-]\d+\.?\d*)=0$/i);
  if (quad) {
    const a = quad[1] === '' || quad[1] === '+' ? 1 : quad[1] === '-' ? -1 : parseFloat(quad[1]);
    const b = quad[2] === '+' ? 1 : quad[2] === '-' ? -1 : parseFloat(quad[2]);
    const c = parseFloat(quad[3]);
    const D = b * b - 4 * a * c;
    const steps = [
      `সমীকরণ: ${raw}`,
      `এখানে a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}`,
      `নিশ্চায়ক D = b² − 4ac = (${fmt(b)})² − 4(${fmt(a)})(${fmt(c)}) = ${fmt(D)}`,
    ];
    if (D < 0) {
      steps.push('D < 0, তাই মূলদ্বয় জটিল (বাস্তব মূল নেই)।');
      const re = -b / (2 * a); const im = Math.sqrt(-D) / (2 * a);
      return { type: 'quadratic', steps, answer: `x = ${fmt(re)} ± ${fmt(Math.abs(im))}i`, explanation_bn: 'নিশ্চায়ক ঋণাত্মক হলে বর্গমূলের ভিতরে ঋণাত্মক সংখ্যা আসে, তাই মূল জটিল সংখ্যা হয়।' };
    }
    const r1 = (-b + Math.sqrt(D)) / (2 * a);
    const r2 = (-b - Math.sqrt(D)) / (2 * a);
    steps.push(`শ্রীধর আচার্যের সূত্র: x = (−b ± √D) / 2a = (${fmt(-b)} ± ${fmt(Math.sqrt(D))}) / ${fmt(2 * a)}`);
    steps.push(`x₁ = (${fmt(-b)} + ${fmt(Math.sqrt(D))}) / ${fmt(2 * a)} = ${fmt(r1)}`);
    steps.push(`x₂ = (${fmt(-b)} − ${fmt(Math.sqrt(D))}) / ${fmt(2 * a)} = ${fmt(r2)}`);
    return { type: 'quadratic', steps, answer: `x = ${fmt(r1)} অথবা x = ${fmt(r2)}`, explanation_bn: 'দ্বিঘাত সমীকরণের দুটি মূল থাকে। যাচাই: মূলদ্বয়ের যোগফল = −b/a এবং গুণফল = c/a হতে হবে।' };
  }

  // Linear ax+b=c
  const lin = p.match(/^([+-]?\d*\.?\d*)x([+-]\d+\.?\d*)=([+-]?\d+\.?\d*)$/i);
  if (lin) {
    const a = lin[1] === '' || lin[1] === '+' ? 1 : lin[1] === '-' ? -1 : parseFloat(lin[1]);
    const b = parseFloat(lin[2]); const c = parseFloat(lin[3]);
    const x = (c - b) / a;
    return {
      type: 'linear',
      steps: [
        `সমীকরণ: ${raw}`,
        `${fmt(a)}x = ${fmt(c)} − (${fmt(b)}) = ${fmt(c - b)}`,
        `x = ${fmt(c - b)} / ${fmt(a)} = ${fmt(x)}`,
      ],
      answer: `x = ${fmt(x)}`,
      explanation_bn: 'একঘাত সমীকরণে ধ্রুবক পদকে ডানদিকে নিয়ে সহগ দিয়ে ভাগ করলেই x-এর মান পাওয়া যায়।',
    };
  }

  // Derivative of x^n
  const deriv = p.match(/d\/dx\(?([+-]?\d*\.?\d*)x\^(\d+)\)?/i) || p.match(/derivative.*x\^(\d+)/i);
  if (deriv) {
    const coef = deriv.length > 2 && deriv[1] !== '' && deriv[1] !== undefined ? parseFloat(deriv[1]) || 1 : 1;
    const n = parseInt(deriv[deriv.length - 1], 10);
    return {
      type: 'derivative',
      steps: [
        `ঘাতের নিয়ম: d/dx (xⁿ) = n·xⁿ⁻¹`,
        `এখানে n = ${n}, সহগ = ${fmt(coef)}`,
        `d/dx (${fmt(coef)}x^${n}) = ${fmt(coef)} × ${n} × x^${n - 1}`,
      ],
      answer: `${fmt(coef * n)}x^${n - 1}`,
      explanation_bn: 'অন্তরজ বের করতে ঘাতকে সামনে গুণ করে ঘাত এক কমিয়ে দিতে হয়।',
    };
  }

  // Percentage
  const pct = raw.match(/(\d+\.?\d*)\s*%\s*(?:of|এর)?\s*(\d+\.?\d*)/i);
  if (pct) {
    const pc = parseFloat(pct[1]); const of = parseFloat(pct[2]);
    return {
      type: 'percentage',
      steps: [`${fmt(pc)}% of ${fmt(of)} = (${fmt(pc)}/100) × ${fmt(of)}`, `= ${fmt((pc / 100) * of)}`],
      answer: fmt((pc / 100) * of),
      explanation_bn: 'শতকরা মানে প্রতি শতে। তাই শতকরা হারকে 100 দিয়ে ভাগ করে সংখ্যার সঙ্গে গুণ করতে হয়।',
    };
  }

  // Arithmetic (safe eval of digits and +-*/().^ only)
  if (/^[\d+\-*/().\s^%]+$/.test(raw) && /\d/.test(raw)) {
    try {
      const expr = raw.replace(/\^/g, '**');
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${expr})`)() as number;
      if (typeof val === 'number' && Number.isFinite(val)) {
        return {
          type: 'arithmetic',
          steps: [`রাশি: ${raw}`, 'BODMAS নিয়ম অনুযায়ী: বন্ধনী → ঘাত → ভাগ/গুণ → যোগ/বিয়োগ', `ফলাফল = ${fmt(val)}`],
          answer: fmt(val),
          explanation_bn: 'পাটিগণিতের ক্রম (BODMAS) মেনে হিসাব করলে এই উত্তর আসে।',
        };
      }
    } catch { /* fall through */ }
  }

  return {
    type: 'general',
    steps: [
      `সমস্যা: ${raw}`,
      'ডেমো মোডে আমি দ্বিঘাত (x^2-5x+6=0), একঘাত (2x+3=11), অন্তরজ (d/dx x^3), শতকরা (15% of 200) ও সাধারণ হিসাব সমাধান করতে পারি।',
      'উপরের উদাহরণ চিপগুলো থেকে একটা বেছে নিয়ে দেখো!',
    ],
    answer: '—',
    explanation_bn: 'ব্যাকএন্ড API চালু থাকলে আরও অনেক ধরনের অঙ্কের ধাপে ধাপে সমাধান পাবে।',
  };
}

export function demoRoutine(
  classLevel: string, examDate: string, weakSubjects: string[], hoursPerDay: number,
): RoutineResponse {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const exam = new Date(examDate); exam.setHours(0, 0, 0, 0);
  const daysLeft = Math.max(1, Math.round((exam.getTime() - today.getTime()) / 86400000));
  const all = DEMO_SUBJECTS.map((s) => s.id);
  const weak = weakSubjects.length ? weakSubjects : ['math'];
  const strong = all.filter((id) => !weak.includes(id));
  const dayNames = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const activities = ['ধারণা পড়া + নোট', 'অনুশীলনী সমাধান', 'MCQ প্র্যাকটিস', 'আগের পড়া রিভিশন', 'মডেল টেস্ট'];
  const plan = [];
  const showDays = Math.min(daysLeft, 14);
  for (let d = 0; d < showDays; d++) {
    const date = new Date(today.getTime() + d * 86400000);
    const sessions = [];
    const totalMin = Math.round(hoursPerDay * 60);
    const weakMin = Math.round(totalMin * 0.55);
    const restMin = totalMin - weakMin;
    const w = weak[d % weak.length];
    const s1 = strong[d % strong.length];
    const s2 = strong[(d + 2) % strong.length];
    const topicOf = (id: string) => (DEMO_TOPICS[id]?.[d % (DEMO_TOPICS[id]?.length || 1)]?.title_bn) ?? 'অধ্যায় রিভিশন';
    sessions.push({ subject_id: w, topic: topicOf(w), minutes: Math.round(weakMin * 0.6), activity: activities[d % activities.length] });
    sessions.push({ subject_id: s1, topic: topicOf(s1), minutes: Math.round(restMin / 2), activity: activities[(d + 1) % activities.length] });
    sessions.push({ subject_id: w, topic: topicOf(w), minutes: weakMin - Math.round(weakMin * 0.6), activity: 'দুর্বল টপিক ঝালাই + ভুলের খাতা' });
    sessions.push({ subject_id: s2, topic: topicOf(s2), minutes: restMin - Math.round(restMin / 2), activity: activities[(d + 3) % activities.length] });
    plan.push({ day: dayNames[date.getDay()], date: date.toISOString().slice(0, 10), sessions });
  }
  return {
    days_left: daysLeft,
    total_hours: Math.round(daysLeft * hoursPerDay * 10) / 10,
    plan,
    tips: [
      `${classLevel} পরীক্ষার আর ${daysLeft} দিন বাকি — প্রতিদিন ${hoursPerDay} ঘণ্টা করে মোট ${Math.round(daysLeft * hoursPerDay)} ঘণ্টা পাবে।`,
      'দুর্বল বিষয়ে প্রতিদিন সময়ের অর্ধেকের বেশি দাও, কিন্তু বাকি বিষয় একদম ছেড়ো না।',
      '25 মিনিট পড়া + 5 মিনিট বিরতি (Pomodoro) মেনে চলো।',
      'প্রতি শুক্রবার সপ্তাহের পড়া রিভিশন ও একটা মডেল টেস্ট দাও।',
      'ভুলগুলো একটা আলাদা খাতায় লিখে রাখো — পরীক্ষার আগের রাতে শুধু সেটাই দেখবে।',
    ],
  };
}
