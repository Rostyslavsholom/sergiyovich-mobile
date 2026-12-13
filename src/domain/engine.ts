import type { Answer, Progress, Question, Session, Lesson } from "./model.ts";

import { localDay } from "./calendar.ts";
export { localDay } from "./calendar.ts";
import {
  seedExistingCompletions,
  validateReviews,
  validReviewSession,
} from "./review.ts";
import { validActivities } from "./activities.ts";

export function parseNumber(text: string): number | undefined {
  const value = text.trim();
  if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(value)) return undefined;
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) ? number : undefined;
}
export function evaluate(question: Question, answer: Answer): boolean | null {
  if (answer === null) return null;
  if (question.type === "number")
    return (
      typeof answer === "number" &&
      Number.isFinite(answer) &&
      answer >= question.min &&
      answer <= question.max
    );
  return typeof answer === typeof question.answer && answer === question.answer;
}
export function makeSession(
  lessonIds: string[],
  kind: Session["kind"],
  day = localDay(),
): Session {
  if (!lessonIds.length) throw new Error("Сесія потребує хоча б одного уроку");
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    day,
    lessonIds: [...new Set(lessonIds)],
    kind,
    lessonIndex: 0,
    questionIndex: 0,
    phase: ["game", "practice", "review"].includes(kind)
      ? "question"
      : "lesson",
    answers: {},
    awardedLessonIds: [],
  };
}
export function questionsFor(
  lesson: Lesson,
  kind: Session["kind"],
  reviewIds?: string[],
): Question[] {
  if (kind === "review")
    return (reviewIds || []).flatMap((id) =>
      lesson.questions.filter((q) => q.id === id),
    );
  return kind === "game"
    ? lesson.questions.filter((x) => x.type === "boolean")
    : lesson.questions;
}
export function completeLesson(
  progress: Progress,
  lessonId: string,
  day: string,
  at = new Date().toISOString(),
): Progress {
  if (progress.completed[lessonId])
    return progress.days.includes(day)
      ? progress
      : { ...progress, days: [...progress.days, day] };
  return {
    ...progress,
    completed: { ...progress.completed, [lessonId]: at },
    awards: { ...progress.awards, [`lesson:${lessonId}`]: 20 },
    days: [...new Set([...progress.days, day])],
  };
}
export function finishDaily(progress: Progress, day: string): Progress {
  const key = `daily:${day}`;
  if (key in progress.awards) return progress;
  return { ...progress, awards: { ...progress.awards, [key]: 10 } };
}
export function newLessonIds(
  ids: string[],
  progress: Progress,
  count = 3,
): string[] {
  return ids
    .filter((id, index) => ids.indexOf(id) === index && !progress.completed[id])
    .slice(0, count);
}
export function totalXp(progress: Progress): number {
  return Object.values(progress.awards).reduce((sum, x) => sum + x, 0);
}
const levels = [
  ["Допитливий", 0],
  ["Спостерігач", 100],
  ["Дослідник", 300],
  ["Знавець", 700],
  ["Ерудит", 1500],
  ["Майстер знань", 3000],
  ["Полімат", 6000],
] as const;
export function levelFor(xp: number) {
  let index = 0;
  while (index < levels.length - 1 && xp >= levels[index + 1][1]) index++;
  const [name, start] = levels[index];
  const next = levels[index + 1]?.[1] ?? null;
  return {
    name,
    start,
    next,
    fraction:
      next === null
        ? 1
        : Math.max(0, Math.min(1, (xp - start) / (next - start))),
  };
}
export function restoreProgress(raw: string | null): Progress {
  if (!raw) return freshProgress();
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object")
    throw new Error("Некоректний запис прогресу");
  const p = data as Progress;
  if (
    p.version !== 1 ||
    typeof p.onboarded !== "boolean" ||
    !["system", "dark", "light"].includes(p.theme) ||
    !Array.isArray(p.saved) ||
    !Array.isArray(p.read) ||
    !Array.isArray(p.days) ||
    !Array.isArray(p.interests) ||
    !p.completed ||
    !p.awards ||
    typeof p.completed !== "object" ||
    typeof p.awards !== "object" ||
    Object.values(p.awards).some(
      (x) => typeof x !== "number" || !Number.isFinite(x) || x < 0,
    )
  )
    throw new Error("Непідтримуваний запис прогресу");
  if (
    [p.saved, p.read, p.days, p.interests].some((list) =>
      list.some((x) => typeof x !== "string"),
    ) ||
    Object.values(p.completed).some((x) => typeof x !== "string")
  )
    throw new Error("Некоректні дані бібліотеки");
  if (
    p.session &&
    (!Array.isArray(p.session.awardedLessonIds) ||
      !Array.isArray(p.session.lessonIds) ||
      !p.session.lessonIds.length ||
      !Number.isInteger(p.session.lessonIndex) ||
      p.session.lessonIndex < 0 ||
      p.session.lessonIndex >= p.session.lessonIds.length ||
      !Number.isInteger(p.session.questionIndex) ||
      p.session.questionIndex < 0 ||
      ![
        "lesson",
        "experiment",
        "question",
        "feedback",
        "result",
        "done",
      ].includes(p.session.phase) ||
      !["daily", "single", "practice", "game", "review"].includes(
        p.session.kind,
      ) ||
      !p.session.answers ||
      typeof p.session.day !== "string")
  )
    throw new Error("Непідтримуваний запис сесії");
  if (
    p.session &&
    Object.values(p.session.answers).some(
      (f) =>
        !f ||
        typeof f !== "object" ||
        ![true, false, null].includes(f.correct) ||
        !["string", "boolean", "number", "object"].includes(typeof f.answer) ||
        (typeof f.answer === "object" && f.answer !== null),
    )
  )
    throw new Error("Некоректні збережені відповіді");
  if (p.guideEnabled !== undefined && typeof p.guideEnabled !== "boolean")
    throw new Error("Некоректне налаштування провідника");
  if (
    p.session &&
    (!validActivities(p.session) || !validReviewSession(p.session))
  )
    throw new Error("Некоректний крок навчання");
  if (p.review !== undefined && !validateReviews(p.review))
    throw new Error("Некоректний розклад повторення");
  // Older v1 saves have no review schedule; grant a quiet first day after upgrade.
  if (p.review === undefined)
    return seedExistingCompletions({ ...p, review: {} });
  return p;
}
export function freshProgress(): Progress {
  return {
    version: 1,
    onboarded: false,
    interests: [],
    theme: "system",
    saved: [],
    read: [],
    completed: {},
    days: [],
    awards: {},
    review: {},
    session: null,
  };
}
