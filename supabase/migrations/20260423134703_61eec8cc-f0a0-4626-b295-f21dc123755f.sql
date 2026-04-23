-- Add price columns to products
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS price text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS strike_price text;

-- Seed sticky footer settings (only if missing)
INSERT INTO public.site_settings (key, value)
VALUES
  ('sticky_enabled',     'false'),
  ('sticky_program',     'Spiritual Mastery Program'),
  ('sticky_price',       '₹1,999'),
  ('sticky_end_at',      ''),
  ('sticky_button_text', 'Enroll Now'),
  ('sticky_button_link', 'https://wa.me/917036031795?text=Hi%20I%20want%20to%20enroll')
ON CONFLICT (key) DO NOTHING;
