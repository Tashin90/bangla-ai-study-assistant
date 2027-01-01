export interface Subject {
  id: string;
  name_en: string;
  name_bn: string;
  icon: string;
  color: string;
  topic_count: number;
  question_count: number;
  description: string;
}

export interface Topic {
  id: string;
  title_en: string;
  title_bn: string;
  chapter: string;
  summary_bn: string;
  explanation_simple_bn: string;
  explanation_detailed_bn: string;
  key_formulas: string[];
  examples: string[];
  common_mistakes: string[];
}

export interface ChatResponse {
  reply: string;
  language: string;
  subject_id: string | null;
  topic_id: string | null;
  intent: string;
  suggestions: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer_index: number;
  explanation: string;
  difficulty: string;
  topic_id: string | null;
}

export interface MathSolution {
  type: string;
  steps: string[];
  answer: string;
  explanation_bn: string;
}

export interface Formula {
  subject_id: string;
  name: string;
  formula: string;
  note: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint: string;
}

export interface RoutineSession {
  subject_id: string;
  topic: string;
  minutes: number;
  activity: string;
}

export interface RoutineDay {
  day: string;
  date: string;
  sessions: RoutineSession[];
}

export interface RoutineResponse {
  days_left: number;
  total_hours: number;
  plan: RoutineDay[];
  tips: string[];
}

export interface ApiResult<T> {
  data: T;
  live: boolean;
}

export interface Progress {
  quizAttempts: number;
  quizBestPercent: number;
  quizLastScore: string;
  flashcardsKnown: string[];
  chatCount: number;
}
