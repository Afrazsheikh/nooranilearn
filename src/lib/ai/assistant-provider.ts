import { NOORANI_CHAPTERS } from "@/lib/curriculum/noorani-data";
import { DEFAULT_TAJWEED_RULES } from "@/lib/curriculum/tajweed-rules";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantReply {
  answer: string;
  citations: Array<{ title: string; sourceType: "chapter" | "tajweed_rule" }>;
  provider: string;
}

function buildCurriculumKnowledgeContext(): string {
  const ruleLines = DEFAULT_TAJWEED_RULES.map(
    (r) =>
      `- ${r.name} (${r.arabic_name}, Color: ${r.color_label}): ${r.explanation} How: ${r.how_to_pronounce} Condition: ${r.condition_summary}`
  ).join("\n");

  const chapterLines = NOORANI_CHAPTERS.map(
    (c) =>
      `- Chapter ${c.chapter_number}: ${c.title} (${c.arabic_title}) — ${c.description} Objectives: ${c.learning_objectives.join("; ")}`
  ).join("\n");

  return `APPROVED TAJWEED RULES (Hafs 'an 'Asim):\n${ruleLines}\n\nAPPROVED NOORANI QAIDA CURRICULUM:\n${chapterLines}`;
}

function retrieveCurriculumAnswer(query: string, includeUrdu: boolean): AssistantReply {
  const q = query.toLowerCase();
  const citations: AssistantReply["citations"] = [];
  const matchedSections: string[] = [];

  for (const rule of DEFAULT_TAJWEED_RULES) {
    const keywords = [rule.code, rule.name.toLowerCase(), rule.category.toLowerCase()];
    if (keywords.some((k) => q.includes(k))) {
      citations.push({ title: `${rule.name} (${rule.arabic_name})`, sourceType: "tajweed_rule" });
      matchedSections.push(
        `### ${rule.name} (${rule.arabic_name}) — Color: ${rule.color_label}\n` +
          `- **Rule:** ${rule.explanation}\n` +
          `- **When it applies:** ${rule.condition_summary}\n` +
          `- **How to pronounce:** ${rule.how_to_pronounce}\n` +
          `- **Verified examples:** ${rule.examples.map((e) => `${e.arabic} (${e.transliteration})`).join(" • ")}`
      );
    }
  }

  for (const ch of NOORANI_CHAPTERS) {
    const tokens = [
      `chapter ${ch.chapter_number}`,
      ch.title.toLowerCase(),
      ...ch.lessons.map((l) => l.title.toLowerCase()),
    ];
    const topicHit =
      tokens.some((t) => q.includes(t)) ||
      (q.includes("harakaat") || q.includes("zabar") || q.includes("zer") || q.includes("pesh")
        ? ch.chapter_number === 3
        : false) ||
      (q.includes("tanween") ? ch.chapter_number === 4 : false) ||
      (q.includes("madd") ? ch.chapter_number === 5 : false) ||
      (q.includes("sukoon") || q.includes("jazm") ? ch.chapter_number === 6 : false) ||
      (q.includes("tashdeed") || q.includes("shaddah") ? ch.chapter_number === 7 : false) ||
      (q.includes("noon sakin") ? ch.chapter_number === 8 : false) ||
      (q.includes("meem sakin") ? ch.chapter_number === 9 : false) ||
      (q.includes("letter") || q.includes("huroof") || q.includes("makhraj") ? ch.chapter_number === 1 : false);

    if (topicHit) {
      citations.push({ title: `Chapter ${ch.chapter_number}: ${ch.title}`, sourceType: "chapter" });
      const firstLesson = ch.lessons[0];
      matchedSections.push(
        `### Chapter ${ch.chapter_number}: ${ch.title} (${ch.arabic_title})\n` +
          `${ch.description}\n` +
          (firstLesson
            ? `\n**Key Guidance:** ${firstLesson.explanation}` +
              (includeUrdu && firstLesson.urdu_explanation
                ? `\n\n**Urdu Summary:** ${firstLesson.urdu_explanation}`
                : "")
            : "")
      );
    }
  }

  if (matchedSections.length === 0) {
    return {
      answer:
        "I answer exclusively from the verified Noorani Qaida curriculum and Tajweed reference material.\n\n" +
        "Try asking about:\n" +
        "- **Individual Arabic letters & Makharij** (Chapter 1)\n" +
        "- **Harakaat (Zabar, Zer, Pesh)** (Chapter 3)\n" +
        "- **Tanween, Maddah, Sukoon, or Tashdeed** (Chapters 4–7)\n" +
        "- **Noon Sakin & Tanween (Izhar, Idgham, Iqlab, Ikhfa)** or **Meem Sakin** (Chapters 8–9)\n" +
        "- **Ghunnah, Qalqalah, or Madd** color-coded Tajweed rules\n\n" +
        "_Note: If you have a question about a specific Quranic recitation detail outside these lessons, please consult a qualified Tajweed teacher._",
      citations: [],
      provider: "curriculum_grounding",
    };
  }

  return {
    answer:
      matchedSections.slice(0, 3).join("\n\n") +
      "\n\n---\n_Source: Verified Noorani Qaida Curriculum (Hafs 'an 'Asim). Always confirm nuanced recitation with a qualified teacher._",
    citations,
    provider: "curriculum_grounding",
  };
}

export async function askLearningAssistant(
  question: string,
  history: AssistantMessage[],
  includeUrdu: boolean
): Promise<AssistantReply> {
  const provider = (process.env.AI_ASSISTANT_PROVIDER ?? "curriculum_only").toLowerCase();
  const knowledge = buildCurriculumKnowledgeContext();
  const systemPrompt = [
    "You are an Islamic Arabic & Noorani Qaida learning assistant.",
    "STRICT SAFETY & ACCURACY RULES:",
    "1. Answer ONLY using the approved curriculum and Tajweed rules provided below.",
    "2. NEVER fabricate Quranic verses, Hadith, Arabic pronunciation rules, or religious rulings.",
    "3. If a question goes beyond the approved curriculum or requires scholarly judgment, clearly advise consulting a qualified Quran/Tajweed teacher.",
    includeUrdu
      ? "4. Explain clearly in simple English first, followed by a concise Urdu translation/summary."
      : "4. Explain clearly in simple, encouraging beginner-friendly English.",
    "",
    knowledge,
  ].join("\n");

  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [
              ...history.slice(-6).map((m) => ({
                role: m.role === "assistant" ? "model" : "user",
                parts: [{ text: m.content }],
              })),
              { role: "user", parts: [{ text: question }] },
            ],
            generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const fallbackMeta = retrieveCurriculumAnswer(question, includeUrdu);
          return {
            answer: text,
            citations: fallbackMeta.citations,
            provider: "gemini_curriculum_grounded",
          };
        }
      }
    } catch {
      // Fall back cleanly to deterministic curriculum retrieval
    }
  }

  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.2,
          messages: [
            { role: "system", content: systemPrompt },
            ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          const fallbackMeta = retrieveCurriculumAnswer(question, includeUrdu);
          return {
            answer: text,
            citations: fallbackMeta.citations,
            provider: "openai_curriculum_grounded",
          };
        }
      }
    } catch {
      // Fall back cleanly
    }
  }

  return retrieveCurriculumAnswer(question, includeUrdu);
}
