import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  API_BASE, createRoutine, fetchFlashcards, fetchFormulas, fetchSubjects,
  fetchTopics, generateQuiz, solveMath, tutorChat,
} from './api';
import type {
  Flashcard, Formula, MathSolution, Progress, QuizQuestion,
  RoutineResponse, Subject, Topic,
} from './types';

type Tab = 'tutor' | 'topics' | 'quiz' | 'math' | 'flashcards' | 'formulas' | 'routine';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'tutor', label: 'AI Tutor', icon: '🤖' },
  { id: 'topics', label: 'Topics · অধ্যায়', icon: '📚' },
  { id: 'quiz', label: 'Quiz · কুইজ', icon: '🎯' },
  { id: 'math', label: 'Math Solver', icon: '∑' },
  { id: 'flashcards', label: 'Flashcards', icon: '🃏' },
  { id: 'formulas', label: 'Formula Sheet', icon: '📐' },
  { id: 'routine', label: 'Study Routine', icon: '📅' },
];

const PROGRESS_KEY = 'bangla-ai-study-progress-v1';

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) return { quizAttempts: 0, quizBestPercent: 0, quizLastScore: '—', flashcardsKnown: [], chatCount: 0, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return { quizAttempts: 0, quizBestPercent: 0, quizLastScore: '—', flashcardsKnown: [], chatCount: 0 };
}

interface ChatMsg { role: 'user' | 'assistant'; text: string; }

const CHAT_CHIPS = [
  'দ্বিঘাত সমীকরণ বুঝিয়ে দাও',
  'Newton er 2nd law ki?',
  'pH ki jinish, shohoj kore bolo',
  'সালোকসংশ্লেষণ কী?',
  'Tense kivabe shikhbo?',
  'বাইনারি সংখ্যা পদ্ধতি বুঝিয়ে দাও',
  'সন্ধি কাকে বলে?',
];

const MATH_EXAMPLES = ['x^2-5x+6=0', '2x+3=11', 'd/dx x^3', '15% of 200', '(25+15)*4/2', 'x^2+4x+4=0'];

export default function App() {
  const [live, setLive] = useState<boolean | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selected, setSelected] = useState<string>('math');
  const [tab, setTab] = useState<Tab>('tutor');
  const [progress, setProgress] = useState<Progress>(loadProgress);

  const saveProgress = useCallback((updater: (p: Progress) => Progress) => {
    setProgress((prev) => {
      const next = updater(prev);
      try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  useEffect(() => {
    fetchSubjects().then(({ data, live: isLive }) => {
      setSubjects(data);
      setLive(isLive);
      if (data.length && !data.some((s) => s.id === selected)) setSelected(data[0].id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subjectName = useCallback(
    (id: string) => subjects.find((s) => s.id === id)?.name_bn ?? id,
    [subjects],
  );
  const subjectColor = useCallback(
    (id: string) => subjects.find((s) => s.id === id)?.color ?? '#6366f1',
    [subjects],
  );

  const knownCount = progress.flashcardsKnown.length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo">অ</div>
            <div>
              <h1>Bangla AI Study Assistant</h1>
              <p>বাংলা AI স্টাডি অ্যাসিস্ট্যান্ট · SSC / HSC</p>
            </div>
          </div>
          <div className="header-right">
            <span className={`badge ${live === null ? 'badge-wait' : live ? 'badge-live' : 'badge-demo'}`}>
              <span className="dot" />
              {live === null ? 'CONNECTING…' : live ? 'LIVE API' : 'DEMO MODE'}
            </span>
            <span className="api-base" title={API_BASE}>{API_BASE.replace(/^https?:\/\//, '')}</span>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="hero">
          <h2>পড়াশোনা এখন বাংলায়, AI-এর সাথে 🎓</h2>
          <p>বিষয় বেছে নাও, AI টিউটরকে প্রশ্ন করো, কুইজ দাও, গণিতের ধাপে ধাপে সমাধান দেখো — সব এক জায়গায়।</p>
        </section>

        <section className="stats" aria-label="তোমার অগ্রগতি">
          <div className="stat-card">
            <div className="stat-value">{progress.chatCount}</div>
            <div className="stat-label">🤖 AI প্রশ্ন করা হয়েছে</div>
            <div className="bar"><span style={{ width: `${Math.min(100, progress.chatCount * 5)}%` }} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{progress.quizBestPercent}%</div>
            <div className="stat-label">🎯 সেরা কুইজ স্কোর ({progress.quizAttempts} বার, শেষ: {progress.quizLastScore})</div>
            <div className="bar"><span style={{ width: `${progress.quizBestPercent}%` }} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{knownCount}</div>
            <div className="stat-label">🃏 ফ্ল্যাশকার্ড শেখা হয়েছে</div>
            <div className="bar"><span style={{ width: `${Math.min(100, knownCount * 4)}%` }} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{subjects.length || 7}</div>
            <div className="stat-label">📚 বিষয় · {subjects.reduce((a, s) => a + (s.question_count || 0), 0) || '—'} প্রশ্ন</div>
            <div className="bar"><span style={{ width: '100%' }} /></div>
          </div>
        </section>

        <section aria-label="বিষয়সমূহ">
          <h3 className="section-title">বিষয় বেছে নাও <span>Choose a subject</span></h3>
          <div className="subject-grid">
            {subjects.map((s) => (
              <button
                key={s.id}
                className={`subject-card ${selected === s.id ? 'selected' : ''}`}
                style={{ '--accent': s.color } as React.CSSProperties}
                onClick={() => setSelected(s.id)}
              >
                <div className="subject-icon">{s.icon}</div>
                <div className="subject-name">{s.name_bn}</div>
                <div className="subject-en">{s.name_en}</div>
                <p className="subject-desc">{s.description}</p>
                <div className="subject-meta">
                  <span>{s.topic_count} টপিক</span><span>{s.question_count} প্রশ্ন</span>
                </div>
              </button>
            ))}
            {subjects.length === 0 && <p className="muted">বিষয় লোড হচ্ছে…</p>}
          </div>
        </section>

        <nav className="tabs" aria-label="মূল বিভাগ">
          {TABS.map((t) => (
            <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              <span aria-hidden>{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>

        <section className="panel">
          {tab === 'tutor' && (
            <TutorTab subjectId={selected} subjectName={subjectName(selected)}
              onLive={setLive}
              onChat={() => saveProgress((p) => ({ ...p, chatCount: p.chatCount + 1 }))} />
          )}
          {tab === 'topics' && <TopicsTab subjectId={selected} subjectName={subjectName(selected)} onLive={setLive} />}
          {tab === 'quiz' && (
            <QuizTab subjects={subjects} initialSubject={selected} onLive={setLive}
              onFinish={(score, total) => saveProgress((p) => ({
                ...p,
                quizAttempts: p.quizAttempts + 1,
                quizLastScore: `${score}/${total}`,
                quizBestPercent: Math.max(p.quizBestPercent, total ? Math.round((score / total) * 100) : 0),
              }))} />
          )}
          {tab === 'math' && <MathTab onLive={setLive} />}
          {tab === 'flashcards' && (
            <FlashcardsTab subjects={subjects} initialSubject={selected} onLive={setLive}
              known={progress.flashcardsKnown}
              onToggleKnown={(id) => saveProgress((p) => ({
                ...p,
                flashcardsKnown: p.flashcardsKnown.includes(id)
                  ? p.flashcardsKnown.filter((k) => k !== id)
                  : [...p.flashcardsKnown, id],
              }))} />
          )}
          {tab === 'formulas' && (
            <FormulasTab onLive={setLive} subjectName={subjectName} subjectColor={subjectColor} />
          )}
          {tab === 'routine' && (
            <RoutineTab subjects={subjects} onLive={setLive} subjectName={subjectName} subjectColor={subjectColor} />
          )}
        </section>

        <footer className="footer">
          Bangla AI Study Assistant · {live ? 'সার্ভারের সাথে সংযুক্ত (LIVE)' : 'ডেমো কন্টেন্ট চলছে — ব্যাকএন্ড চালু হলে LIVE হবে'} ·
          তোমার অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে।
        </footer>
      </main>
    </div>
  );
}

/* ---------------- AI Tutor ---------------- */

function TutorTab({ subjectId, subjectName, onLive, onChat }: {
  subjectId: string; subjectName: string;
  onLive: (v: boolean) => void; onChat: () => void;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'assistant', text: 'আসসালামু আলাইকুম! 👋 আমি তোমার AI টিউটর। বাংলায় বা Banglish-এ প্রশ্ন করো — যেমন “দ্বিঘাত সমীকরণ বুঝিয়ে দাও” বা “Newton er law ki?”' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(CHAT_CHIPS);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || busy) return;
    setMessages((m) => [...m, { role: 'user', text: msg }]);
    setInput('');
    setBusy(true);
    onChat();
    const { data, live } = await tutorChat(msg, subjectId);
    onLive(live);
    setMessages((m) => [...m, { role: 'assistant', text: data.reply }]);
    if (data.suggestions?.length) setSuggestions(data.suggestions);
    setBusy(false);
  };

  return (
    <div>
      <h3 className="panel-title">🤖 AI Tutor <span>· এখন বিষয়: {subjectName}</span></h3>
      <div className="chips">
        {suggestions.map((c) => (
          <button key={c} className="chip" onClick={() => send(c)} disabled={busy}>{c}</button>
        ))}
      </div>
      <div className="chat-box" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble-row ${m.role}`}>
            <div className={`bubble ${m.role}`}>
              {m.role === 'assistant' && <div className="bubble-name">AI টিউটর</div>}
              {m.text.split('\n').map((line, j) => <p key={j}>{line || '\u00a0'}</p>)}
            </div>
          </div>
        ))}
        {busy && <div className="bubble-row assistant"><div className="bubble assistant typing">ভাবছি…</div></div>}
      </div>
      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="তোমার প্রশ্ন লিখো… (বাংলা / Banglish / English)"
          aria-label="প্রশ্ন লিখো"
        />
        <button type="submit" className="btn primary" disabled={busy || !input.trim()}>পাঠাও ➤</button>
      </form>
    </div>
  );
}

/* ---------------- Topics ---------------- */

function TopicsTab({ subjectId, subjectName, onLive }: {
  subjectId: string; subjectName: string; onLive: (v: boolean) => void;
}) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [detailed, setDetailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setLoading(true);
    fetchTopics(subjectId).then(({ data, live }) => {
      setTopics(data); onLive(live); setLoading(false);
      setOpenId(data[0]?.id ?? null);
    });
  }, [subjectId, onLive]);

  return (
    <div>
      <h3 className="panel-title">📚 {subjectName} — অধ্যায় ও টপিক</h3>
      {loading && <p className="muted">লোড হচ্ছে…</p>}
      {!loading && topics.length === 0 && <p className="muted">এই বিষয়ে এখনো টপিক যোগ হয়নি।</p>}
      <div className="topic-list">
        {topics.map((t) => (
          <article key={t.id} className="topic-card">
            <button className="topic-head" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
              <span>
                <strong>{t.title_bn}</strong> <span className="muted">· {t.title_en}</span>
                <span className="chapter">{t.chapter}</span>
              </span>
              <span aria-hidden>{openId === t.id ? '▾' : '▸'}</span>
            </button>
            {openId === t.id && (
              <div className="topic-body">
                <p className="summary">{t.summary_bn}</p>
                <div className="toggle-row">
                  <button className={`chip ${!detailed[t.id] ? 'chip-on' : ''}`}
                    onClick={() => setDetailed((d) => ({ ...d, [t.id]: false }))}>সহজ ব্যাখ্যা</button>
                  <button className={`chip ${detailed[t.id] ? 'chip-on' : ''}`}
                    onClick={() => setDetailed((d) => ({ ...d, [t.id]: true }))}>বিস্তারিত ব্যাখ্যা</button>
                </div>
                <p>{detailed[t.id] ? t.explanation_detailed_bn : t.explanation_simple_bn}</p>
                {t.key_formulas?.length > 0 && (
                  <>
                    <h4>মূল সূত্র</h4>
                    <ul className="formula-list">{t.key_formulas.map((f) => <li key={f}><code>{f}</code></li>)}</ul>
                  </>
                )}
                {t.examples?.length > 0 && (
                  <>
                    <h4>উদাহরণ</h4>
                    <ul>{t.examples.map((e) => <li key={e}>{e}</li>)}</ul>
                  </>
                )}
                {t.common_mistakes?.length > 0 && (
                  <>
                    <h4>⚠️ সাধারণ ভুল</h4>
                    <ul>{t.common_mistakes.map((e) => <li key={e}>{e}</li>)}</ul>
                  </>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Quiz ---------------- */

function QuizTab({ subjects, initialSubject, onLive, onFinish }: {
  subjects: Subject[]; initialSubject: string;
  onLive: (v: boolean) => void; onFinish: (score: number, total: number) => void;
}) {
  const [subjectId, setSubjectId] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const finishedRef = useRef(false);

  useEffect(() => { setSubjectId(initialSubject); }, [initialSubject]);

  const score = useMemo(
    () => questions.reduce((acc, q, i) => acc + (answers[i] === q.answer_index ? 1 : 0), 0),
    [questions, answers],
  );
  const answered = answers.filter((a) => a !== null).length;

  const submit = useCallback(() => {
    if (finishedRef.current || questions.length === 0) return;
    finishedRef.current = true;
    setSubmitted(true);
    onFinish(
      questions.reduce((acc, q, i) => acc + (answers[i] === q.answer_index ? 1 : 0), 0),
      questions.length,
    );
  }, [questions, answers, onFinish]);

  useEffect(() => {
    if (!questions.length || submitted) return;
    if (secondsLeft <= 0) { submit(); return; }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft, questions.length, submitted, submit]);

  const start = async () => {
    setLoading(true);
    const { data, live } = await generateQuiz(subjectId, difficulty, count);
    onLive(live);
    setQuestions(data);
    setAnswers(new Array(data.length).fill(null));
    setSubmitted(false);
    finishedRef.current = false;
    const secs = data.length * 60;
    setTotalSeconds(secs);
    setSecondsLeft(secs);
    setLoading(false);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div>
      <h3 className="panel-title">🎯 Quiz Mode <span>· MCQ অনুশীলন</span></h3>
      <div className="form-row">
        <label>বিষয়
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_bn} ({s.name_en})</option>)}
          </select>
        </label>
        <label>Difficulty
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="easy">Easy · সহজ</option>
            <option value="medium">Medium · মাঝারি</option>
            <option value="hard">Hard · কঠিন</option>
            <option value="all">All · সব</option>
          </select>
        </label>
        <label>প্রশ্ন সংখ্যা
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[3, 5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}টি</option>)}
          </select>
        </label>
        <button className="btn primary" onClick={start} disabled={loading}>
          {loading ? 'তৈরি হচ্ছে…' : questions.length ? '↻ নতুন কুইজ (Restart)' : 'কুইজ শুরু করো ▶'}
        </button>
      </div>

      {questions.length > 0 && (
        <>
          <div className="quiz-status">
            <span className={`timer ${secondsLeft <= 30 && !submitted ? 'timer-low' : ''}`}>
              ⏱ {submitted ? 'শেষ' : `${mm}:${ss}`}
            </span>
            <span>উত্তর দিয়েছ: {answered}/{questions.length}</span>
            {submitted && (
              <span className="score-badge">
                স্কোর: {score}/{questions.length} ({Math.round((score / questions.length) * 100)}%)
                {score === questions.length ? ' 🏆 অসাধারণ!' : score >= questions.length / 2 ? ' 👍 ভালো!' : ' 💪 আরেকটু অনুশীলন করো'}
              </span>
            )}
          </div>
          <div className="bar bar-lg">
            <span style={{ width: `${submitted ? 100 : totalSeconds ? (secondsLeft / totalSeconds) * 100 : 0}%` }} />
          </div>
          <div className="bar bar-lg bar-answered">
            <span style={{ width: `${(answered / questions.length) * 100}%` }} />
          </div>

          <ol className="quiz-list">
            {questions.map((q, qi) => (
              <li key={q.id} className="quiz-q">
                <p className="quiz-question">
                  <strong>প্রশ্ন {qi + 1}.</strong> {q.question}
                  <span className="diff-tag">{q.difficulty}</span>
                </p>
                <div className="options">
                  {q.options.map((opt, oi) => {
                    const chosen = answers[qi] === oi;
                    const correct = q.answer_index === oi;
                    const cls = submitted
                      ? correct ? 'option correct' : chosen ? 'option wrong' : 'option'
                      : chosen ? 'option chosen' : 'option';
                    return (
                      <button key={oi} className={cls} disabled={submitted}
                        onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}>
                        <span className="opt-letter">{'কখগঘ'[oi] ?? oi + 1}</span> {opt}
                        {submitted && correct && ' ✓'}
                        {submitted && chosen && !correct && ' ✗'}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className={`explanation ${answers[qi] === q.answer_index ? 'ok' : 'bad'}`}>
                    {answers[qi] === q.answer_index ? '✅ সঠিক! ' : answers[qi] === null ? '⏭ উত্তর দাওনি। ' : '❌ ভুল। '}
                    {q.explanation}
                  </p>
                )}
              </li>
            ))}
          </ol>

          {!submitted ? (
            <button className="btn primary btn-wide" onClick={submit}>
              উত্তর জমা দাও ({answered}/{questions.length} দেওয়া হয়েছে)
            </button>
          ) : (
            <button className="btn primary btn-wide" onClick={start}>↻ আবার কুইজ দাও</button>
          )}
        </>
      )}
      {questions.length === 0 && !loading && (
        <p className="muted">বিষয়, difficulty আর প্রশ্ন সংখ্যা বেছে “কুইজ শুরু করো” চাপ দাও। প্রতি প্রশ্নে ১ মিনিট সময় পাবে।</p>
      )}
    </div>
  );
}

/* ---------------- Math Solver ---------------- */

function MathTab({ onLive }: { onLive: (v: boolean) => void }) {
  const [problem, setProblem] = useState('x^2-5x+6=0');
  const [solution, setSolution] = useState<MathSolution | null>(null);
  const [loading, setLoading] = useState(false);

  const solve = async (p: string) => {
    const prob = p.trim();
    if (!prob || loading) return;
    setProblem(prob);
    setLoading(true);
    const { data, live } = await solveMath(prob);
    onLive(live);
    setSolution(data);
    setLoading(false);
  };

  return (
    <div>
      <h3 className="panel-title">∑ Math Solver <span>· ধাপে ধাপে গণিত সমাধান</span></h3>
      <div className="chips">
        {MATH_EXAMPLES.map((ex) => (
          <button key={ex} className="chip mono" onClick={() => solve(ex)} disabled={loading}>{ex}</button>
        ))}
      </div>
      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); solve(problem); }}>
        <input value={problem} onChange={(e) => setProblem(e.target.value)}
          placeholder="অঙ্ক লিখো… যেমন x^2-5x+6=0, 2x+3=11, 15% of 200"
          aria-label="গণিতের সমস্যা" className="mono" />
        <button type="submit" className="btn primary" disabled={loading || !problem.trim()}>
          {loading ? 'সমাধান হচ্ছে…' : 'সমাধান করো'}
        </button>
      </form>

      {solution && (
        <div className="solution">
          <div className="solution-head">
            <span className="type-tag">{solution.type}</span>
            <span className="answer">উত্তর: <strong>{solution.answer}</strong></span>
          </div>
          <ol className="steps">
            {solution.steps.map((s, i) => (
              <li key={i}><span className="step-num">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <p className="explanation ok">💡 {solution.explanation_bn}</p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Flashcards ---------------- */

function FlashcardsTab({ subjects, initialSubject, onLive, known, onToggleKnown }: {
  subjects: Subject[]; initialSubject: string; onLive: (v: boolean) => void;
  known: string[]; onToggleKnown: (id: string) => void;
}) {
  const [subjectId, setSubjectId] = useState(initialSubject);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setSubjectId(initialSubject); }, [initialSubject]);

  useEffect(() => {
    setLoading(true);
    fetchFlashcards(subjectId).then(({ data, live }) => {
      setCards(data); onLive(live); setIdx(0); setFlipped(false); setLoading(false);
    });
  }, [subjectId, onLive]);

  const card = cards[idx];
  const knownHere = cards.filter((c) => known.includes(c.id)).length;
  const move = (dir: number) => {
    setIdx((i) => (i + dir + cards.length) % cards.length);
    setFlipped(false);
  };

  return (
    <div>
      <h3 className="panel-title">🃏 Flashcards <span>· কার্ডে ক্লিক করে উল্টাও</span></h3>
      <div className="form-row">
        <label>বিষয়
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_bn} ({s.name_en})</option>)}
          </select>
        </label>
        <span className="muted">শেখা হয়েছে: {knownHere}/{cards.length} এই বিষয়ে</span>
      </div>
      <div className="bar bar-lg"><span style={{ width: cards.length ? `${(knownHere / cards.length) * 100}%` : '0%' }} /></div>

      {loading && <p className="muted">লোড হচ্ছে…</p>}
      {!loading && card && (
        <>
          <div className={`flip-card ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped((f) => !f)}
            role="button" tabIndex={0} aria-label="ফ্ল্যাশকার্ড উল্টাতে ক্লিক করো"
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped((f) => !f); } }}>
            <div className="flip-inner">
              <div className="flip-face flip-front">
                <span className="flip-tag">প্রশ্ন · {idx + 1}/{cards.length}</span>
                <p>{card.front}</p>
                {card.hint && <span className="hint">💡 ইঙ্গিত: {card.hint}</span>}
                <span className="flip-cta">উত্তর দেখতে ক্লিক করো ↻</span>
              </div>
              <div className="flip-face flip-back">
                <span className="flip-tag">উত্তর</span>
                <p>{card.back}</p>
                <span className="flip-cta">প্রশ্নে ফিরতে ক্লিক করো ↻</span>
              </div>
            </div>
          </div>
          <div className="card-controls">
            <button className="btn" onClick={() => move(-1)}>← আগেরটা</button>
            <button
              className={`btn ${known.includes(card.id) ? 'btn-known' : 'primary'}`}
              onClick={() => onToggleKnown(card.id)}>
              {known.includes(card.id) ? '✓ শেখা হয়েছে (আবার অনুশীলনে ফেরাও)' : '✓ এটা জানি — শেখা হিসেবে চিহ্নিত করো'}
            </button>
            <button className="btn" onClick={() => move(1)}>পরেরটা →</button>
          </div>
          <div className="dots">
            {cards.map((c, i) => (
              <button key={c.id} aria-label={`কার্ড ${i + 1}`}
                className={`dot-btn ${i === idx ? 'current' : ''} ${known.includes(c.id) ? 'known' : ''}`}
                onClick={() => { setIdx(i); setFlipped(false); }} />
            ))}
          </div>
        </>
      )}
      {!loading && !card && <p className="muted">এই বিষয়ে ফ্ল্যাশকার্ড নেই।</p>}
    </div>
  );
}

/* ---------------- Formulas ---------------- */

function FormulasTab({ onLive, subjectName, subjectColor }: {
  onLive: (v: boolean) => void;
  subjectName: (id: string) => string;
  subjectColor: (id: string) => string;
}) {
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFormulas().then(({ data, live }) => {
      setFormulas(data); onLive(live); setLoading(false);
    });
  }, [onLive]);

  const groups = useMemo(() => {
    const map = new Map<string, Formula[]>();
    formulas
      .filter((f) => filter === 'all' || f.subject_id === filter)
      .forEach((f) => {
        if (!map.has(f.subject_id)) map.set(f.subject_id, []);
        map.get(f.subject_id)!.push(f);
      });
    return [...map.entries()];
  }, [formulas, filter]);

  const subjectIds = useMemo(() => [...new Set(formulas.map((f) => f.subject_id))], [formulas]);

  return (
    <div>
      <h3 className="panel-title">📐 Formula Sheet <span>· সব সূত্র এক পাতায়</span></h3>
      <div className="chips">
        <button className={`chip ${filter === 'all' ? 'chip-on' : ''}`} onClick={() => setFilter('all')}>সব বিষয়</button>
        {subjectIds.map((id) => (
          <button key={id} className={`chip ${filter === id ? 'chip-on' : ''}`} onClick={() => setFilter(id)}>
            {subjectName(id)}
          </button>
        ))}
      </div>
      {loading && <p className="muted">লোড হচ্ছে…</p>}
      {groups.map(([sid, list]) => (
        <div key={sid} className="formula-group">
          <h4 style={{ color: subjectColor(sid) }}>{subjectName(sid)}</h4>
          <div className="formula-grid">
            {list.map((f, i) => (
              <div key={`${f.name}-${i}`} className="formula-card" style={{ '--accent': subjectColor(sid) } as React.CSSProperties}>
                <div className="formula-name">{f.name}</div>
                <code className="formula-expr">{f.formula}</code>
                {f.note && <div className="formula-note">{f.note}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
      {!loading && groups.length === 0 && <p className="muted">কোনো সূত্র পাওয়া যায়নি।</p>}
    </div>
  );
}

/* ---------------- Routine ---------------- */

function RoutineTab({ subjects, onLive, subjectName, subjectColor }: {
  subjects: Subject[]; onLive: (v: boolean) => void;
  subjectName: (id: string) => string;
  subjectColor: (id: string) => string;
}) {
  const defaultDate = useMemo(() => {
    const d = new Date(Date.now() + 30 * 86400000);
    return d.toISOString().slice(0, 10);
  }, []);
  const [classLevel, setClassLevel] = useState('SSC');
  const [examDate, setExamDate] = useState(defaultDate);
  const [hours, setHours] = useState(4);
  const [weak, setWeak] = useState<string[]>(['math']);
  const [plan, setPlan] = useState<RoutineResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleWeak = (id: string) =>
    setWeak((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const generate = async () => {
    setLoading(true);
    const { data, live } = await createRoutine(classLevel, examDate, weak, hours);
    onLive(live);
    setPlan(data);
    setLoading(false);
  };

  return (
    <div>
      <h3 className="panel-title">📅 Study Routine Planner <span>· পরীক্ষার জন্য দিনভিত্তিক প্ল্যান</span></h3>
      <div className="form-row">
        <label>শ্রেণি / পরীক্ষা
          <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)}>
            <option value="Class 8">Class 8 · অষ্টম শ্রেণি</option>
            <option value="Class 9">Class 9 · নবম শ্রেণি</option>
            <option value="SSC">SSC</option>
            <option value="HSC">HSC</option>
            <option value="Admission">Admission · ভর্তি পরীক্ষা</option>
          </select>
        </label>
        <label>পরীক্ষার তারিখ
          <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
        </label>
        <label>প্রতিদিন পড়ার ঘণ্টা: <strong>{hours}</strong>
          <input type="range" min={1} max={12} step={0.5} value={hours}
            onChange={(e) => setHours(Number(e.target.value))} />
        </label>
        <button className="btn primary" onClick={generate} disabled={loading || !examDate}>
          {loading ? 'প্ল্যান তৈরি হচ্ছে…' : 'রুটিন তৈরি করো ✨'}
        </button>
      </div>

      <div className="weak-picker">
        <span className="muted">দুর্বল বিষয়গুলো বেছে নাও (বেশি সময় পাবে):</span>
        <div className="chips">
          {subjects.map((s) => (
            <button key={s.id} className={`chip ${weak.includes(s.id) ? 'chip-on' : ''}`}
              onClick={() => toggleWeak(s.id)}>
              {weak.includes(s.id) ? '✓ ' : ''}{s.name_bn}
            </button>
          ))}
        </div>
      </div>

      {plan && (
        <div className="routine-result">
          <div className="routine-summary">
            <div><strong>{plan.days_left}</strong><span>দিন বাকি</span></div>
            <div><strong>{plan.total_hours}</strong><span>মোট পড়ার ঘণ্টা</span></div>
            <div><strong>{hours}</strong><span>ঘণ্টা / দিন</span></div>
          </div>

          {plan.tips?.length > 0 && (
            <div className="tips">
              <h4>💡 পরামর্শ</h4>
              <ul>{plan.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
            </div>
          )}

          <div className="plan-list">
            {plan.plan.map((day, di) => (
              <article key={`${day.date}-${di}`} className="plan-day">
                <header>
                  <strong>দিন {di + 1} · {day.day}</strong>
                  <span className="muted">{day.date}</span>
                  <span className="muted">
                    মোট {day.sessions.reduce((a, s) => a + s.minutes, 0)} মিনিট
                  </span>
                </header>
                <ul className="sessions">
                  {day.sessions.map((s, si) => (
                    <li key={si} style={{ '--accent': subjectColor(s.subject_id) } as React.CSSProperties}>
                      <span className="session-subject">{subjectName(s.subject_id)}</span>
                      <span className="session-topic">{s.topic}</span>
                      <span className="session-activity">{s.activity}</span>
                      <span className="session-min">{s.minutes} মিনিট</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          {plan.days_left > plan.plan.length && (
            <p className="muted">প্রথম {plan.plan.length} দিনের প্ল্যান দেখানো হচ্ছে — একই ছন্দে বাকি {plan.days_left - plan.plan.length} দিন চালিয়ে যাও, শেষ সপ্তাহে শুধু রিভিশন ও মডেল টেস্ট।</p>
          )}
        </div>
      )}
      {!plan && !loading && (
        <p className="muted">তথ্য দিয়ে “রুটিন তৈরি করো” চাপ দাও — দুর্বল বিষয়ে বেশি সময় দিয়ে দিন অনুযায়ী প্ল্যান পাবে।</p>
      )}
    </div>
  );
}
