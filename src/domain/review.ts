import { lessons } from "../data/lessons.ts";
import type {
  Lesson,
  Progress,
  Question,
  ReviewItem,
  Session,
} from "./model.ts";
import { addDays, localDay, validDay } from "./calendar.ts";
export const reviewIntervals = [1, 3, 7, 14, 30] as const;
export const reviewKey = (q: Question) => `${q.id}:${q.assessmentVersion}`;
export function seedLessonReview(
  p: Progress,
  lesson: Lesson,
  day: string,
): Progress {
  const review = { ...p.review };
  for (const q of lesson.questions) {
    const key = reviewKey(q);
    if (!review[key])
      review[key] = {
        questionId: q.id,
        lessonId: lesson.id,
        assessmentVersion: q.assessmentVersion,
        stage: 0,
        due: addDays(day, 1),
        lapses: 0,
      };
  }
  return { ...p, review };
}
export function seedExistingCompletions(
  p: Progress,
  day = localDay(),
): Progress {
  return lessons
    .filter((x) => p.completed[x.id])
    .reduce((value, lesson) => seedLessonReview(value, lesson, day), p);
}
export function activeReviews(p: Progress): ReviewItem[] {
  return Object.values(p.review || {})
    .filter((r) => {
      const lesson = lessons.find((x) => x.id === r.lessonId);
      return (
        !!p.completed[r.lessonId] &&
        lesson?.questions.some(
          (q) =>
            q.id === r.questionId &&
            q.assessmentVersion === r.assessmentVersion,
        )
      );
    })
    .sort(
      (a, b) =>
        a.due.localeCompare(b.due) || a.questionId.localeCompare(b.questionId),
    );
}
export function dueReviews(p: Progress, day = localDay()): ReviewItem[] {
  return activeReviews(p).filter(
    (r) => r.due <= day && r.lastReviewedOn !== day,
  );
}
export function selectReview(p: Progress, day = localDay()): ReviewItem[] {
  const due = dueReviews(p, day);
  // First one per topic/lesson, then remaining oldest questions; at most five.
  const seen = new Set<string>();
  const diverse = due.filter((r) => {
    if (seen.has(r.lessonId)) return false;
    seen.add(r.lessonId);
    return true;
  });
  return [...diverse, ...due.filter((r) => !diverse.includes(r))].slice(0, 5);
}
export function applyReview(
  p: Progress,
  lesson: Lesson,
  q: Question,
  correct: boolean | null,
  day: string,
): { progress: Progress; xp: number } {
  const key = reviewKey(q);
  const item = p.review?.[key];
  if (
    !item ||
    !p.completed[lesson.id] ||
    item.lessonId !== lesson.id ||
    item.due > day ||
    item.lastReviewedOn === day
  )
    return { progress: p, xp: 0 };
  const stage =
    correct === true
      ? Math.min(4, item.stage + 1)
      : correct === false
        ? 0
        : item.stage;
  const due = addDays(day, correct === null ? 1 : reviewIntervals[stage]);
  const awardKey = `review:${q.id}:${day}`;
  const dailyXp = Object.entries(p.awards)
    .filter(([id]) => id.startsWith("review:") && id.endsWith(`:${day}`))
    .reduce((sum, [, amount]) => sum + amount, 0);
  const xp =
    correct !== null && !(awardKey in p.awards) && dailyXp < 25
      ? Math.min(5, 25 - dailyXp)
      : 0;
  return {
    xp,
    progress: {
      ...p,
      review: {
        ...p.review,
        [key]: {
          ...item,
          stage,
          due,
          lapses: item.lapses + (correct === false ? 1 : 0),
          lastReviewedOn: day,
        },
      },
      awards: xp ? { ...p.awards, [awardKey]: xp } : p.awards,
      days: correct !== null ? [...new Set([...p.days, day])] : p.days,
    },
  };
}
export function validateReviews(review: unknown): boolean {
  if (!review || typeof review !== "object" || Array.isArray(review))
    return false;
  return Object.entries(review).every(([key, value]) => {
    if (!value || typeof value !== "object") return false;
    const r = value as ReviewItem;
    return (
      typeof r.questionId === "string" &&
      typeof r.lessonId === "string" &&
      typeof r.assessmentVersion === "string" &&
      key === `${r.questionId}:${r.assessmentVersion}` &&
      Number.isInteger(r.stage) &&
      r.stage >= 0 &&
      r.stage <= 4 &&
      Number.isInteger(r.lapses) &&
      r.lapses >= 0 &&
      validDay(r.due) &&
      (r.lastReviewedOn === undefined || validDay(r.lastReviewedOn))
    );
  });
}

export function validReviewSession(s: Session): boolean {
  if (s.kind !== "review") return true;
  const ids = s.reviewQuestionIds;
  return (
    !!ids &&
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= 5 &&
    new Set(ids).size === ids.length &&
    !["lesson", "experiment"].includes(s.phase) &&
    Number.isInteger(s.reviewXp) &&
    s.reviewXp! >= 0 &&
    s.reviewXp! <= 25 &&
    ids.every((id) =>
      lessons.some(
        (l) =>
          s.lessonIds.includes(l.id) &&
          l.questions.some(
            (q) =>
              q.id === id && s.reviewVersions?.[id] === q.assessmentVersion,
          ),
      ),
    ) &&
    s.lessonIds.every((id) =>
      lessons
        .find((l) => l.id === id)
        ?.questions.some((q) => ids.includes(q.id)),
    )
  );
}
