"use client";

import * as React from "react";
import { Bot, Languages, Loader2, Send, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ChatEntry {
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ title: string; sourceType: string }>;
}

const STARTER_PROMPTS = [
  "What is the difference between Zabar, Zer, and Pesh?",
  "Explain Ghunnah and when it applies.",
  "What are the four rules of Noon Sakinah and Tanween?",
  "How do I pronounce Qalqalah letters correctly?",
];

export function LearningAssistantChat() {
  const [messages, setMessages] = React.useState<ChatEntry[]>([
    {
      role: "assistant",
      content:
        "Assalamu Alaikum! Ask me anything about Arabic letters (Makharij), Harakaat, Noorani Qaida chapters, or color-coded Tajweed rules. All answers are grounded in our verified curriculum.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [includeUrdu, setIncludeUrdu] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatEntry[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          includeUrdu,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to respond.");

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          citations: data.citations ?? [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Sorry, I could not process that question right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="border-b border-[#e2dac4] bg-[#fbf9f2]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#0f5132]" />
              Noorani Qaida AI Learning Assistant
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              Curriculum-grounded explanations in simple English and optional Urdu.
            </CardDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant={includeUrdu ? "gold" : "outline"}
            onClick={() => setIncludeUrdu((v) => !v)}
          >
            <Languages className="h-4 w-4" />
            {includeUrdu ? "Urdu + English Enabled" : "Include Urdu"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-5">
        {/* Starter Prompts */}
        <div className="flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendQuestion(prompt)}
              className="rounded-full border border-[#e2dac4] bg-[#fbf9f2] px-3 py-1.5 text-xs font-medium text-[#14261c] hover:border-[#0f5132] cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Message List */}
        <div className="max-h-[460px] space-y-3 overflow-y-auto rounded-2xl border border-[#e2dac4] bg-[#fbf9f2] p-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={
                msg.role === "user"
                  ? "ml-auto max-w-[82%] rounded-2xl bg-[#0f5132] px-4 py-3 text-sm text-white"
                  : "mr-auto max-w-[88%] rounded-2xl border border-[#e2dac4] bg-white px-4 py-3 text-sm text-[#14261c]"
              }
            >
              <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#e2dac4] pt-2">
                  {msg.citations.map((c, idx) => (
                    <Badge key={idx} variant="secondary">
                      Source: {c.title}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#e2dac4] bg-white px-4 py-2.5 text-xs text-[#526358]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f5132]" />
              Consulting verified Noorani Qaida curriculum...
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Harakaat, Makharij, Ghunnah, Ikhfa, or common mistakes..."
            className="flex-1 rounded-xl border border-[#e2dac4] bg-white px-4 py-2.5 text-sm focus:border-[#0f5132] focus:outline-none"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
            Ask
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
