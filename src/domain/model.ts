export type Question = {
  id: string;
  assessmentVersion: string;
  prompt: string;
  explanation: string;
  source: string;
} & (
  | {
      type: "choice" | "image";
      options: { id: string; text: string }[];
      answer: string;
      image?: "fuel";
      alternative?: string;
    }
  | { type: "boolean"; answer: boolean }
  | { type: "number"; min: number; max: number; unit: string }
);
export interface Lesson {
  id: string;
  articleId: string;
  title: string;
  subtitle: string;
  category: string;
  minutes: number;
  cover: "ocean" | "fuel" | "space" | "brain";
  short: string[];
  paragraphs: string[];
  takeaway: string;
  source: string;
  questions: Question[];
}
export type Answer = string | boolean | number | null;
export type Feedback = { answer: Answer; correct: boolean | null };
export interface Session {
  id: string;
  day: string;
  lessonIds: string[];
  lessonIndex: number;
  questionIndex: number;
  phase: "lesson" | "experiment" | "question" | "feedback" | "result" | "done";
  experiment?: { depth: number; prediction: "red" | "blue" | "equal" | null };
  fuelExperiment?: { level: 0 | 1; prediction: "pressure" | "litres" | null };
  attentionExperiment?: {
    stage: "ready" | "observe" | "predict" | "reveal";
    mode: "visual" | "text";
    answer: string | null;
  };
  reviewQuestionIds?: string[];
  reviewVersions?: Record<string, string>;
  reviewXp?: number;
  answers: Record<string, Feedback>;
  kind: "daily" | "single" | "practice" | "game" | "review";
  awardedLessonIds: string[];
}
export interface ReviewItem {
  questionId: string;
  lessonId: string;
  assessmentVersion: string;
  stage: number;
  due: string;
  lapses: number;
  lastReviewedOn?: string;
}
export interface Progress {
  version: 1;
  onboarded: boolean;
  interests: string[];
  theme: "system" | "dark" | "light";
  guideEnabled?: boolean;
  saved: string[];
  read: string[];
  completed: Record<string, string>;
  days: string[];
  awards: Record<string, number>;
  review?: Record<string, ReviewItem>;
  session: Session | null;
}
export const initialProgress: Progress = {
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
