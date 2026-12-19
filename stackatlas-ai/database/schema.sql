CREATE DATABASE IF NOT EXISTS stackatlas_ai;
USE stackatlas_ai;

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL
);

CREATE TABLE tools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  website_url VARCHAR(255) NOT NULL,
  pricing_tier ENUM('free', 'freemium', 'paid', 'open_source') NOT NULL,
  free_tier_limits VARCHAR(255) NULL,
  starting_price VARCHAR(80) NULL,
  best_for VARCHAR(255) NOT NULL,
  pros_json JSON NOT NULL,
  cons_json JSON NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('published', 'pending_review') NOT NULL DEFAULT 'published',
  source VARCHAR(50) NOT NULL DEFAULT 'curated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tools_status (status)
);

CREATE TABLE tool_tasks (
  tool_id INT NOT NULL,
  task_id INT NOT NULL,
  PRIMARY KEY (tool_id, task_id),
  CONSTRAINT fk_tt_tool FOREIGN KEY (tool_id) REFERENCES tools(id) ON DELETE CASCADE,
  CONSTRAINT fk_tt_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

CREATE TABLE saved_stacks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  stack_name VARCHAR(150) NOT NULL,
  goal_description TEXT NULL,
  tool_ids_json JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 1. Specific Tasks (IDs 1..8)
INSERT INTO tasks (id, slug, name, description) VALUES
(1, 'presentations', 'Make Presentations', 'Turn prompts, outlines, or docs into slide decks and visual presentations'),
(2, 'video-editing', 'Edit & Generate Videos', 'Cut/edit video by transcript, create AI scenes/avatars, or clip long videos'),
(3, 'coding', 'Coding & Software Dev', 'Write, debug, refactor code, and build full-stack applications'),
(4, 'writing', 'Writing & Editing', 'Draft articles, scripts, emails, and polish grammar or tone'),
(5, 'research', 'Research & Study', 'Search topics with citations, analyze PDFs/notes, and synthesize facts'),
(6, 'image-design', 'Image & Graphic Design', 'Generate images, posters, social graphics, and visual assets'),
(7, 'voice-audio', 'Voiceovers & Audio', 'Text-to-speech narration, voice cloning, audio cleanup, and music'),
(8, 'automation', 'Workflow Automation', 'Automate repetitive tasks, connect apps, and schedule AI actions');

-- 2. AI Tools Across Tasks (IDs 1..16)
INSERT INTO tools (
  id, slug, name, tagline, description, website_url, pricing_tier,
  free_tier_limits, starting_price, best_for, pros_json, cons_json, is_featured
) VALUES
-- Presentations
(
  1, 'gamma', 'Gamma',
  'Generate clean slide decks, docs, and webpages from prompts',
  'Creates structured presentations and visual cards from a prompt, outline, or document with quick layout switching.',
  'https://gamma.app', 'freemium',
  'Free starter credits on sign-up; exports/features have plan limits',
  'Paid plans available for higher credits and exports',
  'Students, founders, and teams turning outlines into decks fast',
  JSON_ARRAY('Fast prompt-to-deck generation', 'Clean modern layouts', 'Supports web sharing and exports'),
  JSON_ARRAY('Credit limits on free tier', 'Complex custom PPTX layouts may need touch-ups'),
  TRUE
),
(
  2, 'canva-ai', 'Canva Magic Studio',
  'All-in-one design, presentation, and social visual suite',
  'Combines presentation templates, AI text/image helpers, background tools, and drag-and-drop editing in one browser studio.',
  'https://www.canva.com', 'freemium',
  'Free plan with templates and limited AI feature usage',
  'Canva Pro for expanded AI & brand kit features',
  'Creators and teams needing slides, posters, and social graphics together',
  JSON_ARRAY('Huge template library', 'Easy drag-and-drop customization', 'Covers slides, images, and short videos'),
  JSON_ARRAY('Best AI features sit behind paid tiers', 'Can feel template-heavy for custom decks'),
  TRUE
),
(
  3, 'beautiful-ai', 'Beautiful.ai',
  'Smart slide templates that auto-adjust layouts as you type',
  'Builds presentation slides with smart layout rules that automatically adapt spacing and alignment when content changes.',
  'https://www.beautiful.ai', 'paid',
  'No permanent free tier (trial/paid plans apply)',
  'Paid subscription plans',
  'Business decks and structured presentations needing consistent slide layout',
  JSON_ARRAY('Automatic layout alignment', 'Consistent corporate look', 'Saves formatting time'),
  JSON_ARRAY('Paid access required', 'Less freeform canvas freedom than blank slide editors'),
  FALSE
),

-- Video Editing & Generation
(
  4, 'descript', 'Descript',
  'Edit video and audio by editing text transcripts',
  'Transcribes video and audio automatically so deleting or reordering text edits the underlying media, alongside filler-word and audio cleanup.',
  'https://www.descript.com', 'freemium',
  'Free tier with limited transcription/export hours and watermarks',
  'Paid plans from ~$12-$24/mo depending on tier',
  'Podcasts, tutorials, and talking-head videos',
  JSON_ARRAY('Text-based video/audio editing', 'Fast filler-word removal and captions', 'Beginner-friendly workflow'),
  JSON_ARRAY('Free tier has tight usage caps', 'Heavy VFX/compositing belongs in dedicated NLEs'),
  TRUE
),
(
  5, 'capcut', 'CapCut',
  'Fast video editor for social clips, captions, and templates',
  'Browser, desktop, and mobile video editor with auto-captions, templates, transitions, and AI editing helpers.',
  'https://www.capcut.com', 'freemium',
  'Free core editor; certain AI tools/assets require Pro',
  'CapCut Pro subscription',
  'Short-form creators, reels/shorts, and quick social video edits',
  JSON_ARRAY('Quick auto-captions and templates', 'Available across desktop, web, and mobile', 'Low learning curve'),
  JSON_ARRAY('Pro features and licensing terms vary by region/plan', 'Less suited for complex multi-cam studio post'),
  FALSE
),
(
  6, 'runway', 'Runway',
  'AI video generation, scene creation, and visual effects',
  'Generates and edits video scenes from prompts or reference frames with creative motion and visual effects tools.',
  'https://runwayml.com', 'freemium',
  'Limited free starter credits for testing',
  'Paid plans starting around ~$12/mo',
  'Creative video clips, B-roll generation, and visual experimentation',
  JSON_ARRAY('Strong generative video and motion tools', 'Useful for B-roll and visual concepts', 'Active creative tooling'),
  JSON_ARRAY('Credit consumption adds up quickly', 'Generated clips can still need retakes for consistency'),
  FALSE
),
(
  7, 'heygen', 'HeyGen',
  'Create avatar and translated presenter videos from scripts',
  'Turns written scripts into talking-head presenter videos and localized/dubbed video versions.',
  'https://www.heygen.com', 'freemium',
  'Limited free trial/credits with watermark or export caps',
  'Paid credit/subscription plans',
  'Explainer videos, training clips, and multilingual video localization',
  JSON_ARRAY('Script-to-avatar video creation', 'Helpful for localized explainers', 'No camera setup needed'),
  JSON_ARRAY('Free tier is heavily restricted', 'Can feel synthetic compared to real human presenters'),
  FALSE
),

-- Coding & Software Dev
(
  8, 'cursor', 'Cursor',
  'AI code editor for multi-file edits and codebase workflows',
  'Code editor built around codebase context, inline diff suggestions, and agentic multi-file edits.',
  'https://cursor.com', 'freemium',
  'Limited free/hobby tier usage',
  'Pro plan around ~$20/mo',
  'Full-stack developers building and refactoring multi-file codebases',
  JSON_ARRAY('Strong multi-file editing flow', 'Fast inline suggestions', 'Familiar editor experience'),
  JSON_ARRAY('Free usage runs out fast on active projects', 'Still requires careful code review and testing'),
  TRUE
),
(
  9, 'ollama', 'Ollama',
  'Run open-source LLMs locally with zero cloud token cost',
  'Local model runner and CLI for running open-weight coding and general models offline on your own hardware.',
  'https://ollama.com', 'open_source',
  '100% free and open-source locally',
  '$0 (Uses local CPU/GPU/RAM)',
  'Offline coding, private local experiments, and zero API spend',
  JSON_ARRAY('Free and runs locally', 'Good for privacy and offline work', 'Simple local API'),
  JSON_ARRAY('Needs strong RAM/GPU for larger models', 'Smaller local models may trail top frontier models'),
  FALSE
),

-- Writing & Research
(
  10, 'claude', 'Claude',
  'Strong writing, long-context analysis, and coding assistant',
  'Helpful for drafting structured documents, summarizing long materials, reasoning through specs, and assisting with code.',
  'https://claude.ai', 'freemium',
  'Free plan with message/usage limits',
  'Paid Pro plans for higher usage limits',
  'Long-form writing, document synthesis, and careful drafting',
  JSON_ARRAY('Strong nuance and long-document handling', 'Clear structured writing', 'Helpful coding and analysis partner'),
  JSON_ARRAY('Usage caps apply during heavy sessions', 'Check facts/citations on time-sensitive topics'),
  TRUE
),
(
  11, 'perplexity', 'Perplexity',
  'Answer engine focused on web research with source links',
  'Searches current web sources and summarizes answers with inline citations so you can verify claims quickly.',
  'https://www.perplexity.ai', 'freemium',
  'Free searches with daily limits on advanced/pro queries',
  'Paid Pro plan for higher query limits',
  'Fast topic research, current events lookup, and source discovery',
  JSON_ARRAY('Inline source links for verification', 'Fast research summaries', 'Great starting point for market/tech lookup'),
  JSON_ARRAY('Always open primary sources to double-check details', 'Free tier caps heavy research bursts'),
  FALSE
),
(
  12, 'notebooklm', 'NotebookLM',
  'Grounded study and research assistant over your own files',
  'Lets you upload PDFs, notes, and sources to ask grounded questions, generate study guides, and create audio overviews.',
  'https://notebooklm.google.com', 'freemium',
  'Free tier with notebook and source limits',
  'Higher limits via paid Google AI plans',
  'Exam prep, research papers, and synthesizing uploaded notes',
  JSON_ARRAY('Answers anchored to your uploaded sources', 'Great study summaries and audio overviews', 'Clean source organization'),
  JSON_ARRAY('Limited to provided sources', 'Usage caps on free tier'),
  TRUE
),

-- Image & Voice
(
  13, 'midjourney', 'Midjourney',
  'High-detail artistic and stylized AI image generation',
  'Generates stylized artwork, concept visuals, and high-aesthetic imagery from text prompts.',
  'https://www.midjourney.com', 'paid',
  'Generally requires a paid subscription',
  'Paid plans starting around ~$10/mo',
  'Concept art, stylized visuals, and creative imagery',
  JSON_ARRAY('Distinctive high-aesthetic visual style', 'Strong artistic composition', 'Active style controls'),
  JSON_ARRAY('No ongoing free plan', 'Text rendering inside images can require extra care'),
  FALSE
),
(
  14, 'elevenlabs', 'ElevenLabs',
  'Realistic AI voiceovers, narration, and speech synthesis',
  'Generates natural-sounding voiceovers and narration from text for videos, explainers, and audio projects.',
  'https://elevenlabs.io', 'freemium',
  'Free tier with monthly character credits',
  'Paid plans scaling by character quota',
  'YouTube voiceovers, narration, and spoken-word audio',
  JSON_ARRAY('Natural pacing and vocal expressiveness', 'Good for narration and explainers', 'API available for app integration'),
  JSON_ARRAY('Character limits run down on long scripts', 'Always verify voice/likeness permissions'),
  TRUE
),

-- Workflow Automation
(
  15, 'n8n', 'n8n',
  'Workflow automation with AI nodes and self-hosting options',
  'Connects APIs, webhooks, databases, and LLM steps into automated workflows, with cloud and self-hosted options.',
  'https://n8n.io', 'open_source',
  'Self-hosted community edition available; cloud trial/tiers vary',
  'Free self-hosted (infra costs apply) or paid cloud plans',
  'Developers building automated multi-step AI and webhook pipelines',
  JSON_ARRAY('Flexible node-based AI + API workflows', 'Self-hosting option for control', 'Great for backend automation'),
  JSON_ARRAY('Steeper learning curve than simple no-code tools', 'Self-hosting requires managing your own server'),
  TRUE
),
(
  16, 'zapier', 'Zapier',
  'No-code automation connecting thousands of everyday apps',
  'Automates triggers and actions across web apps, forms, sheets, and AI steps without writing server code.',
  'https://zapier.com', 'freemium',
  'Free tier with limited monthly tasks and single-step zaps',
  'Paid plans scaling by task volume',
  'Non-coders and ops teams automating routine app-to-app tasks',
  JSON_ARRAY('Huge app integration catalog', 'Fast setup without coding', 'Reliable for simple business triggers'),
  JSON_ARRAY('Task pricing can get costly at scale', 'Less flexible for custom code logic than custom APIs/n8n'),
  FALSE
);

-- 3. Map Tools to Tasks (Many-to-Many)
INSERT INTO tool_tasks (tool_id, task_id) VALUES
-- Presentations
(1, 1), (1, 4),
(2, 1), (2, 2), (2, 6),
(3, 1),
-- Video Editing & Generation
(4, 2), (4, 7),
(5, 2), (5, 7),
(6, 2), (6, 6),
(7, 2),
-- Coding
(8, 3),
(9, 3), (9, 4),
-- Writing & Research
(10, 3), (10, 4), (10, 5),
(11, 5),
(12, 5), (12, 4),
-- Image & Voice
(13, 6),
(14, 7), (14, 2),
-- Automation
(15, 8), (15, 3),
(16, 8);
