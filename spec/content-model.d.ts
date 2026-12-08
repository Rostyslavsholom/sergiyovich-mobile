/** Sprint 0 contract proposal. No runtime implementation or network validation. */
export type StableId = string;
export type ContentVersion = string;
export type ReleaseId = string;
export type ISODate = string;
export type ISOInstant = string;

export interface SourceReference {
  id: StableId;
  title: string;
  url: string; // public HTTPS, checked by editor
  checkedAt: ISODate;
  locator?: string; // section/page supporting the claim
}
export interface Asset {
  id: StableId;
  url: string; // approved public origin, immutable hashed file
  sha256: string;
  bytes: number;
  mime: 'image/webp' | 'image/png' | 'image/jpeg';
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit: string;
  rightsApproved: true;
  mobileReuseApproved: true;
  generated: boolean;
}
export type Inline =
  | { type: 'text'; text: string; emphasis?: 'strong' | 'em' }
  | { type: 'source'; sourceId: StableId; label: string };
export type Block =
  | { id: StableId; type: 'paragraph'; content: Inline[] }
  | { id: StableId; type: 'heading'; level: 2 | 3; text: string }
  | { id: StableId; type: 'list'; ordered: boolean; items: Inline[][] }
  | { id: StableId; type: 'image'; assetId: StableId }
  | { id: StableId; type: 'diagram'; diagramId: 'light-path-v1' | 'comparison-v1'; data: Record<string, string | number | string[]>; textAlternative: string };

export interface Versioned {
  id: StableId;
  contentVersion: ContentVersion;
}
export interface EditorialApproval {
  factCheckStatus: 'verified';
  editorApproved: true;
  approvedAt: ISOInstant;
}
export interface Article extends Versioned {
  slug: string;
  locale: 'uk-UA';
  title: string;
  description: string;
  categoryId: StableId;
  tags: string[];
  coverAssetId: StableId;
  blocks: Block[];
  sourceReferences: SourceReference[];
  assets: Asset[];
  publishedAt: ISODate;
  updatedAt?: ISODate;
  editorial: EditorialApproval;
}
export interface ContentRef {
  id: StableId;
  contentVersion: ContentVersion;
}
export interface Lesson extends Versioned {
  article: ContentRef;
  title: string;
  difficulty: 1 | 2 | 3;
  objectives: string[];
  estimatedMinutes: number;
  blocks: Block[];
  assetIds: StableId[]; // resolved in linked article.assets
  questionIds: StableId[];
  editorial: EditorialApproval;
}
export interface QuestionBase extends Versioned {
  article: ContentRef;
  lesson: ContentRef;
  assessmentVersion: string; // bump if meaning/answer changes
  prompt: string;
  explanation: Block[];
  sourceIds: StableId[]; // linked article.sourceReferences
  difficulty: 1 | 2 | 3;
  editorial: EditorialApproval;
}
export interface Option { id: StableId; text: string }
export type Question = QuestionBase & (
  | { type: 'multiple_choice'; options: Option[]; correctOptionId: StableId }
  | { type: 'true_false'; correctAnswer: boolean }
  | { type: 'numeric_guess'; unit: string; acceptedMin: number; acceptedMax: number; referenceValue: number; decimalPlaces: number }
  | { type: 'image_identification'; assetId: StableId; options: Option[]; correctOptionId: StableId; accessibleAlternativeQuestionId: StableId }
);
export interface Category extends Versioned {
  title: string;
  description: string;
  iconKey: string; // local allowlist, no remote code
  order: number;
}
export interface LearningPath extends Versioned {
  title: string;
  description: string;
  difficulty: 1 | 2 | 3;
  objectives: string[];
  lessons: ContentRef[]; // ordered, no cycles
  checkpoints: { afterLessonId: StableId; questions: ContentRef[] }[];
  finalAssessment: ContentRef[]; // questions from lessons above
  editorial: EditorialApproval;
}
export type Answer =
  | { kind: 'option'; optionId: StableId }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'number'; value: number; unit: string }
  | { kind: 'skip' };
export interface Attempt {
  id: StableId;
  question: ContentRef;
  assessmentVersion: string;
  answer: Answer;
  correct: boolean | null; // null for skip, never fabricated
  answeredAt: ISOInstant;
  source: 'lesson' | 'review' | 'game' | 'checkpoint' | 'final';
  explanationSeen: boolean;
}
export interface DailySession {
  id: StableId; // local UUID
  localDate: ISODate;
  timezone: string; // IANA zone at creation
  releaseId: ReleaseId;
  algorithmVersion: string;
  state: 'in_progress' | 'completed' | 'archived';
  steps: { lesson: ContentRef; questions: ContentRef[]; state: 'not_started' | 'in_progress' | 'completed' }[];
  cursor: { stepIndex: number; phase: 'lesson' | 'question' | 'explanation' | 'result'; questionIndex?: number };
  attempts: Attempt[];
  startedAt: ISOInstant;
  updatedAt: ISOInstant;
  completedAt?: ISOInstant;
}
export interface ReviewSchedule {
  questionId: StableId;
  assessmentVersion: string;
  stage: 0 | 1 | 2 | 3 | 4;
  dueLocalDate: ISODate;
  lastAttemptAt?: ISOInstant;
  lapses: number;
  status: 'active' | 'suspended' | 'retired';
}
export interface Achievement extends Versioned {
  title: string;
  description: string;
  iconKey: string;
  rule:
    | { kind: 'unique_lessons'; threshold: number }
    | { kind: 'learning_days'; threshold: number }
    | { kind: 'completed_paths'; threshold: number }
    | { kind: 'review_days'; threshold: number };
}
export interface UserProgress {
  localProfileId: StableId; // random local only, no account identity
  schemaVersion: number;
  bookmarks: StableId[];
  articleReadAt: Record<StableId, ISOInstant>;
  lessonCompletions: { lessonId: StableId; firstCompletedAt: ISOInstant; contentVersion: ContentVersion }[];
  pathProgress: { path: ContentRef; completedLessonIds: StableId[]; finalCompletedAt?: ISOInstant; finalScore?: number }[];
  xpLedger: { awardKey: string; amount: number; awardedAt: ISOInstant }[];
  learningDates: ISODate[];
  achievementAwards: { achievementId: StableId; earnedAt: ISOInstant }[];
  reviews: ReviewSchedule[];
  interests: StableId[];
  dailyTargetMinutes: 5 | 10 | 15;
  theme: 'system' | 'dark' | 'light';
}
export interface DailyPolicy extends Versioned {
  algorithmVersion: string;
  defaultStoryCount: 3;
  maxStoryCount: 5;
  minQuestions: 5;
  maxQuestions: 10;
  editorialPriorityLessonIds: StableId[];
}
export interface ResourceDescriptor {
  url: string;
  sha256: string;
  bytes: number;
  itemCount: number;
}
export interface ArticleIndexItem {
  id: StableId;
  contentVersion: ContentVersion;
  slug: string;
  title: string;
  description: string;
  categoryId: StableId;
  tags: string[];
  cover: Asset;
  detail: Omit<ResourceDescriptor, 'itemCount'>;
}
export interface ResourceEnvelope<T> {
  apiVersion: 1;
  schemaVersion: 1;
  releaseId: ReleaseId;
  items: T[];
}
export interface Manifest {
  apiVersion: 1;
  schemaVersion: 1;
  releaseId: ReleaseId;
  generatedAt: ISOInstant;
  minSupportedAppVersion: string;
  resources: Record<'articles' | 'lessons' | 'categories' | 'questions' | 'learningPaths' | 'daily' | 'achievements', ResourceDescriptor>;
  tombstones: { entity: 'article' | 'lesson' | 'question' | 'path'; id: StableId; reason: 'retired' | 'correction' | 'rights'; effectiveAt: ISOInstant }[];
}
