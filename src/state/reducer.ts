import { reduceActivity, type ActivityAction } from "../domain/activities.ts";
import {
  applyReview,
  seedLessonReview,
  selectReview,
} from "../domain/review.ts";
import { lessonById } from "../data/lessons.ts";
import {
  completeLesson,
  evaluate,
  finishDaily,
  freshProgress,
  localDay,
  makeSession,
  questionsFor,
} from "../domain/engine.ts";
import type { Answer, Progress, Session } from "../domain/model.ts";
export type Action =
  | { type: "hydrate"; value: Progress }
  | { type: "onboard"; interests: string[] }
  | { type: "theme"; theme: Progress["theme"] }
  | { type: "save" | "read"; id: string }
  | { type: "start"; ids: string[]; kind: Exclude<Session["kind"], "review"> }
  | { type: "start_review" }
  | { type: "questions" }
  | { type: "guide"; enabled: boolean }
  | ActivityAction
  | { type: "answer"; answer: Answer }
  | { type: "next" }
  | { type: "reset" };
export function reducer(state: Progress, action: Action): Progress {
  switch (action.type) {
    case "hydrate":
      return action.value;
    case "reset":
      return freshProgress();
    case "onboard":
      return { ...state, onboarded: true, interests: action.interests };
    case "guide":
      return { ...state, guideEnabled: action.enabled };
    case "theme":
      return { ...state, theme: action.theme };
    case "save":
      return {
        ...state,
        saved: state.saved.includes(action.id)
          ? state.saved.filter((x) => x !== action.id)
          : [...state.saved, action.id],
      };
    case "read":
      return { ...state, read: [...new Set([...state.read, action.id])] };
    case "start_review": {
      if (state.session && state.session.phase !== "done") return state;
      const selected = selectReview(state);
      if (!selected.length) return state;
      const lessonIds = selected.map((r) => r.lessonId);
      return {
        ...state,
        session: {
          ...makeSession(lessonIds, "review"),
          reviewQuestionIds: selected.map((r) => r.questionId),
          reviewVersions: Object.fromEntries(
            selected.map((r) => [r.questionId, r.assessmentVersion]),
          ),
          reviewXp: 0,
        },
      };
    }
    case "start": {
      // Starting another activity must never silently replace a resumable session.
      if (state.session && state.session.phase !== "done") return state;
      const ids = action.ids.filter((id) => lessonById(id));
      return ids.length
        ? { ...state, session: makeSession(ids, action.kind) }
        : state;
    }
  }
  const session = state.session;
  if (!session) return state;
  const lesson = lessonById(session.lessonIds[session.lessonIndex]);
  if (!lesson) return state;
  const questions = questionsFor(
    lesson,
    session.kind,
    session.reviewQuestionIds,
  );
  const question = questions[session.questionIndex];
  const activitySession = reduceActivity(session, action as ActivityAction);
  if (activitySession !== session)
    return { ...state, session: activitySession };
  if (
    action.type === "questions" &&
    (session.phase === "lesson" || session.phase === "experiment")
  )
    return { ...state, session: { ...session, phase: "question" } };
  if (action.type === "answer" && session.phase === "question" && question) {
    const correct = evaluate(question, action.answer);
    const reviewed =
      session.kind === "review"
        ? applyReview(state, lesson, question, correct, localDay())
        : { progress: state, xp: 0 };
    return {
      ...reviewed.progress,
      session: {
        ...session,
        ...(session.kind === "review"
          ? { reviewXp: (session.reviewXp || 0) + reviewed.xp }
          : {}),
        phase: "feedback",
        answers: {
          ...session.answers,
          [question.id]: {
            answer: action.answer,
            correct,
          },
        },
      },
    };
  }
  if (action.type === "next") {
    if (session.phase === "feedback") {
      if (session.questionIndex < questions.length - 1)
        return {
          ...state,
          session: {
            ...session,
            phase: "question",
            questionIndex: session.questionIndex + 1,
          },
        };
      const next = ["practice", "game", "review"].includes(session.kind)
        ? state
        : seedLessonReview(
            completeLesson(state, lesson.id, localDay()),
            lesson,
            localDay(),
          );
      return {
        ...next,
        session: {
          ...session,
          phase: "result",
          awardedLessonIds:
            !state.completed[lesson.id] &&
            session.kind !== "practice" &&
            session.kind !== "game" &&
            session.kind !== "review"
              ? [...session.awardedLessonIds, lesson.id]
              : session.awardedLessonIds,
        },
      };
    }
    if (session.phase === "result") {
      if (session.lessonIndex < session.lessonIds.length - 1)
        return {
          ...state,
          session: {
            ...session,
            phase: ["game", "practice", "review"].includes(session.kind)
              ? "question"
              : "lesson",
            lessonIndex: session.lessonIndex + 1,
            questionIndex: 0,
            experiment: undefined,
            fuelExperiment: undefined,
            attentionExperiment: undefined,
          },
        };
      const next =
        session.kind === "daily" ? finishDaily(state, session.day) : state;
      return { ...next, session: { ...session, phase: "done" } };
    }
  }
  return state;
}
