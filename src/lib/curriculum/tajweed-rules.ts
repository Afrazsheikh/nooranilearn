import type { TajweedRule, TajweedSegment } from "@/types";

/**
 * Default Tajweed rules following Hafs 'an 'Asim.
 * Colors and rule definitions are configurable via the Teacher/Admin dashboard
 * and stored in the `tajweed_rules` Supabase table.
 */
export const DEFAULT_TAJWEED_RULES: TajweedRule[] = [
  {
    id: "rule-ghunnah",
    code: "ghunnah",
    name: "Ghunnah",
    arabic_name: "غُنَّة",
    category: "Nasalization",
    color_hex: "#DC2626",
    color_label: "Red",
    teaching_standard: "hafs_asim",
    explanation:
      "A clear nasal resonance originating from the nasal passage (Al-Khayshoom), held for 2 counts (harakaat). Most prominent on Noon Mushaddadah (نّ) and Meem Mushaddadah (مّ).",
    how_to_pronounce:
      "Close the lips for Meem or place the tongue tip at the upper gum ridge for Noon, and let the humming resonance flow smoothly through the nose for 2 steady counts.",
    condition_summary: "Noon (نّ) or Meem (مّ) carrying Shaddah, or accompanying Idgham/Ikhfa/Iqlab.",
    examples: [
      { arabic: "إِنَّ", transliteration: "Inna", note: "Noon Mushaddadah — 2-count Ghunnah" },
      { arabic: "ثُمَّ", transliteration: "Thumma", note: "Meem Mushaddadah — 2-count Ghunnah" },
      { arabic: "عَمَّ", transliteration: "'Amma", note: "Meem Mushaddadah — 2-count Ghunnah" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-ikhfa",
    code: "ikhfa",
    name: "Ikhfa Haqiqi",
    arabic_name: "إِخْفَاء حَقِيقِي",
    category: "Noon Sakin & Tanween",
    color_hex: "#16A34A",
    color_label: "Green",
    teaching_standard: "hafs_asim",
    explanation:
      "Concealing the sound of Noon Sakinah (نْ) or Tanween (ـً ـٍ ـٌ) halfway between clear pronunciation (Izhar) and merging (Idgham), accompanied by a 2-count Ghunnah.",
    how_to_pronounce:
      "Position the tongue near the Makhraj of the upcoming letter without touching the upper gum ridge for Noon, while holding a soft 2-count nasal Ghunnah.",
    condition_summary: "Noon Sakinah or Tanween followed by any of: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك.",
    examples: [
      { arabic: "مِنْ قَبْلُ", transliteration: "Min qablu", note: "Heavy Ikhfa before Qaf" },
      { arabic: "أَنْتُمْ", transliteration: "Antum", note: "Light Ikhfa before Taa" },
      { arabic: "مِنْ تَحْتِهَا", transliteration: "Min tahtihaa", note: "Noon Sakinah before Taa" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-idgham",
    code: "idgham",
    name: "Idgham",
    arabic_name: "إِدْغَام",
    category: "Noon Sakin & Tanween",
    color_hex: "#2563EB",
    color_label: "Blue",
    teaching_standard: "hafs_asim",
    explanation:
      "Merging Noon Sakinah (نْ) or Tanween into one of the six letters of يَرْمَلُون (ي ر م ل و ن). With ي ن م و it includes a 2-count Ghunnah; with ل and ر it merges completely without Ghunnah.",
    how_to_pronounce:
      "Pass smoothly from the preceding vowel directly into the doubled following letter. Nasalize for 2 counts on ي ن م و; omit nasalization on ل and ر.",
    condition_summary: "Noon Sakinah or Tanween followed by ي، ر، م، ل، و، ن.",
    examples: [
      { arabic: "مِنْ يَقُولُ", transliteration: "May-yaqoolu", note: "Idgham with Ghunnah before Yaa" },
      { arabic: "مِنْ رَبِّهِمْ", transliteration: "Mir-rabbihim", note: "Idgham without Ghunnah before Raa" },
      { arabic: "هُدًى لِلْمُتَّقِينَ", transliteration: "Hudal-lilmuttaqeen", note: "Tanween merged into Laam" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-iqlab",
    code: "iqlab",
    name: "Iqlab",
    arabic_name: "إِقْلَاب",
    category: "Noon Sakin & Tanween",
    color_hex: "#EA580C",
    color_label: "Orange",
    teaching_standard: "hafs_asim",
    explanation:
      "Transforming Noon Sakinah (نْ) or Tanween into a concealed Meem sound with a 2-count Ghunnah whenever followed by the letter Baa (ب).",
    how_to_pronounce:
      "Let the lips meet softly without tight pressure to produce a gentle Meem sound with 2 counts of nasal resonance, then release into Baa.",
    condition_summary: "Noon Sakinah or Tanween followed by ب.",
    examples: [
      { arabic: "مِنْ بَعْدِ", transliteration: "Mim-ba'di", note: "Noon Sakinah turns into concealed Meem before Baa" },
      { arabic: "سَمِيعٌ بَصِيرٌ", transliteration: "Samee'um-baseer", note: "Tanween followed by Baa" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-madd",
    code: "madd",
    name: "Madd (Elongation)",
    arabic_name: "مَدّ",
    category: "Elongation",
    color_hex: "#9333EA",
    color_label: "Purple",
    teaching_standard: "hafs_asim",
    explanation:
      "Stretching the vowel sound through Al-Jawf (open throat and mouth cavity) using Alif after Fathah, Waw Sakinah after Dammah, or Yaa Sakinah after Kasrah.",
    how_to_pronounce:
      "Keep the sound pure and steady without nasalizing: 2 counts for Madd Asli (natural), 4–5 counts before Hamza (Muttasil/Munfasil), and 6 counts before Sukoon Lazim.",
    condition_summary: "ا preceded by Fathah, وْ preceded by Dammah, or يْ preceded by Kasrah.",
    examples: [
      { arabic: "قَالَ", transliteration: "Qaala", note: "Natural Madd Asli (2 counts)" },
      { arabic: "يَقُولُ", transliteration: "Yaqoolu", note: "Waw Maddah (2 counts)" },
      { arabic: "جَاءَ", transliteration: "Jaa'a", note: "Madd Wajib Muttasil (4–5 counts)" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-qalqalah",
    code: "qalqalah",
    name: "Qalqalah",
    arabic_name: "قَلْقَلَة",
    category: "Articulation Echo",
    color_hex: "#15803D",
    color_label: "Dark Green",
    teaching_standard: "hafs_asim",
    explanation:
      "An echoing rebound of sound produced when any of the five Qalqalah letters (ق ط ب ج د — قُطْبُ جَدٍّ) carries a Sukoon (original or due to stopping).",
    how_to_pronounce:
      "Stop the breath at the letter's Makhraj and release cleanly with a light crisp bounce, taking care not to turn it into a Fathah, Kasrah, or Dammah.",
    condition_summary: "Letters ق، ط، ب، ج، د with Sukoon (or stopped on at word end).",
    examples: [
      { arabic: "يَدْخُلُونَ", transliteration: "Yad-khuloon", note: "Minor Qalqalah on Daal inside a word" },
      { arabic: "أَحَدْ", transliteration: "Ahad", note: "Major Qalqalah on Daal at stop" },
      { arabic: "الْفَلَقْ", transliteration: "Al-Falaq", note: "Heavy Qalqalah on Qaf at stop" },
    ],
    is_active: true,
    verification_status: "verified",
  },
  {
    id: "rule-normal",
    code: "normal",
    name: "Izhar / Normal Pronunciation",
    arabic_name: "إِظْهَار / أَصْلِيّ",
    category: "Clear Articulation",
    color_hex: "#64748B",
    color_label: "Grey",
    teaching_standard: "hafs_asim",
    explanation:
      "Clear, standard pronunciation of letters from their exact Makhraj, including Izhar Halqi where Noon Sakinah or Tanween is pronounced clearly before throat letters (ء ه ع ح غ خ).",
    how_to_pronounce:
      "Touch the Makhraj cleanly and move promptly to the next sound without lingering, nasalizing, or stretching.",
    condition_summary: "Standard letters and Izhar Halqi before ء، ه، ع، ح، غ، خ.",
    examples: [
      { arabic: "مِنْ خَوْفٍ", transliteration: "Min khawfin", note: "Izhar Halqi before Khaa" },
      { arabic: "كَتَبَ", transliteration: "Kataba", note: "Crisp 1-count short vowels" },
    ],
    is_active: true,
    verification_status: "verified",
  },
];

// Arabic non-connecting letters (only join from the right, never to the following letter on the left)
const NON_JOINING_RIGHT_ONLY = new Set(["ا", "أ", "إ", "آ", "ة", "د", "ذ", "ر", "ز", "و", "ؤ", "ى"]);

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;

export function stripArabicDiacritics(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
}

function getLastBaseLetter(segment: string): string | null {
  for (let i = segment.length - 1; i >= 0; i--) {
    if (!DIACRITICS_REGEX.test(segment[i]) && segment[i] !== " ") {
      return segment[i];
    }
  }
  return null;
}

function getFirstBaseLetter(segment: string): string | null {
  for (let i = 0; i < segment.length; i++) {
    if (!DIACRITICS_REGEX.test(segment[i]) && segment[i] !== " ") {
      return segment[i];
    }
  }
  return null;
}

/**
 * Preserves Arabic cursive joining across adjacent colored spans inside a word
 * by inserting Zero-Width Joiner (\u200D) at joining boundaries when needed.
 */
export function buildJoiningSafeSegments(segments: TajweedSegment[]): Array<TajweedSegment & { renderText: string }> {
  return segments.map((seg, idx) => {
    const prev = idx > 0 ? segments[idx - 1] : null;
    const next = idx < segments.length - 1 ? segments[idx + 1] : null;

    let prefix = "";
    let suffix = "";

    if (prev && !prev.text.endsWith(" ") && !seg.text.startsWith(" ")) {
      const prevBase = getLastBaseLetter(prev.text);
      const currFirst = getFirstBaseLetter(seg.text);
      if (prevBase && currFirst && !NON_JOINING_RIGHT_ONLY.has(prevBase)) {
        prefix = "\u200D";
      }
    }

    if (next && !seg.text.endsWith(" ") && !next.text.startsWith(" ")) {
      const currLast = getLastBaseLetter(seg.text);
      const nextFirst = getFirstBaseLetter(next.text);
      if (currLast && nextFirst && !NON_JOINING_RIGHT_ONLY.has(currLast)) {
        suffix = "\u200D";
      }
    }

    return {
      ...seg,
      renderText: `${prefix}${seg.text}${suffix}`,
    };
  });
}

const IKHFA_LETTERS = new Set(["ت", "ث", "ج", "د", "ذ", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ف", "ق", "ك"]);
const IDGHAM_LETTERS = new Set(["ي", "ر", "م", "ل", "و", "ن"]);
const QALQALAH_LETTERS = new Set(["ق", "ط", "ب", "ج", "د"]);
const SHADDAH = "\u0651";
const SUKOON = "\u0652";
const FATHAH = "\u064E";
const DAMMAH = "\u064F";
const KASRAH = "\u0650";
const TANWEEN_SET = new Set(["\u064B", "\u064C", "\u064D"]);

/**
 * Word-level rule detector used when explicit teacher-verified annotations are not
 * supplied on a passage. Operates on whole words (with explicit space tokens) so
 * Arabic cursive ligatures & Harakaat always render cleanly.
 */
export function detectTajweedSegments(arabicText: string): TajweedSegment[] {
  const words = arabicText.trim().split(/\s+/).filter(Boolean);
  const segments: TajweedSegment[] = [];

  words.forEach((word, index) => {
    const nextWord = index < words.length - 1 ? words[index + 1] : "";
    const nextFirstLetter = getFirstBaseLetter(nextWord);
    const plain = stripArabicDiacritics(word);

    let ruleCode: TajweedSegment["ruleCode"] = "normal";
    let reason = "Pronounce all letters clearly from their Makharij with crisp vowel timing.";

    // 1. Check cross-word Noon Sakinah or Tanween rules
    const endsWithNoonSukoon = word.endsWith(`ن${SUKOON}`);
    const hasTanween = Array.from(word).some((ch) => TANWEEN_SET.has(ch));

    if ((endsWithNoonSukoon || hasTanween) && nextFirstLetter) {
      if (nextFirstLetter === "ب") {
        ruleCode = "iqlab";
        reason = "Noon Sakinah or Tanween followed by Baa (ب) — convert to a concealed Meem with 2-count Ghunnah.";
      } else if (IDGHAM_LETTERS.has(nextFirstLetter)) {
        ruleCode = "idgham";
        reason =
          nextFirstLetter === "ل" || nextFirstLetter === "ر"
            ? `Noon Sakinah/Tanween followed by ${nextFirstLetter} — Idgham without Ghunnah.`
            : `Noon Sakinah/Tanween followed by ${nextFirstLetter} — Idgham with 2-count Ghunnah.`;
      } else if (IKHFA_LETTERS.has(nextFirstLetter)) {
        ruleCode = "ikhfa";
        reason = `Noon Sakinah/Tanween followed by ${nextFirstLetter} — conceal the Noon sound with 2-count Ghunnah.`;
      }
    }

    // 2. Check intra-word Ikhfa / Iqlab / Ghunnah / Qalqalah / Madd
    if (ruleCode === "normal") {
      if (word.includes(`ن${SHADDAH}`) || word.includes(`م${SHADDAH}`)) {
        ruleCode = "ghunnah";
        reason = "Noon or Meem carrying Shaddah (نّ / مّ) — hold nasal Ghunnah for 2 counts.";
      } else {
        // Check intra-word نْ + following base letter
        const chars = Array.from(word);
        for (let i = 0; i < chars.length - 1; i++) {
          if (chars[i] === "ن" && chars[i + 1] === SUKOON) {
            const after = chars.slice(i + 2).find((c) => !DIACRITICS_REGEX.test(c));
            if (after === "ب") {
              ruleCode = "iqlab";
              reason = "Noon Sakinah followed by Baa (ب) inside the word — apply Iqlab.";
              break;
            }
            if (after && IKHFA_LETTERS.has(after)) {
              ruleCode = "ikhfa";
              reason = `Noon Sakinah followed by ${after} — apply Ikhfa with 2-count Ghunnah.`;
              break;
            }
          }
        }
      }
    }

    if (ruleCode === "normal") {
      const chars = Array.from(word);
      for (let i = 0; i < chars.length - 1; i++) {
        if (QALQALAH_LETTERS.has(chars[i]) && chars[i + 1] === SUKOON) {
          ruleCode = "qalqalah";
          reason = `Qalqalah letter (${chars[i]}) with Sukoon — release with a crisp echoing bounce.`;
          break;
        }
      }
    }

    if (ruleCode === "normal") {
      if (
        word.includes(`${FATHAH}ا`) ||
        word.includes(`${DAMMAH}و${SUKOON}`) ||
        word.includes(`${KASRAH}ي${SUKOON}`) ||
        word.includes("\u0670") ||
        word.includes("\u0653") ||
        plain.includes("آ")
      ) {
        ruleCode = "madd";
        reason = "Contains a Madd elongation letter — maintain steady vowel stretch for 2+ counts.";
      }
    }

    segments.push({
      text: word,
      ruleCode,
      reason,
    });

    if (index < words.length - 1) {
      segments.push({
        text: " ",
        ruleCode: "normal",
      });
    }
  });

  return segments;
}
