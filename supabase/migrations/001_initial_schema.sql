-- ============================================================================
-- Noorani Qaida & Arabic Learning Platform — Initial Supabase Schema
-- Includes all 12 core domain tables, teacher-student assignments, indexes,
-- triggers, storage buckets, and strict Row Level Security (RLS) policies.
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: Updated-at trigger function
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Student',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur', 'ar')),
  tajweed_standard TEXT NOT NULL DEFAULT 'hafs_asim',
  current_level TEXT NOT NULL DEFAULT 'Beginner — Noorani Qaida',
  daily_goal_minutes INTEGER NOT NULL DEFAULT 15 CHECK (daily_goal_minutes >= 5 AND daily_goal_minutes <= 240),
  daily_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_practice_date DATE,
  total_practice_minutes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper function to check role securely without infinite RLS recursion
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Teacher-student assignment mapping (enforces: teachers only access assigned students)
CREATE TABLE IF NOT EXISTS public.teacher_student_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (teacher_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_tsa_teacher ON public.teacher_student_assignments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_tsa_student ON public.teacher_student_assignments(student_id);

CREATE OR REPLACE FUNCTION public.is_teacher_of(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.teacher_student_assignments
    WHERE teacher_id = auth.uid()
      AND student_id = target_student_id
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. COURSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  arabic_title TEXT NOT NULL,
  description TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'beginner',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. CHAPTERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  arabic_title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  passing_score INTEGER NOT NULL DEFAULT 80 CHECK (passing_score >= 50 AND passing_score <= 100),
  requires_teacher_approval BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_minutes INTEGER NOT NULL DEFAULT 20,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('draft', 'pending_review', 'verified')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, chapter_number)
);

CREATE INDEX IF NOT EXISTS idx_chapters_course_num ON public.chapters(course_id, chapter_number);

CREATE TRIGGER trg_chapters_updated_at
  BEFORE UPDATE ON public.chapters
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. LESSONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  arabic_title TEXT NOT NULL DEFAULT '',
  explanation TEXT NOT NULL,
  urdu_explanation TEXT,
  arabic_examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  transliteration TEXT NOT NULL DEFAULT '',
  reference_audio_url TEXT,
  tajweed_focus TEXT[] NOT NULL DEFAULT '{}',
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('draft', 'pending_review', 'verified')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chapter_id, lesson_order)
);

CREATE INDEX IF NOT EXISTS idx_lessons_chapter_order ON public.lessons(chapter_id, lesson_order);

CREATE TRIGGER trg_lessons_updated_at
  BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. EXERCISES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  exercise_order INTEGER NOT NULL,
  exercise_type TEXT NOT NULL CHECK (exercise_type IN ('listen_repeat', 'reading_practice', 'tajweed_identify', 'chapter_test')),
  prompt TEXT NOT NULL,
  arabic_text TEXT NOT NULL,
  transliteration TEXT NOT NULL DEFAULT '',
  tajweed_annotations JSONB NOT NULL DEFAULT '[]'::jsonb,
  reference_audio_url TEXT,
  target_rules TEXT[] NOT NULL DEFAULT '{}',
  difficulty TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  is_chapter_test BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exercises_chapter ON public.exercises(chapter_id, exercise_order);
CREATE INDEX IF NOT EXISTS idx_exercises_lesson ON public.exercises(lesson_id);

CREATE TRIGGER trg_exercises_updated_at
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. TAJWEED RULES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tajweed_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  arabic_name TEXT NOT NULL,
  category TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  color_label TEXT NOT NULL,
  teaching_standard TEXT NOT NULL DEFAULT 'hafs_asim',
  explanation TEXT NOT NULL,
  how_to_pronounce TEXT NOT NULL,
  condition_summary TEXT NOT NULL,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  audio_example_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  verification_status TEXT NOT NULL DEFAULT 'verified' CHECK (verification_status IN ('draft', 'pending_review', 'verified')),
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tajweed_rules_code ON public.tajweed_rules(code);

CREATE TRIGGER trg_tajweed_rules_updated_at
  BEFORE UPDATE ON public.tajweed_rules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. AUDIO RECORDINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audio_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  exercise_id UUID REFERENCES public.exercises(id) ON DELETE SET NULL,
  expected_arabic_text TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'audio/webm',
  duration_seconds NUMERIC(6, 2) NOT NULL DEFAULT 0,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audio_recordings_student ON public.audio_recordings(student_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 8. LESSON ATTEMPTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lesson_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  exercise_id UUID REFERENCES public.exercises(id) ON DELETE SET NULL,
  recording_id UUID REFERENCES public.audio_recordings(id) ON DELETE SET NULL,
  attempt_type TEXT NOT NULL DEFAULT 'practice' CHECK (attempt_type IN ('practice', 'chapter_test', 'free_reading')),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lesson_attempts_student_chapter ON public.lesson_attempts(student_id, chapter_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 9. ASSESSMENT RESULTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES public.lesson_attempts(id) ON DELETE SET NULL,
  recording_id UUID REFERENCES public.audio_recordings(id) ON DELETE SET NULL,
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  exercise_id UUID REFERENCES public.exercises(id) ON DELETE SET NULL,
  expected_arabic_text TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  evaluation_status TEXT NOT NULL DEFAULT 'evaluated' CHECK (evaluation_status IN ('evaluated', 'needs_teacher_review', 'teacher_reviewed')),
  confidence_level TEXT NOT NULL DEFAULT 'medium' CHECK (confidence_level IN ('high', 'medium', 'low', 'needs_teacher_review')),
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  letter_pronunciation_score INTEGER CHECK (letter_pronunciation_score >= 0 AND letter_pronunciation_score <= 100),
  harakaat_score INTEGER CHECK (harakaat_score >= 0 AND harakaat_score <= 100),
  tajweed_score INTEGER CHECK (tajweed_score >= 0 AND tajweed_score <= 100),
  fluency_score INTEGER CHECK (fluency_score >= 0 AND fluency_score <= 100),
  correct_segments JSONB NOT NULL DEFAULT '[]'::jsonb,
  incorrect_words JSONB NOT NULL DEFAULT '[]'::jsonb,
  mispronounced_letters JSONB NOT NULL DEFAULT '[]'::jsonb,
  missed_tajweed_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  improvement_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  pronunciation_guides JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_exercise_id UUID REFERENCES public.exercises(id) ON DELETE SET NULL,
  recommended_practice_note TEXT NOT NULL DEFAULT '',
  raw_provider_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessment_results_student ON public.assessment_results(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assessment_results_status ON public.assessment_results(evaluation_status);

-- ----------------------------------------------------------------------------
-- 10. STUDENT PROGRESS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'available', 'in_progress', 'needs_improvement', 'pending_teacher_approval', 'completed')),
  best_score INTEGER NOT NULL DEFAULT 0 CHECK (best_score >= 0 AND best_score <= 100),
  latest_score INTEGER CHECK (latest_score >= 0 AND latest_score <= 100),
  attempts_count INTEGER NOT NULL DEFAULT 0,
  completed_lessons INTEGER NOT NULL DEFAULT 0,
  total_lessons INTEGER NOT NULL DEFAULT 0,
  last_lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  practice_minutes INTEGER NOT NULL DEFAULT 0,
  teacher_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  unlocked_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS idx_student_progress_student ON public.student_progress(student_id);

CREATE TRIGGER trg_student_progress_updated_at
  BEFORE UPDATE ON public.student_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. ACHIEVEMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  badge_type TEXT NOT NULL DEFAULT 'milestone' CHECK (badge_type IN ('milestone', 'streak', 'accuracy', 'tajweed', 'certificate')),
  icon_name TEXT NOT NULL DEFAULT 'award',
  chapter_id UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
  certificate_code TEXT,
  earned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_achievements_student ON public.achievements(student_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_achievements_student_code ON public.achievements(student_id, code) WHERE student_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 12. TEACHER REVIEWS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.teacher_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessment_results(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  corrected_overall_score INTEGER CHECK (corrected_overall_score >= 0 AND corrected_overall_score <= 100),
  corrected_letter_score INTEGER CHECK (corrected_letter_score >= 0 AND corrected_letter_score <= 100),
  corrected_harakaat_score INTEGER CHECK (corrected_harakaat_score >= 0 AND corrected_harakaat_score <= 100),
  corrected_tajweed_score INTEGER CHECK (corrected_tajweed_score >= 0 AND corrected_tajweed_score <= 100),
  corrected_fluency_score INTEGER CHECK (corrected_fluency_score >= 0 AND corrected_fluency_score <= 100),
  chapter_approved BOOLEAN NOT NULL DEFAULT FALSE,
  teacher_notes TEXT NOT NULL DEFAULT '',
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teacher_reviews_assessment ON public.teacher_reviews(assessment_id);
CREATE INDEX IF NOT EXISTS idx_teacher_reviews_student ON public.teacher_reviews(student_id);

-- ----------------------------------------------------------------------------
-- Auto-create profile & unlock Chapter 1 on user signup
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_first_chapter_id UUID;
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, 'Student'), '@', 1)),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;

  SELECT id INTO v_first_chapter_id
  FROM public.chapters
  WHERE chapter_number = 1
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_first_chapter_id IS NOT NULL THEN
    INSERT INTO public.student_progress (student_id, chapter_id, status, unlocked_at)
    VALUES (NEW.id, v_first_chapter_id, 'available', NOW())
    ON CONFLICT (student_id, chapter_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_student_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tajweed_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_reviews ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Teachers can view assigned students" ON public.profiles
  FOR SELECT USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(id));

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.current_user_role() = 'admin');

CREATE POLICY "Users can update own safe fields" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL USING (public.current_user_role() = 'admin');

-- TEACHER STUDENT ASSIGNMENTS
CREATE POLICY "Teachers see own assignments" ON public.teacher_student_assignments
  FOR SELECT USING (teacher_id = auth.uid() OR public.current_user_role() = 'admin');

CREATE POLICY "Admins manage assignments" ON public.teacher_student_assignments
  FOR ALL USING (public.current_user_role() = 'admin');

-- CURRICULUM (Public read for verified/published, teacher/admin write)
CREATE POLICY "Anyone can view published courses" ON public.courses
  FOR SELECT USING (is_published = TRUE OR public.current_user_role() IN ('teacher', 'admin'));
CREATE POLICY "Admins and teachers manage courses" ON public.courses
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'));

CREATE POLICY "Anyone can view published chapters" ON public.chapters
  FOR SELECT USING (is_published = TRUE OR public.current_user_role() IN ('teacher', 'admin'));
CREATE POLICY "Admins and teachers manage chapters" ON public.chapters
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'));

CREATE POLICY "Anyone can view lessons" ON public.lessons
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins and teachers manage lessons" ON public.lessons
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'));

CREATE POLICY "Anyone can view exercises" ON public.exercises
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins and teachers manage exercises" ON public.exercises
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'));

CREATE POLICY "Anyone can view active tajweed rules" ON public.tajweed_rules
  FOR SELECT USING (is_active = TRUE OR public.current_user_role() IN ('teacher', 'admin'));
CREATE POLICY "Admins and teachers manage tajweed rules" ON public.tajweed_rules
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'));

-- AUDIO RECORDINGS (Private to student; assigned teachers & admins can view)
CREATE POLICY "Students view own recordings" ON public.audio_recordings
  FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "Students insert own recordings" ON public.audio_recordings
  FOR INSERT WITH CHECK (student_id = auth.uid());
CREATE POLICY "Students delete own recordings" ON public.audio_recordings
  FOR DELETE USING (student_id = auth.uid());
CREATE POLICY "Assigned teachers view student recordings" ON public.audio_recordings
  FOR SELECT USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(student_id));
CREATE POLICY "Admins manage recordings" ON public.audio_recordings
  FOR ALL USING (public.current_user_role() = 'admin');

-- LESSON ATTEMPTS
CREATE POLICY "Students manage own attempts" ON public.lesson_attempts
  FOR ALL USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());
CREATE POLICY "Assigned teachers view student attempts" ON public.lesson_attempts
  FOR SELECT USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(student_id));
CREATE POLICY "Admins manage attempts" ON public.lesson_attempts
  FOR ALL USING (public.current_user_role() = 'admin');

-- ASSESSMENT RESULTS
CREATE POLICY "Students view own assessments" ON public.assessment_results
  FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "Assigned teachers view student assessments" ON public.assessment_results
  FOR SELECT USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(student_id));
CREATE POLICY "Admins manage assessments" ON public.assessment_results
  FOR ALL USING (public.current_user_role() = 'admin');

-- STUDENT PROGRESS
CREATE POLICY "Students view own progress" ON public.student_progress
  FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "Students update own lesson pointer" ON public.student_progress
  FOR INSERT WITH CHECK (student_id = auth.uid());
CREATE POLICY "Assigned teachers view and update assigned progress" ON public.student_progress
  FOR ALL USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(student_id));
CREATE POLICY "Admins manage all progress" ON public.student_progress
  FOR ALL USING (public.current_user_role() = 'admin');

-- ACHIEVEMENTS
CREATE POLICY "Students view own or template achievements" ON public.achievements
  FOR SELECT USING (student_id IS NULL OR student_id = auth.uid());
CREATE POLICY "Assigned teachers view student achievements" ON public.achievements
  FOR SELECT USING (public.current_user_role() = 'teacher' AND public.is_teacher_of(student_id));
CREATE POLICY "Admins manage achievements" ON public.achievements
  FOR ALL USING (public.current_user_role() = 'admin');

-- TEACHER REVIEWS
CREATE POLICY "Students view reviews on their assessments" ON public.teacher_reviews
  FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "Assigned teachers manage reviews" ON public.teacher_reviews
  FOR ALL USING (
    public.current_user_role() = 'teacher'
    AND teacher_id = auth.uid()
    AND public.is_teacher_of(student_id)
  );
CREATE POLICY "Admins manage all reviews" ON public.teacher_reviews
  FOR ALL USING (public.current_user_role() = 'admin');

-- ----------------------------------------------------------------------------
-- STORAGE BUCKETS & POLICIES
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('student-recordings', 'student-recordings', FALSE),
  ('curriculum-audio', 'curriculum-audio', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Student private recordings: path format "<student_id>/<recording_id>.webm"
CREATE POLICY "Students upload own audio" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'student-recordings'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Students read own audio" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'student-recordings'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Students delete own audio" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'student-recordings'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Assigned teachers read student audio" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'student-recordings'
    AND public.current_user_role() = 'teacher'
    AND public.is_teacher_of(((storage.foldername(name))[1])::uuid)
  );

CREATE POLICY "Admins read all student audio" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'student-recordings'
    AND public.current_user_role() = 'admin'
  );

-- Curriculum audio: public read, teacher/admin upload
CREATE POLICY "Public read curriculum audio" ON storage.objects
  FOR SELECT USING (bucket_id = 'curriculum-audio');

CREATE POLICY "Teachers and admins upload curriculum audio" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'curriculum-audio'
    AND public.current_user_role() IN ('teacher', 'admin')
  );
