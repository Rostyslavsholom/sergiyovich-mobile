import type { Session } from "./model.ts";
export type ActivityAction =
  | { type: "experiment" }
  | {
      type: "experiment_change";
      depth: number;
      prediction: "red" | "blue" | "equal" | null;
    }
  | {
      type: "fuel_change";
      level: 0 | 1;
      prediction: "pressure" | "litres" | null;
    }
  | { type: "attention_start"; mode: "visual" | "text" }
  | { type: "attention_hide" }
  | { type: "attention_answer"; answer: string }
  | { type: "attention_reveal" };
export const hasActivity = (id: string) =>
  ["lesson-ocean-blue", "lesson-fuel-nozzle", "lesson-attention"].includes(id);
const attentionAnswers = (mode: string) =>
  mode === "visual" ? ["3", "4", "5", "unsure"] : ["all", "miss", "unsure"];
export function reduceActivity(s: Session, a: ActivityAction): Session {
  const id = s.lessonIds[s.lessonIndex];
  if (!["daily", "single"].includes(s.kind)) return s;
  if (a.type === "experiment" && s.phase === "lesson" && hasActivity(id))
    return {
      ...s,
      phase: "experiment",
      ...(id === "lesson-ocean-blue"
        ? { experiment: s.experiment || { depth: 0, prediction: null } }
        : id === "lesson-fuel-nozzle"
          ? {
              fuelExperiment: s.fuelExperiment || {
                level: 0,
                prediction: null,
              },
            }
          : {
              attentionExperiment: s.attentionExperiment || {
                stage: "ready",
                mode: "visual",
                answer: null,
              },
            }),
    };
  if (s.phase !== "experiment") return s;
  if (
    id === "lesson-ocean-blue" &&
    a.type === "experiment_change" &&
    Number.isInteger(a.depth) &&
    a.depth >= 0 &&
    a.depth <= 3 &&
    ["red", "blue", "equal", null].includes(a.prediction)
  )
    return { ...s, experiment: { depth: a.depth, prediction: a.prediction } };
  if (
    id === "lesson-fuel-nozzle" &&
    a.type === "fuel_change" &&
    [0, 1].includes(a.level) &&
    ["pressure", "litres", null].includes(a.prediction)
  )
    return {
      ...s,
      fuelExperiment: { level: a.level, prediction: a.prediction },
    };
  const e = s.attentionExperiment;
  if (id !== "lesson-attention" || !e) return s;
  if (
    a.type === "attention_start" &&
    e.stage === "ready" &&
    ["visual", "text"].includes(a.mode)
  )
    return {
      ...s,
      attentionExperiment: { stage: "observe", mode: a.mode, answer: null },
    };
  if (a.type === "attention_hide" && e.stage === "observe")
    return { ...s, attentionExperiment: { ...e, stage: "predict" } };
  if (
    a.type === "attention_answer" &&
    e.stage === "predict" &&
    attentionAnswers(e.mode).includes(a.answer)
  )
    return { ...s, attentionExperiment: { ...e, answer: a.answer } };
  if (
    a.type === "attention_reveal" &&
    e.stage === "predict" &&
    e.answer !== null
  )
    return { ...s, attentionExperiment: { ...e, stage: "reveal" } };
  return s;
}
export function validActivities(s: Session): boolean {
  const w = s.experiment,
    f = s.fuelExperiment,
    a = s.attentionExperiment;
  if (
    w !== undefined &&
    (!w ||
      !Number.isInteger(w.depth) ||
      w.depth < 0 ||
      w.depth > 3 ||
      !["red", "blue", "equal", null].includes(w.prediction))
  )
    return false;
  if (
    f !== undefined &&
    (!f ||
      ![0, 1].includes(f.level) ||
      !["pressure", "litres", null].includes(f.prediction))
  )
    return false;
  if (
    a !== undefined &&
    (!a ||
      !["ready", "observe", "predict", "reveal"].includes(a.stage) ||
      !["visual", "text"].includes(a.mode) ||
      (a.answer !== null && !attentionAnswers(a.mode).includes(a.answer)) ||
      (["ready", "observe"].includes(a.stage) && a.answer !== null) ||
      (a.stage === "reveal" && a.answer === null))
  )
    return false;
  if (s.phase !== "experiment") return true;
  if (!["daily", "single"].includes(s.kind)) return false;
  const id = s.lessonIds[s.lessonIndex];
  return id === "lesson-ocean-blue"
    ? !!w
    : id === "lesson-fuel-nozzle"
      ? !!f
      : id === "lesson-attention"
        ? !!a
        : false;
}
