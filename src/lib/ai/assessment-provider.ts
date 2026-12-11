import { z } from "zod";
import type { AssessmentReportData, MissedTajweedRule, MispronouncedLetter, PronunciationGuide } from "@/types";
import { detectTajweedSegments, DEFAULT_TAJWEED_RULES, stripArabicDiacritics } from "@/lib/curriculum/tajweed-rules";

export interface AssessmentInput {
  audioBuffer: Buffer;
  mimeType: string;
  durationSeconds: number;
  expectedArabicText: string;
  transliteration?: string;
  targetRules?: string[];
  chapterId?: string | null;
  lessonId?: string | null;
  exerciseId?: string | null;
  recordingId?: string | null;
}

const ProviderResponseSchema = z.object({
  confidenceLevel: z.enum(["high", "medium", "low", "needs_teacher_review"]),
  overallScore: z.number().min(0).max(100).nullable(),
  letterPronunciationScore: z.number().min(0).max(100).nullable(),
  harakaatScore: z.number().min(0).max(100).nullable(),
  tajweedScore: z.number().min(0).max(100).nullable(),
  fluencyScore: z.number().min(0).max(100).nullable(),
  correctSegments: z.array(z.object({ text: z.string(), note: z.string().optional() })).default([]),
  incorrectWords: z
    .array(z.object({ word: z.string(), expected: z.string(), feedback: z.string() }))
    .default([]),
  mispronouncedLetters: z
    .array(
      z.object({
        letter: z.string(),
        expectedMakhraj: z.string(),
        observedIssue: z.string(),
        confidence: z.enum(["high", "medium", "needs_teacher_review"]),
      })
    )
    .default([]),
  missedTajweedRules: z
    .array(
      z.object({
        ruleCode: z.string(),
        ruleName: z.string(),
        locationText: z.string(),
        reason: z.string(),
        status: z.enum(["missed", "needs_teacher_review"]),
      })
    )
    .default([]),
  improvementAreas: z.array(z.string()).default([]),
  pronunciationGuides: z
    .array(
      z.object({
        word: z.string(),
        transliteration: z.string(),
        issue: z.string(),
        howToPronounce: z.string(),
      })
    )
    .default([]),
  recommendedPracticeNote: z.string().default(""),
  rawPayload: z.unknown().optional(),
});

export interface PronunciationAssessmentProvider {
  readonly name: string;
  assess(input: AssessmentInput): Promise<Omit<AssessmentReportData, "id" | "createdAt">>;
}

/**
 * Helper to extract structural Tajweed expectations from the Arabic text
 * so that even when a rule requires teacher verification, the student receives
 * clear guidance on what rules and Makharij are present in the passage.
 */
function buildExpectedRuleChecklist(expectedArabicText: string, targetRules: string[] = []): {
  detectedRules: MissedTajweedRule[];
  guides: PronunciationGuide[];
} {
  const segments = detectTajweedSegments(expectedArabicText);
  const detectedRules: MissedTajweedRule[] = [];
  const guides: PronunciationGuide[] = [];
  const seen = new Set<string>();

  for (const seg of segments) {
    if (seg.text.trim() === "") continue;
    if (seg.ruleCode !== "normal" || targetRules.includes(seg.ruleCode)) {
      const key = `${seg.ruleCode}:${seg.text}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const ruleDef = DEFAULT_TAJWEED_RULES.find((r) => r.code === seg.ruleCode);
      if (ruleDef) {
        detectedRules.push({
          ruleCode: ruleDef.code,
          ruleName: ruleDef.name,
          locationText: seg.text,
          reason: seg.reason || ruleDef.condition_summary,
          status: "needs_teacher_review",
        });

        guides.push({
          word: seg.text,
          transliteration: stripArabicDiacritics(seg.text),
          issue: `${ruleDef.name} verification pending teacher or phoneme engine review`,
          howToPronounce: ruleDef.how_to_pronounce,
        });
      }
    }
  }

  return { detectedRules, guides };
}

/**
 * 1. Custom Phoneme & Tajweed Microservice Provider
 * Sends audio + expected Arabic + target Tajweed rules to an external Arabic phoneme
 * analysis API (configured via PHONEME_ASSESSMENT_API_URL).
 */
class CustomPhonemeApiProvider implements PronunciationAssessmentProvider {
  readonly name = "custom_phoneme_api";

  async assess(input: AssessmentInput): Promise<Omit<AssessmentReportData, "id" | "createdAt">> {
    const endpoint = process.env.PHONEME_ASSESSMENT_API_URL;
    const apiKey = process.env.PHONEME_ASSESSMENT_API_KEY;

    if (!endpoint) {
      return new TeacherReviewQueueProvider("custom_phoneme_unconfigured").assess(input);
    }

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(input.audioBuffer)], { type: input.mimeType });
    formData.append("audio", blob, "recitation.webm");
    formData.append("expected_arabic_text", input.expectedArabicText);
    formData.append("target_rules", JSON.stringify(input.targetRules ?? []));
    formData.append("duration_seconds", String(input.durationSeconds));

    const res = await fetch(endpoint, {
      method: "POST",
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Phoneme assessment API failed with status ${res.status}`);
    }

    const json = await res.json();
    const parsed = ProviderResponseSchema.parse(json);

    const needsReview =
      parsed.confidenceLevel === "low" ||
      parsed.confidenceLevel === "needs_teacher_review" ||
      parsed.overallScore === null;

    return {
      chapterId: input.chapterId ?? null,
      lessonId: input.lessonId ?? null,
      exerciseId: input.exerciseId ?? null,
      recordingId: input.recordingId ?? null,
      expectedArabicText: input.expectedArabicText,
      providerName: this.name,
      evaluationStatus: needsReview ? "needs_teacher_review" : "evaluated",
      confidenceLevel: parsed.confidenceLevel,
      overallScore: parsed.overallScore,
      letterPronunciationScore: parsed.letterPronunciationScore,
      harakaatScore: parsed.harakaatScore,
      tajweedScore: parsed.tajweedScore,
      fluencyScore: parsed.fluencyScore,
      correctSegments: parsed.correctSegments,
      incorrectWords: parsed.incorrectWords,
      mispronouncedLetters: parsed.mispronouncedLetters,
      missedTajweedRules: parsed.missedTajweedRules,
      improvementAreas: parsed.improvementAreas,
      pronunciationGuides: parsed.pronunciationGuides,
      recommendedPracticeNote:
        parsed.recommendedPracticeNote ||
        "Review highlighted letters and repeat the lesson audio before your next attempt.",
    };
  }
}

/**
 * 2. Azure AI Speech Pronunciation Assessment Provider (ar-SA phoneme level)
 * Evaluates phoneme accuracy & fluency via Azure Speech REST API, while honestly
 * marking specialized Tajweed rules (Ghunnah, Madd count, Ikhfa, Idgham) as
 * "needs_teacher_review" because standard STT phoneme APIs do not measure Tajweed counts.
 */
class AzureSpeechPhonemeProvider implements PronunciationAssessmentProvider {
  readonly name = "azure_speech_phoneme";

  async assess(input: AssessmentInput): Promise<Omit<AssessmentReportData, "id" | "createdAt">> {
    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;

    if (!key || !region) {
      return new TeacherReviewQueueProvider("azure_speech_unconfigured").assess(input);
    }

    const pronConfig = {
      ReferenceText: input.expectedArabicText,
      GradingSystem: "HundredMark",
      Granularity: "Phoneme",
      Dimension: "Comprehensive",
      EnableMiscue: true,
    };

    const encodedConfig = Buffer.from(JSON.stringify(pronConfig)).toString("base64");
    const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=ar-SA&format=detailed`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": input.mimeType.includes("wav") ? "audio/wav" : "audio/ogg; codecs=opus",
        "Pronunciation-Assessment": encodedConfig,
      },
      body: new Uint8Array(input.audioBuffer),
    });

    if (!res.ok) {
      throw new Error(`Azure Speech Pronunciation Assessment failed (${res.status})`);
    }

    const data = (await res.json()) as {
      RecognitionStatus?: string;
      NBest?: Array<{
        PronunciationAssessment?: {
          AccuracyScore?: number;
          FluencyScore?: number;
          CompletenessScore?: number;
          PronScore?: number;
        };
        Words?: Array<{
          Word: string;
          PronunciationAssessment?: { AccuracyScore?: number; ErrorType?: string };
        }>;
      }>;
    };

    const best = data.NBest?.[0];
    const pron = best?.PronunciationAssessment;

    if (!best || !pron || pron.PronScore === undefined) {
      return new TeacherReviewQueueProvider("azure_low_confidence").assess(input);
    }

    const letterScore = Math.round(pron.AccuracyScore ?? pron.PronScore);
    const fluencyScore = Math.round(pron.FluencyScore ?? pron.PronScore);
    const harakaatScore = Math.round(
      ((pron.AccuracyScore ?? pron.PronScore) + (pron.CompletenessScore ?? pron.PronScore)) / 2
    );

    const words = best.Words ?? [];
    const correctSegments = words
      .filter((w) => (w.PronunciationAssessment?.AccuracyScore ?? 0) >= 80)
      .map((w) => ({ text: w.Word, note: "Clear phoneme articulation" }));

    const incorrectWords = words
      .filter((w) => (w.PronunciationAssessment?.AccuracyScore ?? 100) < 75)
      .map((w) => ({
        word: w.Word,
        expected: w.Word,
        feedback: `Accuracy ${Math.round(w.PronunciationAssessment?.AccuracyScore ?? 0)}/100 — practice slowly letter-by-letter.`,
      }));

    const mispronouncedLetters: MispronouncedLetter[] = incorrectWords.map((w) => ({
      letter: w.word,
      expectedMakhraj: "Verify letter Makhraj and vowel length against reference audio",
      observedIssue: w.feedback,
      confidence: "medium",
    }));

    const { detectedRules, guides } = buildExpectedRuleChecklist(
      input.expectedArabicText,
      input.targetRules
    );

    const hasTajweedTargets = detectedRules.length > 0;

    return {
      chapterId: input.chapterId ?? null,
      lessonId: input.lessonId ?? null,
      exerciseId: input.exerciseId ?? null,
      recordingId: input.recordingId ?? null,
      expectedArabicText: input.expectedArabicText,
      providerName: this.name,
      // If specialized Tajweed rules are present, flag for teacher verification rather than inventing a Tajweed score
      evaluationStatus: hasTajweedTargets ? "needs_teacher_review" : "evaluated",
      confidenceLevel: hasTajweedTargets ? "medium" : "high",
      overallScore: Math.round(pron.PronScore),
      letterPronunciationScore: letterScore,
      harakaatScore,
      tajweedScore: hasTajweedTargets ? null : Math.round(pron.PronScore),
      fluencyScore,
      correctSegments,
      incorrectWords,
      mispronouncedLetters,
      missedTajweedRules: detectedRules,
      improvementAreas: hasTajweedTargets
        ? [
            "Automated phoneme analysis evaluated letter accuracy and fluency; Tajweed rules (Ghunnah, Madd counts, Ikhfa/Idgham) are queued for qualified teacher review.",
          ]
        : incorrectWords.length > 0
          ? ["Focus on crisp Makharij and consistent 1-count Harakaat on flagged words."]
          : ["Strong phoneme articulation! Continue reinforcing fluency."],
      pronunciationGuides: guides,
      recommendedPracticeNote:
        incorrectWords.length > 0
          ? "Replay the reference audio for the flagged words and record another attempt."
          : "Proceed to the next lesson exercise or await teacher verification where required.",
    };
  }
}

/**
 * 3. Qualified Teacher Review Queue Provider
 * Used when no automated phoneme-level AI provider is configured or when audio
 * confidence is insufficient. Never fabricates scores; queues the recording
 * securely and highlights exact Tajweed & Makharij checkpoints for review.
 */
class TeacherReviewQueueProvider implements PronunciationAssessmentProvider {
  readonly name: string;

  constructor(reasonCode = "teacher_review_queue") {
    this.name = reasonCode;
  }

  async assess(input: AssessmentInput): Promise<Omit<AssessmentReportData, "id" | "createdAt">> {
    const { detectedRules, guides } = buildExpectedRuleChecklist(
      input.expectedArabicText,
      input.targetRules
    );

    return {
      chapterId: input.chapterId ?? null,
      lessonId: input.lessonId ?? null,
      exerciseId: input.exerciseId ?? null,
      recordingId: input.recordingId ?? null,
      expectedArabicText: input.expectedArabicText,
      providerName: this.name,
      evaluationStatus: "needs_teacher_review",
      confidenceLevel: "needs_teacher_review",
      overallScore: null,
      letterPronunciationScore: null,
      harakaatScore: null,
      tajweedScore: null,
      fluencyScore: null,
      correctSegments: [],
      incorrectWords: [],
      mispronouncedLetters: [],
      missedTajweedRules: detectedRules,
      improvementAreas: [
        "Your recitation audio was saved securely and queued for qualified Quran/Tajweed teacher review.",
        "Phoneme-level Makharij and Tajweed durations (Ghunnah, Madd, Ikhfa, Idgham) are never guessed when automated phoneme telemetry is unavailable.",
      ],
      pronunciationGuides: guides,
      recommendedPracticeNote:
        "While awaiting teacher feedback, compare your recording playback side-by-side with the teacher reference audio.",
    };
  }
}

export function getPronunciationAssessmentProvider(): PronunciationAssessmentProvider {
  const configured = (process.env.AI_ASSESSMENT_PROVIDER ?? "teacher_review").toLowerCase();

  if (configured === "custom_phoneme" && process.env.PHONEME_ASSESSMENT_API_URL) {
    return new CustomPhonemeApiProvider();
  }

  if (configured === "azure_speech" && process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION) {
    return new AzureSpeechPhonemeProvider();
  }

  return new TeacherReviewQueueProvider("teacher_review_required");
}
