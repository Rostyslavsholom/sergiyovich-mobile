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
  | { type: "start"; ids: string[]; kind: Session["kind"] }
  | { type: "questions" }
  | { type: "guide"; enabled: boolean }
  | { type: "experiment" }
  | {
      type: "experiment_change";
      depth: number;
      prediction: "red" | "blue" | "equal" | null;
    }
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
  const questions = questionsFor(lesson, session.kind);
  const question = questions[session.questionIndex];
  if (
    action.type === "experiment" &&
    session.phase === "lesson" &&
    lesson.id === "lesson-ocean-blue"
  )
    return {
      ...state,
      session: {
        ...session,
        phase: "experiment",
        experiment: session.experiment || { depth: 0, prediction: null },
      },
    };
  if (
    action.type === "experiment_change" &&
    session.phase === "experiment" &&
    lesson.id === "lesson-ocean-blue" &&
    Number.isInteger(action.depth) &&
    action.depth >= 0 &&
    action.depth <= 3 &&
    ["red", "blue", "equal", null].includes(action.prediction)
  )
    return {
      ...state,
      session: {
        ...session,
        experiment: { depth: action.depth, prediction: action.prediction },
      },
    };
  if (
    action.type === "questions" &&
    (session.phase === "lesson" || session.phase === "experiment")
  )
    return { ...state, session: { ...session, phase: "question" } };
  if (action.type === "answer" && session.phase === "question" && question) {
    return {
      ...state,
      session: {
        ...session,
        phase: "feedback",
        answers: {
          ...session.answers,
          [question.id]: {
            answer: action.answer,
            correct: evaluate(question, action.answer),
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
      const next =
        session.kind === "practice" || session.kind === "game"
          ? state
          : completeLesson(state, lesson.id, localDay());
      return {
        ...next,
        session: {
          ...session,
          phase: "result",
          awardedLessonIds:
            !state.completed[lesson.id] &&
            session.kind !== "practice" &&
            session.kind !== "game"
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
            phase:
              session.kind === "game" || session.kind === "practice"
                ? "question"
                : "lesson",
            lessonIndex: session.lessonIndex + 1,
            questionIndex: 0,
            experiment: undefined,
          },
        };
      const next =
        session.kind === "daily" ? finishDaily(state, session.day) : state;
      return { ...next, session: { ...session, phase: "done" } };
    }
  }
  return state;
}
