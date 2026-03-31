-- ============================================================
-- AI Tool Map — Supabase Schema
-- ============================================================

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.tools (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  category    text NOT NULL,
  emoji       text,
  description text,
  pricing     text,
  pros        text[],
  cons        text[],
  url         text
);

CREATE TABLE IF NOT EXISTS public.ideas (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_id      uuid NOT NULL REFERENCES public.tools(id) ON DELETE CASCADE,
  author_name  text,
  idea_text    text CHECK (char_length(idea_text) <= 280),
  category_tag text,
  upvotes      integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.upvotes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id    uuid NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (idea_id, session_id)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.tools  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideas  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upvotes ENABLE ROW LEVEL SECURITY;

-- tools: anyone can SELECT
CREATE POLICY "tools_select_public"
  ON public.tools FOR SELECT
  USING (true);

-- tools: only service_role can INSERT / UPDATE / DELETE (implicit — no policy = deny for anon/authenticated)

-- ideas: anyone can SELECT
CREATE POLICY "ideas_select_public"
  ON public.ideas FOR SELECT
  USING (true);

-- ideas: anyone can INSERT
CREATE POLICY "ideas_insert_public"
  ON public.ideas FOR INSERT
  WITH CHECK (true);

-- upvotes: anyone can SELECT
CREATE POLICY "upvotes_select_public"
  ON public.upvotes FOR SELECT
  USING (true);

-- upvotes: anyone can INSERT
CREATE POLICY "upvotes_insert_public"
  ON public.upvotes FOR INSERT
  WITH CHECK (true);

-- ============================================================
-- FUNCTION: increment_upvote
-- ============================================================

CREATE OR REPLACE FUNCTION public.increment_upvote(idea_id_input uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_count integer;
BEGIN
  UPDATE public.ideas
  SET upvotes = upvotes + 1
  WHERE id = idea_id_input
  RETURNING upvotes INTO new_count;

  RETURN new_count;
END;
$$;

-- ============================================================
-- SEED DATA — 21 AI Tools
-- ============================================================

INSERT INTO public.tools (name, category, emoji, description, pricing, pros, cons, url) VALUES

-- 1
(
  'ChatGPT',
  'Chat & Writing',
  '💬',
  'OpenAI''s conversational AI, the most widely used. Handles writing, Q&A, brainstorming, and summarization.',
  'Freemium',
  ARRAY['Massive plugin ecosystem', 'Best for general-purpose tasks', 'Supports image input/output'],
  ARRAY['Can hallucinate confidently', 'Expensive at scale', 'Knowledge cutoff limitations'],
  'https://chat.openai.com'
),

-- 2
(
  'Claude',
  'Chat & Writing',
  '🤖',
  'Anthropic''s AI, best for long documents, nuanced writing, and complex instruction-following.',
  'Freemium',
  ARRAY['200K token context window', 'Excellent at following complex instructions', 'Strong safety and honesty'],
  ARRAY['No internet access in base model', 'Smaller plugin ecosystem', 'Can be overly cautious'],
  'https://claude.ai'
),

-- 3
(
  'Gemini',
  'Chat & Writing',
  '✨',
  'Google''s AI with deep Workspace integration and live web search.',
  'Freemium',
  ARRAY['Real-time web access', 'Deep Google Workspace integration', 'Strong multimodal capabilities'],
  ARRAY['Sometimes less creative than competitors', 'Privacy concerns with Google data', 'Can be verbose'],
  'https://gemini.google.com'
),

-- 4
(
  'Grok',
  'Chat & Writing',
  '⚡',
  'xAI''s model with real-time X/Twitter access and a direct, unfiltered style.',
  'Freemium',
  ARRAY['Real-time X/Twitter data access', 'Unfiltered and direct responses', 'Strong reasoning capabilities'],
  ARRAY['Requires X Premium subscription', 'Smaller community', 'Less refined than competitors'],
  'https://grok.com'
),

-- 5
(
  'Midjourney',
  'Image',
  '🎨',
  'The gold standard for AI art generation — stunning aesthetic quality.',
  'Paid',
  ARRAY['Best aesthetic quality', 'Consistent artistic style', 'Active community'],
  ARRAY['No free tier', 'Discord-only interface', 'Limited editing control'],
  'https://www.midjourney.com'
),

-- 6
(
  'DALL-E 3',
  'Image',
  '🖼️',
  'OpenAI''s image generator built into ChatGPT — natural language prompts, no skills needed.',
  'Freemium',
  ARRAY['Natural language prompts', 'Built into ChatGPT', 'Good text rendering'],
  ARRAY['Less artistic than Midjourney', 'Limited style control', 'Can refuse some prompts'],
  'https://chat.openai.com'
),

-- 7
(
  'Nanobanana',
  'Image',
  '🍌',
  'Google DeepMind''s image model — best for editing existing photos and character consistency.',
  'Freemium',
  ARRAY['Excellent photo editing', 'Character consistency', 'Google integration'],
  ARRAY['Limited standalone access', 'Newer with less community support', 'Some style limitations'],
  'https://gemini.google.com'
),

-- 8
(
  'Adobe Firefly',
  'Image',
  '🔥',
  'Copyright-safe AI image generation built into Adobe''s creative tools.',
  'Freemium',
  ARRAY['Copyright-safe training data', 'Adobe suite integration', 'Commercial-safe output'],
  ARRAY['Less creative freedom', 'Requires Adobe subscription for full features', 'Slower generation'],
  'https://firefly.adobe.com'
),

-- 9
(
  'Runway ML',
  'Video',
  '🎬',
  'Full AI video toolkit: generation, editing, background removal.',
  'Freemium',
  ARRAY['Comprehensive video toolkit', 'Professional-grade quality', 'Motion brush control'],
  ARRAY['Expensive credits', 'Short clip limits', 'Watermark on free tier'],
  'https://runwayml.com'
),

-- 10
(
  'Kling AI',
  'Video',
  '🎥',
  'Best physically realistic motion quality in AI video generation.',
  'Freemium',
  ARRAY['Most realistic motion', 'Long video generation', 'Good physics simulation'],
  ARRAY['Slower generation times', 'Less artistic control', 'Newer platform'],
  'https://klingai.com'
),

-- 11
(
  'Suno',
  'Music & Audio',
  '🎵',
  'Generate complete songs with vocals in any style — no music knowledge needed.',
  'Freemium',
  ARRAY['Complete songs with vocals', 'Any genre or style', 'No music knowledge needed'],
  ARRAY['Copyright concerns for commercial use', 'Limited fine-tuning', 'Inconsistent quality'],
  'https://suno.com'
),

-- 12
(
  'Udio',
  'Music & Audio',
  '🎶',
  'Suno''s rival — better for complex instrumentation and audiophile-quality output.',
  'Freemium',
  ARRAY['Superior audio quality', 'Complex instrumentation', 'Better mixing/mastering'],
  ARRAY['Steeper learning curve', 'Fewer vocal styles', 'Slower generation'],
  'https://www.udio.com'
),

-- 13
(
  'ElevenLabs',
  'Music & Audio',
  '🔊',
  'Most realistic AI voice generation — text-to-speech and voice cloning in 30+ languages.',
  'Freemium',
  ARRAY['Most realistic voices', '30+ languages', 'Voice cloning capability'],
  ARRAY['Expensive at volume', 'Potential misuse concerns', 'Limited free tier'],
  'https://elevenlabs.io'
),

-- 14
(
  'Cursor',
  'Coding',
  '💻',
  'AI code editor (VS Code fork) with full codebase awareness and multi-file edits.',
  'Freemium',
  ARRAY['Full codebase awareness', 'Multi-file editing', 'VS Code compatibility'],
  ARRAY['Subscription required for best features', 'Can suggest incorrect code', 'Resource intensive'],
  'https://cursor.sh'
),

-- 15
(
  'GitHub Copilot',
  'Coding',
  '🐙',
  'Industry-standard AI autocomplete for every major IDE.',
  'Paid',
  ARRAY['Works in every major IDE', 'Industry standard', 'Great autocomplete'],
  ARRAY['Paid only', 'Sometimes suggests insecure code', 'Can be distracting'],
  'https://github.com/features/copilot'
),

-- 16
(
  'Claude Code',
  'Coding',
  '🖥️',
  'Terminal-based autonomous coding agent — reads, writes, and runs code independently.',
  'Paid',
  ARRAY['Autonomous coding agent', 'Full terminal access', 'Understands entire codebases'],
  ARRAY['Terminal-only interface', 'Requires careful oversight', 'Premium pricing'],
  'https://claude.ai/code'
),

-- 17
(
  'Perplexity AI',
  'Research',
  '🔍',
  'AI search engine where every answer includes cited, clickable sources.',
  'Freemium',
  ARRAY['Cited sources for every claim', 'Real-time web search', 'Clean interface'],
  ARRAY['Pro features are paid', 'Sometimes surfaces outdated info', 'Limited deep analysis'],
  'https://www.perplexity.ai'
),

-- 18
(
  'NotebookLM',
  'Research',
  '📓',
  'Upload your own documents and chat with them — Google''s document AI with zero hallucination risk.',
  'Free',
  ARRAY['Zero hallucination on your docs', 'Audio overview feature', 'Completely free'],
  ARRAY['Limited to uploaded documents', 'No real-time web access', 'Google account required'],
  'https://notebooklm.google.com'
),

-- 19
(
  'Zapier AI',
  'Automation',
  '⚡',
  'Build automations connecting 7,000+ apps using plain English instructions.',
  'Freemium',
  ARRAY['7000+ app integrations', 'Natural language setup', 'Reliable execution'],
  ARRAY['Expensive at scale', 'Complex workflows get messy', 'Rate limits on free tier'],
  'https://zapier.com/ai'
),

-- 20
(
  'Make',
  'Automation',
  '🔗',
  'Most powerful no-code automation platform — more flexible than Zapier at scale.',
  'Freemium',
  ARRAY['Visual workflow builder', 'More flexible than Zapier', 'Better pricing at scale'],
  ARRAY['Steeper learning curve', 'Fewer integrations than Zapier', 'Can be overwhelming'],
  'https://www.make.com'
),

-- 21
(
  'Notion AI',
  'Automation',
  '📝',
  'AI built inside Notion — summarize pages, auto-fill databases, answer questions from your wiki.',
  'Freemium',
  ARRAY['Built into your workspace', 'Great for summarization', 'Database auto-fill'],
  ARRAY['Only works in Notion', 'Add-on cost', 'Limited compared to dedicated AI tools'],
  'https://www.notion.so/product/ai'
);

-- ============================================================
-- v2 TABLES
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
-- v2 ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.examples        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.example_tools   ENABLE ROW LEVEL SECURITY;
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
