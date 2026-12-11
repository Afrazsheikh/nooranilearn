import type { AssessmentReportData, Chapter, ChapterStatus, StudentProgressRecord } from "@/types";

export interface ProgressionEvaluation {
  newStatus: ChapterStatus;
  shouldUnlockNext: boolean;
  reason: string;
}

/**
 * Evaluates whether a chapter should be marked completed and the next chapter unlocked.
 * Enforces safety rule: NEVER unlock a chapter based solely on an unverified / low-confidence
 * AI score or when `requires_teacher_approval` is enabled for the chapter.
 */
export function evaluateChapterProgression(
  chapter: Pick<Chapter, "passing_score" | "requires_teacher_approval" | "title">,
  report: Pick<AssessmentReportData, "overallScore" | "confidenceLevel" | "evaluationStatus">,
  teacherApproved = false
): ProgressionEvaluation {
  if (teacherApproved) {
    return {
      newStatus: "completed",
      shouldUnlockNext: true,
      reason: `Approved by qualified teacher for ${chapter.title}.`,
    };
  }

  const isReliableAiScore =
    report.overallScore !== null &&
    report.evaluationStatus === "evaluated" &&
    (report.confidenceLevel === "high" || report.confidenceLevel === "medium");

  if (!isReliableAiScore) {
    return {
      newStatus: "pending_teacher_approval",
      shouldUnlockNext: false,
      reason:
        "Recitation requires qualified teacher verification before unlocking the next chapter.",
    };
  }

  const score = report.overallScore!;
  if (score < chapter.passing_score) {
    return {
      newStatus: "needs_improvement",
      shouldUnlockNext: false,
      reason: `Score ${score}/100 is below the required ${chapter.passing_score}/100 passing mark. Practice the recommended exercises and retry anytime.`,
    };
  }

  if (chapter.requires_teacher_approval) {
    return {
      newStatus: "pending_teacher_approval",
      shouldUnlockNext: false,
      reason: `Passed automated check (${score}/100). Awaiting final teacher approval to unlock the next chapter.`,
    };
  }

  return {
    newStatus: "completed",
    shouldUnlockNext: true,
    reason: `Passed with ${score}/100 (passing threshold ${chapter.passing_score}/100). Next chapter unlocked!`,
  };
}

export function buildDefaultProgressMap(
  chapters: Chapter[],
  studentId = "demo-student"
): Record<string, StudentProgressRecord> {
  const map: Record<string, StudentProgressRecord> = {};
  chapters.forEach((ch, idx) => {
    map[ch.id] = {
      student_id: studentId,
      chapter_id: ch.id,
      status: idx === 0 ? "available" : "locked",
      best_score: 0,
      latest_score: null,
      attempts_count: 0,
      completed_lessons: 0,
      total_lessons: ch.lessons.length,
      last_lesson_id: ch.lessons[0]?.id ?? null,
      practice_minutes: 0,
      teacher_approved: false,
      unlocked_at: idx === 0 ? new Date().toISOString() : null,
      completed_at: null,
    };
  });
  return map;
}
