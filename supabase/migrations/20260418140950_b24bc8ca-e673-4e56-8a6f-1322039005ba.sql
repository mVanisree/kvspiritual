
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  feedback TEXT NOT NULL DEFAULT '',
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products viewable by all"
ON public.products FOR SELECT
USING (true);

CREATE POLICY "Admins manage products"
ON public.products FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed a few starter products
INSERT INTO public.products (image_url, title, description, feedback, rating, sort_order) VALUES
('https://images.unsplash.com/photo-1602928298849-325cec8771c0?w=800', 'Rudraksha Mala (108 Beads)', 'Sacred 5-mukhi rudraksha mala for daily meditation and chanting.', 'Felt instant calm during my morning sadhana — beautiful energy.', 5, 1),
('https://images.unsplash.com/photo-1611071536243-cf57f9d5e6c1?w=800', 'Crystal Healing Set', 'Hand-picked rose quartz, amethyst & clear quartz for chakra balancing.', 'My anxiety dropped within a week of working with these crystals.', 5, 2),
('https://images.unsplash.com/photo-1602928321679-560bb453f190?w=800', 'Sacred Yantra (Brass)', 'Energised Sri Yantra plate for prosperity and home harmony.', 'Placed it in my pooja room — abundance has flowed since.', 5, 3);
