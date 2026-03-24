-- 1. Ensure 'likes' column exists in base table
ALTER TABLE public.recipes ADD COLUMN IF NOT EXISTS likes integer NOT NULL DEFAULT 0;

-- 2. Create tracking table for unique likes
CREATE TABLE IF NOT EXISTS public.recipe_likes (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, recipe_id)
);

-- 3. Enable RLS on tracking table
ALTER TABLE public.recipe_likes ENABLE ROW LEVEL SECURITY;

-- users can see all likes (to check if they liked something)
DROP POLICY IF EXISTS "Allow public read likes" ON public.recipe_likes;
CREATE POLICY "Allow public read likes" ON public.recipe_likes FOR SELECT USING (true);

-- 4. Advanced Function to atomically increment likes with uniqueness check
-- Drop existing function first because parameter names have changed
DROP FUNCTION IF EXISTS public.increment_likes(uuid);

CREATE OR REPLACE FUNCTION public.increment_likes(p_recipe_id UUID)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  -- Security check (redundant but safe)
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION '로그인이 필요합니다.';
  END IF;

  -- Check for existing like
  IF EXISTS (SELECT 1 FROM public.recipe_likes WHERE user_id = v_user_id AND recipe_id = p_recipe_id) THEN
    RAISE EXCEPTION '이미 좋아요를 누른 레시피입니다.';
  END IF;

  -- Insert tracking record
  INSERT INTO public.recipe_likes (user_id, recipe_id)
  VALUES (v_user_id, p_recipe_id);

  -- Update counter in main table
  UPDATE public.recipes
  SET likes = likes + 1
  WHERE id = p_recipe_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
