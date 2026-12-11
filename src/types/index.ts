export type UserRole = "student" | "teacher" | "admin";

export type ChapterStatus =
  | "locked"
  | "available"
  | "in_progress"
  | "needs_improvement"
  | "pending_teacher_approval"
  | "completed";

export type VerificationStatus = "draft" | "pending_review" | "verified";

export type TajweedRuleCode =
  | "ghunnah"
  | "ikhfa"
  | "idgham"
  | "iqlab"
  | "madd"
  | "qalqalah"
  | "normal";

export interface TajweedRule {
  id: string;
  code: string;
  name: string;
  arabic_name: string;
  category: string;
  color_hex: string;
  color_label: string;
  teaching_standard: string;
  explanation: string;
  how_to_pronounce: string;
  condition_summary: string;
  examples: Array<{
    arabic: string;
    transliteration: string;
    note: string;
    audioUrl?: string;
  }>;
  audio_example_url?: string | null;
  is_active: boolean;
  verification_status: VerificationStatus;
}

export interface ArabicExampleItem {
  arabic: string;
  name: string;
  transliteration: string;
  makhraj?: string;
  tajweedNote?: string;
  ruleCode?: TajweedRuleCode;
  audioUrl?: string;
}

export interface TajweedSegment {
  text: string;
  ruleCode: TajweedRuleCode | string;
  reason?: string;
  highlightNote?: string;
}

export interface Lesson {
  id: string;
  chapter_id: string;
  lesson_order: number;
  title: string;
  arabic_title: string;
  explanation: string;
  urdu_explanation?: string | null;
  arabic_examples: ArabicExampleItem[];
  transliteration: string;
  reference_audio_url?: string | null;
  tajweed_focus: string[];
  verification_status: VerificationStatus;
}

export interface Exercise {
  id: string;
  chapter_id: string;
  lesson_id?: string | null;
  exercise_order: number;
  exercise_type: "listen_repeat" | "reading_practice" | "tajweed_identify" | "chapter_test";
  prompt: string;
  arabic_text: string;
  transliteration: string;
  tajweed_annotations?: TajweedSegment[];
  reference_audio_url?: string | null;
  target_rules: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  is_chapter_test: boolean;
}

export interface Chapter {
  id: string;
  course_id: string;
  chapter_number: number;
  slug: string;
  title: string;
  arabic_title: string;
  subtitle: string;
  description: string;
  learning_objectives: string[];
  passing_score: number;
  requires_teacher_approval: boolean;
  estimated_minutes: number;
  verification_status: VerificationStatus;
  is_published: boolean;
  lessons: Lesson[];
  exercises: Exercise[];
}

export interface StudentProgressRecord {
  id?: string;
  student_id: string;
  chapter_id: string;
  status: ChapterStatus;
  best_score: number;
  latest_score: number | null;
  attempts_count: number;
  completed_lessons: number;
  total_lessons: number;
  last_lesson_id: string | null;
  practice_minutes: number;
  teacher_approved: boolean;
  approved_by?: string | null;
  approved_at?: string | null;
  unlocked_at?: string | null;
  completed_at?: string | null;
}

export interface PronunciationGuide {
  word: string;
  transliteration: string;
  issue: string;
  howToPronounce: string;
}

export interface MispronouncedLetter {
  letter: string;
  expectedMakhraj: string;
  observedIssue: string;
  confidence: "high" | "medium" | "needs_teacher_review";
}

export interface MissedTajweedRule {
  ruleCode: string;
  ruleName: string;
  locationText: string;
  reason: string;
  status: "missed" | "needs_teacher_review";
}

export interface AssessmentReportData {
  id: string;
  studentId?: string;
  chapterId?: string | null;
  lessonId?: string | null;
  exerciseId?: string | null;
  recordingId?: string | null;
  expectedArabicText: string;
  providerName: string;
  evaluationStatus: "evaluated" | "needs_teacher_review" | "teacher_reviewed";
  confidenceLevel: "high" | "medium" | "low" | "needs_teacher_review";
  overallScore: number | null;
  letterPronunciationScore: number | null;
  harakaatScore: number | null;
  tajweedScore: number | null;
  fluencyScore: number | null;
  correctSegments: Array<{ text: string; note?: string }>;
  incorrectWords: Array<{ word: string; expected: string; feedback: string }>;
  mispronouncedLetters: MispronouncedLetter[];
  missedTajweedRules: MissedTajweedRule[];
  improvementAreas: string[];
  pronunciationGuides: PronunciationGuide[];
  recommendedExerciseId?: string | null;
  recommendedPracticeNote: string;
  teacherFeedback?: string | null;
  teacherOverrideScore?: number | null;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  role: UserRole;
  preferred_language: "en" | "ur" | "ar";
  tajweed_standard: string;
  current_level: string;
  daily_goal_minutes: number;
  daily_streak: number;
  longest_streak: number;
  last_practice_date?: string | null;
  total_practice_minutes: number;
}

export interface AchievementItem {
  id: string;
  code: string;
  title: string;
  description: string;
  badge_type: "milestone" | "streak" | "accuracy" | "tajweed" | "certificate";
  icon_name: string;
  earned_at: string | null;
  certificate_code?: string | null;
}
