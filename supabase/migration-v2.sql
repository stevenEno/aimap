-- ============================================================
-- AI Tool Map — v2 Migration
-- Run against an existing database that already has the v1
-- schema (tools, ideas, upvotes tables).
-- ============================================================

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.examples (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description  text        CHECK (char_length(description) <= 1000),
  video_url    text        NOT NULL CHECK (video_url LIKE 'https%'),
  author_name  text        NOT NULL CHECK (char_length(author_name) BETWEEN 1 AND 100),
  upvotes      integer     NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.example_tools (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  example_id uuid NOT NULL REFERENCES public.examples(id) ON DELETE CASCADE,
  tool_id    uuid NOT NULL REFERENCES public.tools(id)   ON DELETE CASCADE,
  UNIQUE (example_id, tool_id)
);

CREATE TABLE IF NOT EXISTS public.example_upvotes (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  example_id uuid        NOT NULL REFERENCES public.examples(id) ON DELETE CASCADE,
  session_id text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (example_id, session_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.examples       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.example_tools  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.example_upvotes ENABLE ROW LEVEL SECURITY;

-- examples
CREATE POLICY "examples_select_public"
  ON public.examples FOR SELECT
  USING (true);

CREATE POLICY "examples_insert_public"
  ON public.examples FOR INSERT
  WITH CHECK (true);

-- example_tools
CREATE POLICY "example_tools_select_public"
  ON public.example_tools FOR SELECT
  USING (true);

CREATE POLICY "example_tools_insert_public"
  ON public.example_tools FOR INSERT
  WITH CHECK (true);

-- example_upvotes
CREATE POLICY "example_upvotes_select_public"
  ON public.example_upvotes FOR SELECT
  USING (true);

CREATE POLICY "example_upvotes_insert_public"
  ON public.example_upvotes FOR INSERT
  WITH CHECK (true);

-- UPDATE / DELETE are intentionally omitted — only service_role can mutate.

-- ============================================================
-- FUNCTION: submit_tool
-- ============================================================

CREATE OR REPLACE FUNCTION public.submit_tool(
  tool_name        text,
  tool_category    text,
  tool_emoji       text,
  tool_description text,
  tool_pricing     text,
  tool_pros        text[],
  tool_cons        text[],
  tool_url         text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_id uuid;
BEGIN
  -- Validate name
  IF tool_name IS NULL OR char_length(trim(tool_name)) = 0 THEN
    RAISE EXCEPTION 'tool_name must not be empty';
  END IF;

  -- Validate category
  IF tool_category NOT IN (
    'Chat & Writing',
    'Image',
    'Video',
    'Music & Audio',
    'Coding',
    'Research',
    'Automation'
  ) THEN
    RAISE EXCEPTION 'tool_category "%" is not valid', tool_category;
  END IF;

  -- Validate pricing
  IF tool_pricing NOT IN ('Free', 'Freemium', 'Paid') THEN
    RAISE EXCEPTION 'tool_pricing "%" is not valid', tool_pricing;
  END IF;

  -- Validate URL
  IF tool_url IS NULL OR tool_url NOT LIKE 'http%' THEN
    RAISE EXCEPTION 'tool_url must start with http';
  END IF;

  INSERT INTO public.tools (name, category, emoji, description, pricing, pros, cons, url)
  VALUES (
    trim(tool_name),
    tool_category,
    tool_emoji,
    tool_description,
    tool_pricing,
    tool_pros,
    tool_cons,
    tool_url
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

-- ============================================================
-- FUNCTION: increment_example_upvote
-- ============================================================

CREATE OR REPLACE FUNCTION public.increment_example_upvote(example_id_input uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_count integer;
BEGIN
  UPDATE public.examples
  SET upvotes = upvotes + 1
  WHERE id = example_id_input
  RETURNING upvotes INTO new_count;

  RETURN new_count;
END;
$$;
