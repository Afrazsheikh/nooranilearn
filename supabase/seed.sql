-- ============================================================================
-- Noorani Qaida & Arabic Learning Platform — Seed Data
-- Authentic Noorani Qaida 11-Chapter Curriculum & Tajweed Rule Definitions
-- Editable & verifiable by qualified Quran/Tajweed teachers in Admin/Teacher UI
-- ============================================================================

-- 1. Seed Course
INSERT INTO public.courses (id, slug, title, arabic_title, description, level, is_published)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'noorani-qaida-foundation',
  'Noorani Qaida Foundation',
  'الْقَاعِدَةُ النُّورَانِيَّةُ',
  'Structured step-by-step mastery of Arabic letters, joining forms, vowels (Harakaat), Sukoon, Tashdeed, and foundational Tajweed rules for accurate Quranic reading.',
  'beginner',
  TRUE
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Tajweed Rules (Configurable, verified defaults under Hafs 'an 'Asim)
INSERT INTO public.tajweed_rules (code, name, arabic_name, category, color_hex, color_label, teaching_standard, explanation, how_to_pronounce, condition_summary, examples, is_active, verification_status)
VALUES
  (
    'ghunnah',
    'Ghunnah',
    'غُنَّة',
    'Nasalization',
    '#DC2626',
    'Red',
    'hafs_asim',
    'A clear nasal sound originating from the nasal passage (Al-Khayshoom), held for 2 counts (harakaat). Most prominent on Noon Mushaddadah (نّ) and Meem Mushaddadah (مّ).',
    'Close the lips for Meem or place the tongue tip at the upper gum ridge for Noon, and let the humming sound resonate smoothly through the nose for 2 beats.',
    'Applies whenever Noon (نّ) or Meem (مّ) carries a Shaddah (تشديد), and accompanies Idgham with Ghunnah, Ikhfa, and Iqlab.',
    '[{"arabic":"إِنَّ","transliteration":"Inna","note":"Noon Mushaddadah with 2-count Ghunnah"},{"arabic":"ثُمَّ","transliteration":"Thumma","note":"Meem Mushaddadah with 2-count Ghunnah"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'ikhfa',
    'Ikhfa Haqiqi',
    'إِخْفَاء حَقِيقِي',
    'Noon Sakin & Tanween',
    '#16A34A',
    'Green',
    'hafs_asim',
    'Concealing the sound of Noon Sakinah (نْ) or Tanween (ـً ـٍ ـٌ) halfway between Izhar and Idgham, accompanied by a 2-count Ghunnah, when followed by any of the 15 Ikhfa letters.',
    'Hover the tongue slightly near the Makhraj of the following letter without touching the palate for Noon, while maintaining a 2-count nasal Ghunnah.',
    'Noon Sakinah or Tanween followed by: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك.',
    '[{"arabic":"مِنْ قَبْلُ","transliteration":"Min qablu","note":"Noon Sakinah before Qaf — heavy Ikhfa"},{"arabic":"أَنْتُمْ","transliteration":"Antum","note":"Noon Sakinah before Taa — light Ikhfa"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'idgham',
    'Idgham',
    'إِدْغَام',
    'Noon Sakin & Tanween',
    '#2563EB',
    'Blue',
    'hafs_asim',
    'Merging Noon Sakinah (نْ) or Tanween into one of the 6 letters of يَرْمَلُون (ي ر م ل و ن). With ي ن م و it is read with 2-count Ghunnah; with ل and ر it is merged completely without Ghunnah.',
    'Skip the clear Noon sound and merge directly into the next letter (with nasalization for ي ن م و, and cleanly without nasalization for ل ر).',
    'Noon Sakinah or Tanween followed by ي، ر، م، ل، و، ن.',
    '[{"arabic":"مِنْ يَقُولُ","transliteration":"May-yaqoolu","note":"Idgham with Ghunnah before Yaa"},{"arabic":"مِنْ رَبِّهِمْ","transliteration":"Mir-rabbihim","note":"Idgham without Ghunnah before Raa"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'iqlab',
    'Iqlab',
    'إِقْلَاب',
    'Noon Sakin & Tanween',
    '#EA580C',
    'Orange',
    'hafs_asim',
    'Changing Noon Sakinah (نْ) or Tanween into a hidden Meem sound with a 2-count Ghunnah whenever it is followed by the letter Baa (ب).',
    'Bring the lips together gently (without pressing tightly) to produce a soft Meem sound with a 2-count nasal Ghunnah before pronouncing Baa.',
    'Noon Sakinah or Tanween followed by ب.',
    '[{"arabic":"مِنْ بَعْدِ","transliteration":"Mim-ba'\''di","note":"Noon Sakinah turns into concealed Meem before Baa"},{"arabic":"سَمِيعٌ بَصِيرٌ","transliteration":"Samee'\''um-baseer","note":"Tanween followed by Baa"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'madd',
    'Madd (Elongation)',
    'مَدّ',
    'Elongation',
    '#9333EA',
    'Purple',
    'hafs_asim',
    'Elongating a vowel sound using the three Madd letters: Alif Sakinah preceded by Fathah (ا), Waw Sakinah preceded by Dammah (وْ), and Yaa Sakinah preceded by Kasrah (يْ). Natural Madd (Madd Asli) is 2 counts; secondary Madd rules extend 4–6 counts.',
    'Keep the airflow steady and open from the throat/mouth (Al-Jawf) for the exact count (2 counts for natural Madd, 4–5 for Muttasil/Munfasil, 6 for Lazim).',
    'Alif after Fathah, Waw Sakinah after Dammah, or Yaa Sakinah after Kasrah.',
    '[{"arabic":"قَالَ","transliteration":"Qaala","note":"Natural Madd Asli (2 counts) with Alif"},{"arabic":"جَاءَ","transliteration":"Jaa'\''a","note":"Madd Wajib Muttasil (4–5 counts) before Hamza"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'qalqalah',
    'Qalqalah',
    'قَلْقَلَة',
    'Articulation Echo',
    '#15803D',
    'Dark Green',
    'hafs_asim',
    'A slight echoing bounce when one of the five Qalqalah letters (ق ط ب ج د — grouped as قُطْبُ جَدٍّ) carries a Sukoon (either original or due to stopping).',
    'Firmly close the articulation point (Makhraj) of the letter and release it cleanly with a crisp echo without adding a Fathah, Kasrah, or Dammah.',
    'Any of ق، ط، ب، ج، د with Sukoon.',
    '[{"arabic":"يَدْخُلُونَ","transliteration":"Yad-khuloon","note":"Minor Qalqalah on Daal Sakinah in the middle of a word"},{"arabic":"أَحَدْ","transliteration":"Ahad","note":"Major Qalqalah on Daal when stopping at the end"}]'::jsonb,
    TRUE,
    'verified'
  ),
  (
    'normal',
    'Izhar / Normal Pronunciation',
    'إِظْهَار / أَصْلِيّ',
    'Clear Articulation',
    '#64748B',
    'Grey',
    'hafs_asim',
    'Clear, unmodified pronunciation of a letter from its exact Makhraj without extra nasalization, merging, or elongation beyond its natural vowel.',
    'Articulate each letter crisply from its proper Makhraj and give short vowels (Harakaat) exactly 1 count.',
    'Standard letters and Izhar Halqi (Noon Sakinah/Tanween before ء ه ع ح غ خ).',
    '[{"arabic":"مِنْ خَوْفٍ","transliteration":"Min khawfin","note":"Izhar Halqi — Noon pronounced clearly before Khaa"}]'::jsonb,
    TRUE,
    'verified'
  )
ON CONFLICT (code) DO NOTHING;

-- 3. Seed 11 Noorani Qaida Chapters
INSERT INTO public.chapters (id, course_id, chapter_number, slug, title, arabic_title, subtitle, description, learning_objectives, passing_score, requires_teacher_approval, estimated_minutes, verification_status, is_published)
VALUES
  (
    '20000001-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    1,
    'chapter-1-huroof-mufradat',
    'Individual Letters (Huroof Mufradat)',
    'الْحُرُوفُ الْمُفْرَدَةُ',
    'Takhti 1 — The 29 Arabic Alphabet Letters',
    'Master the visual recognition, names, and exact Makharij (articulation points) of the individual Arabic letters from Alif to Yaa, including heavy (Tafkheem) and throat letters.',
    '["Recognize all 29 individual Arabic letters by sight","Distinguish similar-looking letters by dot placement (Nuqat)","Pronounce throat letters (ع ح غ خ ء ه) and heavy letters (خ ص ض غ ط ق ظ) accurately"]'::jsonb,
    80, FALSE, 25, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000002',
    '11111111-1111-1111-1111-111111111111',
    2,
    'chapter-2-murakkabat',
    'Compound Letters (Murakkabat)',
    'الْحُرُوفُ الْمُرَكَّبَةُ',
    'Takhti 2 — Joined Letter Shapes',
    'Learn how Arabic letters change shape at the beginning, middle, and end of joined combinations, and identify non-connecting letters (ا د ذ ر ز و).',
    '["Identify initial, medial, and final shapes of connected letters","Recognize non-joining letters (Alif, Daal, Dhaal, Raa, Zay, Waw)","Read two- and three-letter compound forms fluently"]'::jsonb,
    80, FALSE, 25, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000003',
    '11111111-1111-1111-1111-111111111111',
    3,
    'chapter-3-harakaat',
    'Harakaat (Zabar, Zer, Pesh)',
    'الْحَرَكَاتُ (فَتْحَة، كَسْرَة، ضَمَّة)',
    'Takhti 4 — Short Vowels',
    'Read letters with short vowels: Fathah (Zabar), Kasrah (Zer), and Dammah (Pesh), keeping each vowel brisk (1 count) without unintended stretching.',
    '["Pronounce Fathah (a), Kasrah (i), and Dammah (u) cleanly without stretching","Maintain heavy vs. light letter quality across all three vowels","Read short vowelized three-letter Arabic words smoothly"]'::jsonb,
    80, FALSE, 30, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000004',
    '11111111-1111-1111-1111-111111111111',
    4,
    'chapter-4-tanween',
    'Tanween (Double Vowels)',
    'التَّنْوِينُ (فَتْحَتَان، كَسْرَتَان، ضَمَّتَان)',
    'Takhti 5 — Do Zabar, Do Zer, Do Pesh',
    'Learn how double short vowels (ـً ـٍ ـٌ) add an ending Noon Sakinah sound (-an, -in, -un) at the end of nouns.',
    '["Distinguish Fathatain (-an), Kasratain (-in), and Dammatain (-un)","Produce a crisp ending Noon sound without adding extra vowels","Read Noorani Qaida words ending in Tanween"]'::jsonb,
    80, FALSE, 25, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000005',
    '11111111-1111-1111-1111-111111111111',
    5,
    'chapter-5-maddah',
    'Huroof Maddah & Leen',
    'حُرُوفُ الْمَدِّ وَاللِّينِ',
    'Takhti 8 — Long Vowels & Standing Harakaat',
    'Master 2-count natural elongation (Madd Asli) using Alif, Waw Maddah, Yaa Maddah, and standing Harakaat (Khada Zabar, Khadi Zer, Ulta Pesh).',
    '["Hold Alif, Waw Maddah, and Yaa Maddah for exactly 2 counts","Differentiate 1-count Harakaat from 2-count Maddah letters","Recognize Khada Zabar, Khadi Zer, and Ulta Pesh"]'::jsonb,
    80, FALSE, 30, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000006',
    '11111111-1111-1111-1111-111111111111',
    6,
    'chapter-6-sukoon-jazm',
    'Sukoon (Jazm)',
    'السُّكُونُ (الْجَزْمُ)',
    'Takhti 10 — Resting Letters & Qalqalah Intro',
    'Connect a vowelized letter to a resting letter marked with Sukoon (ـْ), including introductory Qalqalah bounce on ق ط ب ج د.',
    '["Join a moving letter cleanly into a Sukoon letter without inserting an extra vowel","Apply Qalqalah bounce on ق، ط، ب، ج، د when carrying Sukoon","Avoid jerking or stretching the vowel before Sukoon"]'::jsonb,
    80, FALSE, 30, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000007',
    '11111111-1111-1111-1111-111111111111',
    7,
    'chapter-7-tashdeed',
    'Tashdeed (Shaddah)',
    'التَّشْدِيدُ (الشَّدَّةُ)',
    'Takhti 12 — Doubled Letters & Ghunnah',
    'Pronounce doubled letters marked with Shaddah (ـّ) with proper hold and clarity, especially applying 2-count Ghunnah on نّ and مّ.',
    '["Understand Shaddah as a Sukoon letter merged into a vowelized letter","Hold the stress firmly before releasing the second vowel","Apply 2-count Ghunnah on Noon Mushaddadah (نّ) and Meem Mushaddadah (مّ)"]'::jsonb,
    80, FALSE, 30, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000008',
    '11111111-1111-1111-1111-111111111111',
    8,
    'chapter-8-noon-sakin-tanween',
    'Noon Sakin & Tanween Rules',
    'أَحْكَامُ النُّونِ السَّاكِنَةِ وَالتَّنْوِينِ',
    'Takhti 14 — Izhar, Idgham, Iqlab, Ikhfa',
    'Apply the four core rules governing Noon Sakinah (نْ) and Tanween: Izhar Halqi, Idgham (with/without Ghunnah), Iqlab, and Ikhfa Haqiqi.',
    '["Identify which of the 4 rules applies based on the following letter","Apply 2-count Ghunnah accurately in Idgham, Iqlab, and Ikhfa","Keep Izhar crisp and clear before throat letters"]'::jsonb,
    80, TRUE, 35, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000009',
    '11111111-1111-1111-1111-111111111111',
    9,
    'chapter-9-meem-sakin',
    'Meem Sakin Rules',
    'أَحْكَامُ الْمِيمِ السَّاكِنَةِ',
    'Takhti 15 — Ikhfa Shafawi, Idgham Shafawi, Izhar Shafawi',
    'Master the three labial rules of Meem Sakinah (مْ): Ikhfa Shafawi before Baa (ب), Idgham Shafawi before Meem (م), and Izhar Shafawi before all remaining letters.',
    '["Apply Ikhfa Shafawi with gentle lip contact before ب","Merge Meem Sakinah into م with 2-count Ghunnah (Idgham Shafawi)","Articulate Meem Sakinah clearly without Ghunnah before other letters"]'::jsonb,
    80, TRUE, 25, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000010',
    '11111111-1111-1111-1111-111111111111',
    10,
    'chapter-10-basic-tajweed',
    'Rules of Pronunciation & Basic Tajweed',
    'أَحْكَامُ التَّجْوِيدِ الْأَسَاسِيَّةُ',
    'Takhti 16 — Tafkheem, Tarqeeq, Qalqalah & Madd Types',
    'Combine heavy/light pronunciation of Raa (ر) and Laam in Lafz-ul-Jalalah (الله), major/minor Qalqalah, and extended Madd rules.',
    '["Distinguish heavy and light pronunciation of Raa and Laam of Allah","Execute 4–5 count Madd Muttasil/Munfasil and 6-count Madd Lazim","Recognize stopping signs (Waqf) cleanly"]'::jsonb,
    80, TRUE, 35, 'verified', TRUE
  ),
  (
    '20000001-0000-0000-0000-000000000011',
    '11111111-1111-1111-1111-111111111111',
    11,
    'chapter-11-practice-revision',
    'Comprehensive Practice & Revision',
    'تَمْرِينٌ وَمُرَاجَعَةٌ شَامِلَةٌ',
    'Takhti 17 — Full Noorani Qaida Fluency & Short Surahs',
    'Synthesize every Noorani Qaida skill through full connected phrases and short Quranic passages with color-coded Tajweed guidance.',
    '["Read multi-word Arabic passages smoothly with accurate Harakaat","Apply Noon Sakin, Meem Sakin, Madd, and Qalqalah together","Pass the final readiness evaluation for Quranic reading"]'::jsonb,
    85, TRUE, 40, 'verified', TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Seed Sample Lessons & Exercises for Chapters 1-3 & 8 (full 11-chapter curriculum also managed via curriculum module)
INSERT INTO public.lessons (id, chapter_id, lesson_order, title, arabic_title, explanation, urdu_explanation, arabic_examples, transliteration, tajweed_focus, verification_status)
VALUES
  (
    '30000001-0000-0000-0000-000000000001',
    '20000001-0000-0000-0000-000000000001',
    1,
    'First Group: Alif through Khaa',
    'ا ب ت ث ج ح خ',
    'Begin with the first seven individual Arabic letters. Pay special attention to the whistling-free soft tongue-tip sound of Thaa (ث), the crisp throat sound of Haa (ح), and the heavy uvular Khaa (خ).',
    'پہلے سات حروف مفردات کی مشق کریں۔ ث کو نرمی سے زبان کی نوک سے، ح کو حلق کے درمیان سے اور خ کو پُر (موٹا) پڑھیں۔',
    '[{"arabic":"ا","name":"Alif","transliteration":"Alif","makhraj":"Empty space / open sound"},{"arabic":"ب","name":"Baa","transliteration":"Baa","makhraj":"Both lips"},{"arabic":"ت","name":"Taa","transliteration":"Taa","makhraj":"Tongue tip + upper incisors"},{"arabic":"ث","name":"Thaa","transliteration":"Thaa","makhraj":"Tongue tip + edge of upper front teeth"},{"arabic":"ج","name":"Jeem","transliteration":"Jeem","makhraj":"Middle of tongue + hard palate"},{"arabic":"ح","name":"Haa","transliteration":"Haa","makhraj":"Middle throat"},{"arabic":"خ","name":"Khaa","transliteration":"Khaa","makhraj":"Top of throat (heavy)"}]'::jsonb,
    'Alif • Baa • Taa • Thaa • Jeem • Haa • Khaa',
    ARRAY['normal'],
    'verified'
  ),
  (
    '30000001-0000-0000-0000-000000000003',
    '20000001-0000-0000-0000-000000000003',
    1,
    'Fathah (Zabar), Kasrah (Zer), and Dammah (Pesh)',
    'بَ بِ بُ',
    'A single stroke above a letter is Fathah (Zabar, "a" sound). A single stroke below is Kasrah (Zer, "i" sound). A small loop above is Dammah (Pesh, "u" sound). Pronounce each quickly in 1 count without dragging.',
    'حرف کے اوپر زبر، نیچے زیر اور اوپر پیش ہو تو بغیر کھینچے جلدی پڑھیں۔',
    '[{"arabic":"بَ بِ بُ","name":"Baa Harakaat","transliteration":"Ba Bi Bu","makhraj":"Lips"},{"arabic":"تَ تِ تُ","name":"Taa Harakaat","transliteration":"Ta Ti Tu","makhraj":"Tongue tip"},{"arabic":"كَتَبَ","name":"Kataba","transliteration":"Ka-ta-ba","makhraj":"Three-letter Fathah drill"}]'::jsonb,
    'Ba Bi Bu • Ta Ti Tu • Ka-ta-ba',
    ARRAY['normal'],
    'verified'
  ),
  (
    '30000001-0000-0000-0000-000000000008',
    '20000001-0000-0000-0000-000000000008',
    1,
    'Applying Izhar, Idgham, Iqlab & Ikhfa',
    'مِنْ خَوْفٍ • مِنْ بَعْدِ',
    'Observe the letter immediately following Noon Sakinah (نْ) or Tanween to determine whether to read clearly (Izhar), merge (Idgham), convert to Meem (Iqlab), or conceal with Ghunnah (Ikhfa).',
    'نون ساکن یا تنوین کے بعد آنے والے حرف کو دیکھ کر اظہار، ادغام، اقلاب یا اخفاء کا قاعدہ لاگو کریں۔',
    '[{"arabic":"مِنْ خَوْفٍ","name":"Izhar Halqi","transliteration":"Min khawfin","makhraj":"Clear Noon before Khaa"},{"arabic":"مِنْ بَعْدِ","name":"Iqlab","transliteration":"Mim ba'\''di","makhraj":"Concealed Meem before Baa"},{"arabic":"مِنْ يَقُولُ","name":"Idgham","transliteration":"May-yaqoolu","makhraj":"Merge with Ghunnah"},{"arabic":"أَنْتُمْ","name":"Ikhfa","transliteration":"Antum","makhraj":"Conceal with 2-count Ghunnah"}]'::jsonb,
    'Min khawfin • Mim ba'\''di • May-yaqoolu • Antum',
    ARRAY['normal','iqlab','idgham','ikhfa','ghunnah'],
    'verified'
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.exercises (id, chapter_id, lesson_id, exercise_order, exercise_type, prompt, arabic_text, transliteration, tajweed_annotations, target_rules, difficulty, is_chapter_test)
VALUES
  (
    '40000001-0000-0000-0000-000000000001',
    '20000001-0000-0000-0000-000000000001',
    '30000001-0000-0000-0000-000000000001',
    1,
    'listen_repeat',
    'Listen and recite the first seven individual Arabic letters clearly.',
    'ا ب ت ث ج ح خ',
    'Alif Baa Taa Thaa Jeem Haa Khaa',
    '[]'::jsonb,
    ARRAY['normal'],
    'beginner',
    FALSE
  ),
  (
    '40000001-0000-0000-0000-000000000002',
    '20000001-0000-0000-0000-000000000003',
    '30000001-0000-0000-0000-000000000003',
    1,
    'reading_practice',
    'Read each letter with Fathah, Kasrah, and Dammah crisply without stretching.',
    'بَ بِ بُ تَ تِ تُ ثَ ثِ ثُ',
    'Ba Bi Bu Ta Ti Tu Tha Thi Thu',
    '[]'::jsonb,
    ARRAY['normal'],
    'beginner',
    FALSE
  ),
  (
    '40000001-0000-0000-0000-000000000003',
    '20000001-0000-0000-0000-000000000008',
    '30000001-0000-0000-0000-000000000008',
    1,
    'chapter_test',
    'Recite the phrases applying Iqlab, Idgham, Ikhfa, and Qalqalah.',
    'مِنْ بَعْدِ مِنْ يَقُولُ أَنْتُمْ أَحَدْ',
    'Mim ba'\''di may-yaqoolu antum ahad',
    '[{"text":"مِنْ بَعْدِ","rule":"iqlab"},{"text":"مِنْ يَقُولُ","rule":"idgham"},{"text":"أَنْتُمْ","rule":"ikhfa"},{"text":"أَحَدْ","rule":"qalqalah"}]'::jsonb,
    ARRAY['iqlab','idgham','ikhfa','qalqalah'],
    'intermediate',
    TRUE
  )
ON CONFLICT DO NOTHING;

-- 5. Seed Template Achievements
INSERT INTO public.achievements (id, student_id, code, title, description, badge_type, icon_name, earned_at)
VALUES
  ('50000001-0000-0000-0000-000000000001', NULL, 'first_recitation', 'First Recitation', 'Completed your first recorded Arabic reading assessment.', 'milestone', 'mic', NULL),
  ('50000001-0000-0000-0000-000000000002', NULL, 'huroof_master', 'Huroof Mufradat Master', 'Passed Chapter 1 with 80%+ pronunciation accuracy.', 'milestone', 'sparkles', NULL),
  ('50000001-0000-0000-0000-000000000003', NULL, 'streak_7', '7-Day Istiqamah Streak', 'Practiced Noorani Qaida for 7 consecutive days.', 'streak', 'flame', NULL),
  ('50000001-0000-0000-0000-000000000004', NULL, 'tajweed_explorer', 'Tajweed Explorer', 'Correctly applied Ghunnah, Ikhfa, Idgham, and Iqlab in Chapter 8.', 'tajweed', 'book-open', NULL),
  ('50000001-0000-0000-0000-000000000005', NULL, 'qaida_graduate', 'Noorani Qaida Certificate', 'Completed all 11 Noorani Qaida chapters with teacher verification.', 'certificate', 'award', NULL)
ON CONFLICT DO NOTHING;
