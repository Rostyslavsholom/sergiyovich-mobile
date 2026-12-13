import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { lessons, lessonById } from "../data/lessons";
import { freshProgress, restoreProgress, questionsFor } from "../domain/engine";
import { reducer, type Action } from "./reducer";
import type { Answer, Progress, Session } from "../domain/model";
import * as storage from "../storage/persistence";

type Store = {
  progress: Progress;
  dispatch: React.Dispatch<Action>;
  ready: boolean;
  error: string | null;
  retry: () => void;
  recovery: boolean;
};
const Context = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [progress, dispatch] = useReducer(reducer, undefined, freshProgress);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(false);
  const queue = useRef(Promise.resolve());
  const latest = useRef(progress);
  latest.current = progress;
  const persist = (p: Progress) => {
    queue.current = queue.current
      .catch(() => {})
      .then(() => storage.write(JSON.stringify(p)))
      .then(() => setError(null))
      .catch(() =>
        setError(
          "Не вдалося зберегти зміни. Перевірте вільне місце й повторіть спробу.",
        ),
      );
  };
  useEffect(() => {
    let alive = true;
    storage
      .read()
      .then((raw) => {
        const value = restoreProgress(raw);
        if (
          value.session &&
          value.session.lessonIds.some(
            (id) => !lessons.some((x) => x.id === id),
          )
        )
          throw new Error("Невідома версія уроків");
        if (value.session) {
          const session = value.session;
          const current = lessonById(session.lessonIds[session.lessonIndex])!;
          const questions = questionsFor(
            current,
            session.kind,
            session.reviewQuestionIds,
          );
          if (
            session.questionIndex >= questions.length ||
            (session.phase === "feedback" &&
              !session.answers[questions[session.questionIndex].id])
          )
            throw new Error("Некоректний крок сесії");
        }
        if (alive) {
          dispatch({ type: "hydrate", value });
          setReady(true);
        }
      })
      .catch(() => {
        if (alive) {
          setRecovery(true);
          setError(
            "Не вдалося відкрити збережений прогрес. Його не перезаписано. Спробуйте перезавантажити застосунок або явно скиньте дані.",
          );
        }
      });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (ready) persist(progress);
  }, [progress, ready]);
  const send: React.Dispatch<Action> = (action) => {
    if (action.type === "reset") {
      setRecovery(false);
      setReady(true);
    }
    dispatch(action);
  };
  return (
    <Context.Provider
      value={{
        progress,
        dispatch: send,
        ready,
        error,
        recovery,
        retry: () => persist(latest.current),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("StoreProvider missing");
  return value;
}
