import {
  DEMO_FLASHCARDS, DEMO_FORMULAS, DEMO_SUBJECTS, DEMO_TOPICS,
  demoChat, demoMathSolve, demoQuiz, demoRoutine,
} from './demo';
import type {
  ApiResult, ChatResponse, Flashcard, Formula, MathSolution,
  QuizQuestion, RoutineResponse, Subject, Topic,
} from './types';

export const API_BASE: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function withFallback<T>(live: () => Promise<T>, demo: () => T): Promise<ApiResult<T>> {
  try {
    return { data: await live(), live: true };
  } catch {
    return { data: demo(), live: false };
  }
}

export function fetchSubjects(): Promise<ApiResult<Subject[]>> {
  return withFallback(
    async () => (await request<{ subjects: Subject[] }>('/api/subjects')).subjects,
    () => DEMO_SUBJECTS,
  );
}

export function fetchTopics(subjectId: string): Promise<ApiResult<Topic[]>> {
  return withFallback(
    async () =>
      (await request<{ subject: Subject; topics: Topic[] }>(
        `/api/subjects/${encodeURIComponent(subjectId)}/topics`,
      )).topics,
    () => DEMO_TOPICS[subjectId] ?? [],
  );
}

export function tutorChat(message: string, subjectId?: string): Promise<ApiResult<ChatResponse>> {
  return withFallback(
    () =>
      request<ChatResponse>('/api/tutor/chat', {
        method: 'POST',
        body: JSON.stringify({ message, subject_id: subjectId || undefined }),
      }),
    () => demoChat(message, subjectId),
  );
}

export function generateQuiz(
  subjectId: string, difficulty: string, count: number,
): Promise<ApiResult<QuizQuestion[]>> {
  return withFallback(
    async () =>
      (await request<{ questions: QuizQuestion[] }>('/api/quiz/generate', {
        method: 'POST',
        body: JSON.stringify({ subject_id: subjectId, difficulty, count }),
      })).questions,
    () => demoQuiz(subjectId, difficulty, count),
  );
}

export function solveMath(problem: string, type?: string): Promise<ApiResult<MathSolution>> {
  return withFallback(
    () =>
      request<MathSolution>('/api/math/solve', {
        method: 'POST',
        body: JSON.stringify({ problem, type: type || undefined }),
      }),
    () => demoMathSolve(problem),
  );
}

export function fetchFormulas(subjectId?: string): Promise<ApiResult<Formula[]>> {
  const qs = subjectId ? `?subject_id=${encodeURIComponent(subjectId)}` : '';
  return withFallback(
    async () => (await request<{ formulas: Formula[] }>(`/api/formulas${qs}`)).formulas,
    () => (subjectId ? DEMO_FORMULAS.filter((f) => f.subject_id === subjectId) : DEMO_FORMULAS),
  );
}

export function fetchFlashcards(subjectId: string): Promise<ApiResult<Flashcard[]>> {
  return withFallback(
    async () =>
      (await request<{ flashcards: Flashcard[] }>(
        `/api/flashcards?subject_id=${encodeURIComponent(subjectId)}`,
      )).flashcards,
    () => DEMO_FLASHCARDS[subjectId] ?? DEMO_FLASHCARDS.math,
  );
}

export function createRoutine(
  classLevel: string, examDate: string, weakSubjects: string[], hoursPerDay: number,
): Promise<ApiResult<RoutineResponse>> {
  return withFallback(
    () =>
      request<RoutineResponse>('/api/routine', {
        method: 'POST',
        body: JSON.stringify({
          class_level: classLevel,
          exam_date: examDate,
          weak_subjects: weakSubjects,
          hours_per_day: hoursPerDay,
        }),
      }),
    () => demoRoutine(classLevel, examDate, weakSubjects, hoursPerDay),
  );
}
