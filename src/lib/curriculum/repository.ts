import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { NOORANI_CHAPTERS } from "./noorani-data";
import { DEFAULT_TAJWEED_RULES } from "./tajweed-rules";
import { buildDefaultProgressMap } from "@/lib/progression/engine";
import type {
  AchievementItem,
  AssessmentReportData,
  Chapter,
  StudentProgressRecord,
  TajweedRule,
  UserProfile,
} from "@/types";

export async function getChaptersWithContent(): Promise<Chapter[]> {
  if (!isSupabaseConfigured()) {
    return NOORANI_CHAPTERS;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return NOORANI_CHAPTERS;

    const [{ data: chapters }, { data: lessons }, { data: exercises }] = await Promise.all([
      supabase.from("chapters").select("*").order("chapter_number", { ascending: true }),
      supabase.from("lessons").select("*").order("lesson_order", { ascending: true }),
      supabase.from("exercises").select("*").order("exercise_order", { ascending: true }),
    ]);

    if (!chapters || chapters.length === 0) {
      return NOORANI_CHAPTERS;
    }

    return chapters.map((ch) => {
      const fallback = NOORANI_CHAPTERS.find((f) => f.chapter_number === ch.chapter_number);
      const chLessons = (lessons ?? []).filter((l) => l.chapter_id === ch.id);
      const chExercises = (exercises ?? []).filter((e) => e.chapter_id === ch.id);

      return {
        id: ch.id,
        course_id: ch.course_id,
        chapter_number: ch.chapter_number,
        slug: ch.slug,
        title: ch.title,
        arabic_title: ch.arabic_title,
        subtitle: ch.subtitle ?? "",
        description: ch.description,
        learning_objectives: Array.isArray(ch.learning_objectives) ? ch.learning_objectives : [],
        passing_score: ch.passing_score ?? 80,
        requires_teacher_approval: Boolean(ch.requires_teacher_approval),
        estimated_minutes: ch.estimated_minutes ?? 25,
        verification_status: ch.verification_status ?? "verified",
        is_published: Boolean(ch.is_published),
        lessons: chLessons.length > 0 ? chLessons : (fallback?.lessons ?? []),
        exercises: chExercises.length > 0 ? chExercises : (fallback?.exercises ?? []),
      };
    });
  } catch {
    return NOORANI_CHAPTERS;
  }
}

export async function getTajweedRules(): Promise<TajweedRule[]> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_TAJWEED_RULES;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEFAULT_TAJWEED_RULES;

    const { data } = await supabase
      .from("tajweed_rules")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (!data || data.length === 0) {
      return DEFAULT_TAJWEED_RULES;
    }

    return data as TajweedRule[];
  } catch {
    return DEFAULT_TAJWEED_RULES;
  }
}

export interface StudentContextData {
  isAuthenticated: boolean;
  isSupabaseReady: boolean;
  profile: UserProfile;
  chapters: Chapter[];
  progressMap: Record<string, StudentProgressRecord>;
  assessments: AssessmentReportData[];
  achievements: AchievementItem[];
}

const GUEST_PROFILE: UserProfile = {
  id: "guest-preview",
  email: "student@example.com",
  full_name: "Guest Learner",
  role: "student",
  preferred_language: "en",
  tajweed_standard: "hafs_asim",
  current_level: "Beginner — Noorani Qaida",
  daily_goal_minutes: 15,
  daily_streak: 0,
  longest_streak: 0,
  total_practice_minutes: 0,
};

export async function getCurrentStudentContext(): Promise<StudentContextData> {
  const chapters = await getChaptersWithContent();
  const isSupabaseReady = isSupabaseConfigured();

  if (!isSupabaseReady) {
    return {
      isAuthenticated: false,
      isSupabaseReady: false,
      profile: GUEST_PROFILE,
      chapters,
      progressMap: buildDefaultProgressMap(chapters, GUEST_PROFILE.id),
      assessments: [],
      achievements: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      isAuthenticated: false,
      isSupabaseReady: false,
      profile: GUEST_PROFILE,
      chapters,
      progressMap: buildDefaultProgressMap(chapters, GUEST_PROFILE.id),
      assessments: [],
      achievements: [],
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isAuthenticated: false,
      isSupabaseReady: true,
      profile: GUEST_PROFILE,
      chapters,
      progressMap: buildDefaultProgressMap(chapters, GUEST_PROFILE.id),
      assessments: [],
      achievements: [],
    };
  }

  const [{ data: profileRow }, { data: progressRows }, { data: assessmentRows }, { data: achievementRows }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("student_progress").select("*").eq("student_id", user.id),
      supabase
        .from("assessment_results")
        .select("*")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })
        .limit(25),
      supabase
        .from("achievements")
        .select("*")
        .or(`student_id.eq.${user.id},student_id.is.null`)
        .order("created_at", { ascending: true }),
    ]);

  const profile: UserProfile = profileRow
    ? (profileRow as UserProfile)
    : {
        ...GUEST_PROFILE,
        id: user.id,
        email: user.email ?? "",
        full_name: (user.user_metadata?.full_name as string) || "Student",
      };

  const progressMap = buildDefaultProgressMap(chapters, user.id);
  for (const row of progressRows ?? []) {
    progressMap[row.chapter_id] = row as StudentProgressRecord;
  }

  const assessments: AssessmentReportData[] = (assessmentRows ?? []).map((row) => ({
    id: row.id,
    studentId: row.student_id,
    chapterId: row.chapter_id,
    lessonId: row.lesson_id,
    exerciseId: row.exercise_id,
    recordingId: row.recording_id,
    expectedArabicText: row.expected_arabic_text,
    providerName: row.provider_name,
    evaluationStatus: row.evaluation_status,
    confidenceLevel: row.confidence_level,
    overallScore: row.overall_score,
    letterPronunciationScore: row.letter_pronunciation_score,
    harakaatScore: row.harakaat_score,
    tajweedScore: row.tajweed_score,
    fluencyScore: row.fluency_score,
    correctSegments: row.correct_segments ?? [],
    incorrectWords: row.incorrect_words ?? [],
    mispronouncedLetters: row.mispronounced_letters ?? [],
    missedTajweedRules: row.missed_tajweed_rules ?? [],
    improvementAreas: row.improvement_areas ?? [],
    pronunciationGuides: row.pronunciation_guides ?? [],
    recommendedExerciseId: row.recommended_exercise_id,
    recommendedPracticeNote: row.recommended_practice_note ?? "",
    createdAt: row.created_at,
  }));

  // Deduplicate template achievements against student's earned ones
  const earnedByCode = new Map<string, AchievementItem>();
  const templates: AchievementItem[] = [];
  for (const row of achievementRows ?? []) {
    if (row.student_id === user.id) {
      earnedByCode.set(row.code, row as AchievementItem);
    } else {
      templates.push(row as AchievementItem);
    }
  }

  const achievements: AchievementItem[] = templates.map((tpl) => earnedByCode.get(tpl.code) ?? tpl);

  return {
    isAuthenticated: true,
    isSupabaseReady: true,
    profile,
    chapters,
    progressMap,
    assessments,
    achievements,
  };
}
