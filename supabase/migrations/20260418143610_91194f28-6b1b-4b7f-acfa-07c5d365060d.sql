
-- Courses: optional strike-through price
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS strike_price text;

-- Products: multiple images + WhatsApp Buy Now
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS image_urls text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS whatsapp_number text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS whatsapp_message text;

-- Backfill image_urls from existing image_url
UPDATE public.products
SET image_urls = ARRAY[image_url]
WHERE (image_urls IS NULL OR array_length(image_urls, 1) IS NULL)
  AND image_url IS NOT NULL AND image_url <> '';

-- Testimonials: make text + rating optional
ALTER TABLE public.testimonials ALTER COLUMN message DROP NOT NULL;
ALTER TABLE public.testimonials ALTER COLUMN rating DROP NOT NULL;
ALTER TABLE public.testimonials ALTER COLUMN rating DROP DEFAULT;

-- Storage bucket for product images (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- RLS for the bucket: public read, admin-only write
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins upload product images" ON storage.objects;
CREATE POLICY "Admins upload product images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins update product images" ON storage.objects;
CREATE POLICY "Admins update product images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins delete product images" ON storage.objects;
CREATE POLICY "Admins delete product images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));
