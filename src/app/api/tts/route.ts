import { NextResponse } from "next/server";

const LETTER_NAME_ARABIC: Record<string, string> = {
  ا: "أَلِف",
  أ: "أَلِف",
  ب: "بَاء",
  ت: "تَاء",
  ث: "ثَاء",
  ج: "جِيم",
  ح: "حَاء",
  خ: "خَاء",
  د: "دَال",
  ذ: "ذَال",
  ر: "رَاء",
  ز: "زَاي",
  س: "سِين",
  ش: "شِين",
  ص: "صَاد",
  ض: "ضَاد",
  ط: "طَاء",
  ظ: "ظَاء",
  ع: "عَيْن",
  غ: "غَيْن",
  ف: "فَاء",
  ق: "قَاف",
  ك: "كَاف",
  ل: "لَام",
  م: "مِيم",
  ن: "نُون",
  و: "وَاو",
  ه: "هَاء",
  ء: "هَمْزَة",
  ي: "يَاء",
};

/**
 * Expands bare single unvowelized Arabic alphabet letters (like "ا" or "ا ب ت")
 * into their spoken letter names ("أَلِف، بَاء، تَاء") so TTS pronounces them
 * clearly instead of dropping isolated consonants. Vowelized words/phrases pass through intact.
 */
function normalizeArabicForSpeech(input: string): string {
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";

  const mapped = tokens.map((tok) => {
    if (tok.length === 1 && LETTER_NAME_ARABIC[tok]) {
      return LETTER_NAME_ARABIC[tok];
    }
    return tok;
  });

  return mapped.join("، ");
}

async function fetchFromGoogleTts(text: string, slow: boolean): Promise<Response | null> {
  const url = new URL("https://translate.google.com/translate_tts");
  url.searchParams.set("ie", "UTF-8");
  url.searchParams.set("client", "tw-ob");
  url.searchParams.set("tl", "ar");
  url.searchParams.set("ttsspeed", slow ? "0.24" : "1");
  url.searchParams.set("q", text);

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    },
  });

  if (!res.ok) return null;
  const arrayBuffer = await res.arrayBuffer();
  if (arrayBuffer.byteLength === 0) return null;

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

async function fetchFromAzureTts(text: string, slow: boolean): Promise<Response | null> {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return null;

  const rate = slow ? "-25%" : "-5%";
  const ssml = `<speak version='1.0' xml:lang='ar-SA'><voice name='ar-SA-HamedNeural'><prosody rate='${rate}'>${text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")}</prosody></voice></speak>`;

  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
    },
    body: ssml,
  });

  if (!res.ok) return null;
  const buf = await res.arrayBuffer();
  return new NextResponse(buf, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text")?.trim() ?? "";
  const slow = searchParams.get("slow") === "1";

  if (!rawText || rawText.length > 350) {
    return NextResponse.json(
      { error: "Provide Arabic text between 1 and 350 characters." },
      { status: 400 }
    );
  }

  const spokenText = normalizeArabicForSpeech(rawText);

  try {
    const azureRes = await fetchFromAzureTts(spokenText, slow);
    if (azureRes) return azureRes;

    const googleRes = await fetchFromGoogleTts(spokenText, slow);
    if (googleRes) return googleRes;

    return NextResponse.json(
      { error: "Arabic speech synthesis unavailable." },
      { status: 502 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to generate Arabic pronunciation audio." },
      { status: 500 }
    );
  }
}
