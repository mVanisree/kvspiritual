
-- Roles enum + table (separate from profiles for security)
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Reusable updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- About content (single row)
CREATE TABLE public.about_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  founder_name TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.about_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "About viewable by all" ON public.about_content FOR SELECT USING (true);
CREATE POLICY "Admins manage about" ON public.about_content FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER about_updated BEFORE UPDATE ON public.about_content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Courses
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level INT NOT NULL,
  tier TEXT NOT NULL,
  name TEXT NOT NULL,
  duration TEXT NOT NULL,
  price TEXT NOT NULL,
  features TEXT[] NOT NULL DEFAULT '{}',
  whatsapp_message TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Courses viewable by all" ON public.courses FOR SELECT USING (true);
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER courses_updated BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Testimonials
CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT,
  message TEXT NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Testimonials viewable by all" ON public.testimonials FOR SELECT USING (true);
CREATE POLICY "Admins manage testimonials" ON public.testimonials FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER testimonials_updated BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Problem categories
CREATE TABLE public.problem_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.problem_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories viewable by all" ON public.problem_categories FOR SELECT USING (true);
CREATE POLICY "Admins manage categories" ON public.problem_categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Problems
CREATE TABLE public.problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.problem_categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  healing_methods TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Problems viewable by all" ON public.problems FOR SELECT USING (true);
CREATE POLICY "Admins manage problems" ON public.problems FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER problems_updated BEFORE UPDATE ON public.problems
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Contact info (single row)
CREATE TABLE public.contact_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL,
  phonepe TEXT,
  email TEXT NOT NULL,
  instagram_url TEXT,
  youtube_url TEXT,
  whatsapp_community_url TEXT,
  whatsapp_number TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Contact viewable by all" ON public.contact_info FOR SELECT USING (true);
CREATE POLICY "Admins manage contact" ON public.contact_info FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER contact_updated BEFORE UPDATE ON public.contact_info
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ===== SEED DATA =====
INSERT INTO public.about_content (founder_name, description, photo_url) VALUES (
  'Kalpana Reddy',
  'An internationally certified spiritual healer based in Proddatur, Andhra Pradesh, this community has transformed 300+ lives through powerful modalities like Ho''oponopono, EFT, Crystal Healing, Switch Words, Numerology, soul awakening and Yoga. Whether you''re struggling with money blocks, relationship pain, anxiety, or emotional trauma — you are in the right place. Your healing journey starts here.',
  '/kalpana-reddy.jpg'
);

INSERT INTO public.contact_info (phone, phonepe, email, instagram_url, youtube_url, whatsapp_community_url, whatsapp_number) VALUES (
  '7036031795', '9660306155', 'imaginationnandyala@gmail.com',
  'https://www.instagram.com/kvspiritual?igsh=MWk5OGF6bTFidnF3Yw==',
  'https://youtube.com/@kvspiritualkalpanaandvenureddy?si=HmDiKv4HoIDkBO8y',
  'https://chat.whatsapp.com/EqwCsipi9eXHm3yXgCs1pk',
  '7036031795'
);

INSERT INTO public.courses (level, tier, name, duration, price, features, whatsapp_message, sort_order) VALUES
(1, 'Bronze', 'Healing Starter Foundation', '11 Days', '₹1,999',
  ARRAY['11-Day Live/Recorded Sessions','WhatsApp Community Access'],
  'Hi I want to join Level 1 - Healing Starter Foundation Course', 1),
(2, 'Silver', 'Healing Deep Dive Monthly Program', '1 Month', '₹4,999',
  ARRAY['4 Week Live Sessions','Recordings Access','WhatsApp Support'],
  'Hi I want to join Level 2 - Healing Deep Dive Monthly Program', 2),
(3, 'Gold', 'Annual Transformation Mastery Program', '1 Year', '₹24,999',
  ARRAY['All Recordings','Monthly Bootcamps','Weekly Coaching','Community Access'],
  'Hi I want to join Level 3 - Annual Transformation Mastery Program', 3),
(4, 'Diamond', 'Certified Healer Mentorship', '1 Year', '₹99,999',
  ARRAY['Certification','1-on-1 Mentorship','Full Course Access','Affiliate Earnings'],
  'Hi I want to join Level 4 - Certified Healer Mentorship', 4),
(5, 'Quantum', 'Manifestation Titans Mastermind', 'Lifetime', '₹1,49,999',
  ARRAY['Lifetime Access','Private Coaching','Mastermind Calls','Retreat Access'],
  'Hi I want to join Level 5 - Manifestation Titans Mastermind', 5);

-- Problem categories + problems
WITH cats AS (
  INSERT INTO public.problem_categories (name, sort_order) VALUES
    ('Money & Abundance', 1),
    ('Relationship & Love Healing', 2),
    ('Health & Body Healing', 3),
    ('Mind & Emotional Wellness', 4),
    ('Career, Purpose & Soul Mission', 5),
    ('Spiritual Blocks & Karmic Patterns', 6)
  RETURNING id, name
)
INSERT INTO public.problems (category_id, title, description, healing_methods, sort_order)
SELECT c.id, p.title, p.description, p.methods, p.ord FROM cats c JOIN (VALUES
  ('Money & Abundance', 'Scarcity Mindset', 'డబ్బు నాకు రాదు feeling — పేదరికపు నమ్మకాలు, money guilt, worthiness issues', 'Mindset Healing + Ho''oponopono + EFT Tapping', 1),
  ('Money & Abundance', 'Debt Cycle', 'అప్పుల నుండి బయటపడలేకపోవడం — Money keeps going out, never accumulates', 'Karmic Healing + Numerology + 555 Manifestation', 2),
  ('Money & Abundance', 'Business Failures & Financial Loss', 'వ్యాపారంలో నష్టాలు, అవకాశాలు miss అవడం', 'Chakra Healing (Root + Solar Plexus) + EFT + Manifestation', 3),
  ('Money & Abundance', 'Ancestral Money Karma', 'తరతరాల పేదరికం — Family patterns of lack passed down generations', 'Karmic Healing + Ho''oponopono Ancestral Clearing', 4),
  ('Relationship & Love Healing', 'Marriage Problems', 'దాంపత్య కలహాలు & Disconnection — Constant fights, no emotional intimacy, separation fear', 'Ho''oponopono + EFT + Heartfulness Meditation', 1),
  ('Relationship & Love Healing', 'Toxic Relationships & Emotional Wounds', 'Narcissistic bonds, past trauma, trust issues', 'EFT + Soul Awakening + Chakra Healing (Heart)', 2),
  ('Relationship & Love Healing', 'Love Lost / Breakup Pain', 'విడిపోయిన బంధం — Cannot move on, still attached, grief', 'Ho''oponopono Forgiveness + Karmic Cord Cutting', 3),
  ('Relationship & Love Healing', 'Family Conflicts & In-law Issues', 'అత్తింటి సమస్యలు, తల్లిదండ్రుల conflict', 'Ho''oponopono + EFT + Heartfulness', 4),
  ('Health & Body Healing', 'Anxiety, Fear & Panic Attacks', 'నిరంతర భయం, restlessness, overthinking', 'EFT Tapping + Pranayama + Heartfulness Meditation', 1),
  ('Health & Body Healing', 'Depression & Emotional Numbness', 'జీవితంలో meaning కనపడకపోవడం, emptiness', 'Soul Awakening + Chakra Healing + Yoga', 2),
  ('Health & Body Healing', 'Chronic Stress & Psychosomatic Illness', 'మనసు వలన వచ్చే శారీరక వ్యాధులు', 'Yoga + Pranayama + Chakra Healing + EFT', 3),
  ('Health & Body Healing', 'Sleep Problems & Exhaustion', 'నిద్ర రాకపోవడం, morning లో tired గా లేవడం', 'Pranayama + Heartfulness + Chakra Balancing', 4),
  ('Health & Body Healing', 'Hormonal Imbalance & Women''s Issues', 'PCOS, thyroid, emotional hormonal issues', 'Sacral + Root Chakra Healing + Yoga + EFT', 5),
  ('Mind & Emotional Wellness', 'Low Self-Worth & Self-Sabotage', 'నేను తగినవాడిని కాదు అనే feeling', 'Mindset Healing + EFT + Numerology (Core Numbers)', 1),
  ('Mind & Emotional Wellness', 'Anger, Resentment & Unforgiveness', 'పాత గాయాలు వదలలేకపోవడం, grudges', 'Ho''oponopono + EFT + Karmic Release', 2),
  ('Career, Purpose & Soul Mission', 'No Clarity on Life Purpose', 'నేను ఎందుకు జన్మించాను? Feeling lost, directionless, confused about soul mission', 'Soul Awakening + Numerology (Life Path) + Meditation', 1),
  ('Career, Purpose & Soul Mission', 'Job Loss, Career Stagnation & Delays', 'ప్రమోషన్ రాకపోవడం, opportunities block అవడం', 'Manifestation (HRCM) + Karmic Clearing + Numerology', 2),
  ('Career, Purpose & Soul Mission', 'Procrastination & Lack of Motivation', 'తెలిసినా చేయలేకపోవడం, action తీసుకోలేకపోవడం', 'Mindset Healing + EFT + Solar Plexus Chakra', 3),
  ('Spiritual Blocks & Karmic Patterns', 'Repeating Patterns', 'History keeps repeating — అదే తప్పులు, అదే బాధలు, పదే పదే జరగడం', 'Karmic Healing + Soul Awakening + Ho''oponopono', 1),
  ('Spiritual Blocks & Karmic Patterns', 'Negative Energy, Evil Eye & Psychic Attack', 'దృష్టి, negative vibes, sudden bad luck', 'Ho''oponopono + Chakra Cleansing + Crystal Healing', 2),
  ('Spiritual Blocks & Karmic Patterns', 'Spiritual Disconnection', 'దేవుడు నన్ను వినట్లేదు — Loss of faith, feeling spiritually empty', 'Soul Awakening + Heartfulness + Meditation', 3),
  ('Spiritual Blocks & Karmic Patterns', 'Manifestation Not Working', 'ఏం చేసినా result రావడం లేదు — Tried many methods but desires not materializing', 'Mindset Blocks + Subconscious Reprogramming (HRCM + 555)', 4)
) AS p(cat_name, title, description, methods, ord) ON c.name = p.cat_name;
