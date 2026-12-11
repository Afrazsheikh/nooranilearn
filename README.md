# Noorani Qaida & Arabic Learning Platform

An Islamic Arabic reading, **Noorani Qaida**, and **Tajweed** learning web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase**, **Web Audio API**, and a modular **AI Pronunciation Assessment** & **Teacher Verification** workflow—ready for **Vercel** deployment.

---

## Key Features

1. **11-Chapter Noorani Qaida Curriculum**
   - Individual Letters (*Huroof Mufradat*), Compound Letters (*Murakkabat*), Harakaat (*Zabar, Zer, Pesh*), Tanween, Maddah, Sukoon (*Jazm*), Tashdeed, Noon Sakin & Tanween, Meem Sakin, Basic Tajweed, and Comprehensive Revision.
   - Each chapter includes learning objectives, Arabic examples, English transliteration, English & Urdu explanations, audio playback, interactive practice, and a chapter assessment.
2. **AI Voice Reading Assessment & Honest Teacher Verification**
   - Uses browser **Web Audio API** (`MediaRecorder` + `AudioContext` live waveform visualizer) to capture student readings and store recordings privately in Supabase Storage.
   - Supports phoneme-level assessment providers (`custom_phoneme`, `azure_speech`, or `teacher_review`).
   - **Zero fake AI scores**: when automated phoneme telemetry is unconfigured or cannot verify specialized Tajweed durations (Ghunnah, Madd counts, Ikhfa/Idgham), the system marks the assessment **`Needs teacher review`** and queues it for a qualified teacher.
3. **RTL-Safe Color-Coded Tajweed Engine**
   - Color-codes Ghunnah (Red), Ikhfa (Green), Idgham (Blue), Iqlab (Orange), Madd (Purple), Qalqalah (Dark Green), and Izhar/Normal (Grey) using `buildJoiningSafeSegments` (Zero-Width Joiner preservation) so Arabic ligatures and Harakaat render accurately.
   - Clicking any highlighted word opens an interactive rule panel explaining *why* the rule applies, *how* to pronounce it, and audio/practice examples.
4. **Smart Chapter Progression**
   - Configurable passing threshold (default `80/100`), unlimited retries, attempt history, and teacher sign-off enforcement before unlocking subsequent chapters.
5. **Curriculum-Grounded AI Learning Assistant**
   - Explains Arabic letters, Harakaat, and Tajweed in simple English and optional Urdu strictly from verified curriculum data.
6. **Student, Teacher & Admin Portals with Row Level Security**
   - **Students** access only their own private recordings and progress.
   - **Teachers** review recordings, override/verify scores, and approve completion only for students assigned to them.
   - **Admins** manage chapters, exercises, reference audio, Tajweed colors, user roles, and teacher-student assignments server-side.

---

## Project Structure

```text
├── .env.example
├── next.config.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql    # 12 core tables + assignments, RLS, storage buckets
│   └── seed.sql                      # Noorani Qaida chapters, Tajweed rules, badges
└── src/
    ├── middleware.ts                 # Session refresh & role-based route protection
    ├── types/index.ts                # Shared domain types
    ├── lib/
    │   ├── ai/
    │   │   ├── assessment-provider.ts # Custom phoneme API / Azure Speech / Teacher queue
    │   │   └── assistant-provider.ts  # Curriculum-grounded Q&A (Gemini / OpenAI / local)
    │   ├── curriculum/
    │   │   ├── noorani-data.ts        # Verified 11-chapter Noorani Qaida curriculum
    │   │   ├── tajweed-rules.ts       # Tajweed rules & joining-safe segmenter
    │   │   └── repository.ts          # Server-side Supabase + verified baseline loader
    │   ├── progression/engine.ts      # Chapter unlocking & teacher approval rules
    │   └── supabase/                  # Browser, SSR server, and server-only admin clients
    ├── components/
    │   ├── layout/app-shell.tsx
    │   ├── ui/                        # Reusable accessible UI primitives
    │   └── noorani/                   # ArabicTextDisplay, TajweedHighlightedText,
    │                                  # AudioRecorder, AudioPlayer, AssessmentReport, etc.
    └── app/
        ├── page.tsx                   # Landing page
        ├── login/ register/ forgot-password/ auth/callback/
        ├── dashboard/                 # Student dashboard
        ├── course/ chapters/ lessons/[chapterId]/
        ├── assess/                    # Voice reading assessment studio
        ├── tajweed/                   # Color-coded Tajweed reference
        ├── progress/                  # Analytics, weak letters & saved reports
        ├── assistant/                 # Curriculum-grounded AI assistant
        ├── teacher/                   # Teacher review & chapter approval portal
        ├── admin/                     # Admin curriculum & account console
        ├── profile/                   # Preferences & private recording management
        └── api/                       # assess, assistant, recordings/[id], progress, teacher, admin
```

---

## Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

3. **Set up Supabase Database & Storage**
   - Create a new project in [Supabase](https://supabase.com).
   - Open the SQL Editor and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
   - Run [`supabase/seed.sql`](supabase/seed.sql) to populate the Noorani Qaida course, 11 chapters, Tajweed rules, and achievement badges.
   - To promote your first admin or teacher account after registering via `/register`:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';
     ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

---

## AI Pronunciation Assessment Integration

Configure `AI_ASSESSMENT_PROVIDER` in your server environment:

- **`custom_phoneme`** (Recommended for full Tajweed/Makharij evaluation):
  Set `PHONEME_ASSESSMENT_API_URL` and `PHONEME_ASSESSMENT_API_KEY`. The backend sends `multipart/form-data` (`audio`, `expected_arabic_text`, `target_rules`, `duration_seconds`) and validates the returned JSON against `ProviderResponseSchema` in `src/lib/ai/assessment-provider.ts`.
- **`azure_speech`**:
  Set `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` to score `ar-SA` phoneme accuracy and fluency via Azure AI Speech. Any specialized Tajweed rules in the passage are automatically marked `needs_teacher_review` so Tajweed durations are never guessed.
- **`teacher_review`** (Default when no external AI key is configured):
  Securely saves the student's recording and queues the assessment for qualified teacher review without fabricating AI scores.

---

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it into **Vercel**.
2. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (keep `SUPABASE_SERVICE_ROLE_KEY`, `PHONEME_ASSESSMENT_API_KEY`, `AZURE_SPEECH_KEY`, and LLM keys server-only).
3. Deploy! Ensure your Vercel deployment URL is added to **Supabase → Authentication → URL Configuration → Redirect URLs** (`https://your-app.vercel.app/auth/callback`).
