TablesUSE stackatlas_ai;

-- Extra seed: tools 17..28. Run AFTER schema.sql. Not re-runnable on its own
-- (explicit IDs); re-run schema.sql (with DROP TABLE IF EXISTS) first to reset.
-- Task IDs: 1 presentations, 2 video-editing, 3 coding, 4 writing,
--           5 research, 6 image-design, 7 voice-audio, 8 automation

INSERT INTO tools (
  id, slug, name, tagline, description, website_url, pricing_tier,
  free_tier_limits, starting_price, best_for, pros_json, cons_json, is_featured
) VALUES
-- Coding
(
  17, 'github-copilot', 'GitHub Copilot',
  'AI pair programmer inside VS Code, JetBrains, and GitHub',
  'Provides inline code completions, chat, and agent-style help directly in popular IDEs and on GitHub, with access to multiple underlying models.',
  'https://github.com/features/copilot', 'freemium',
  'Free plan with limited monthly completions and chat requests',
  'Paid Pro plan from ~$10/mo',
  'Developers who want AI help inside their existing editor and GitHub workflow',
  JSON_ARRAY('Works inside VS Code, JetBrains, and more', 'Tight GitHub integration', 'Free plan available for individuals'),
  JSON_ARRAY('Free plan limits are low for daily use', 'Suggestions still need review and testing'),
  TRUE
),
(
  18, 'google-ai-studio', 'Google AI Studio',
  'Free browser playground and API keys for Gemini models',
  'Web workspace for prototyping prompts, testing Gemini models, and generating API keys. The Gemini API offers a free tier with rate limits, which makes it a good fit for student and hobby projects.',
  'https://aistudio.google.com', 'free',
  'Free to use in the browser; Gemini API free tier has rate and daily request limits',
  '$0 (paid API tier optional for higher limits)',
  'Prototyping prompts and building Gemini-powered apps at zero cost',
  JSON_ARRAY('Free access to Gemini models for prototyping', 'Quick API key and code export', 'Good for testing prompts, long context, and multimodal input'),
  JSON_ARRAY('Free tier has rate limits and may change over time', 'Free-tier data may be used to improve Google products'),
  TRUE
),
(
  19, 'windsurf', 'Windsurf',
  'Agentic AI code editor with multi-file context',
  'AI-first code editor with an agent that can read your codebase, plan changes, and edit multiple files with inline review.',
  'https://windsurf.com', 'freemium',
  'Free plan with limited monthly AI credits',
  'Paid Pro plan around ~$15/mo',
  'Developers wanting an agentic editor as an alternative to Cursor',
  JSON_ARRAY('Strong agentic multi-file editing', 'Familiar VS Code-style interface', 'Free plan to try before paying'),
  JSON_ARRAY('Credit limits on free plan', 'Agent edits need careful review'),
  FALSE
),

-- Writing
(
  20, 'grammarly', 'Grammarly',
  'AI writing assistant for grammar, clarity, and tone',
  'Checks grammar, spelling, clarity, and tone across browsers, docs, and email, with generative AI features for rewriting and drafting.',
  'https://www.grammarly.com', 'freemium',
  'Free plan covers basic grammar and spelling; advanced rewriting and AI features limited',
  'Paid Premium plans, cheaper when billed annually',
  'Students, professionals, and non-native writers polishing everyday writing',
  JSON_ARRAY('Works almost everywhere you type', 'Clear grammar and tone suggestions', 'Useful free tier for basic checks'),
  JSON_ARRAY('Advanced suggestions need a paid plan', 'Can flatten personal writing style if accepted blindly'),
  FALSE
),
(
  21, 'quillbot', 'QuillBot',
  'Paraphraser, summarizer, and grammar checker',
  'Rewrites sentences in different modes, summarizes long text, and checks grammar, with browser and editor extensions.',
  'https://quillbot.com', 'freemium',
  'Free plan with word limits per paraphrase and limited modes',
  'Paid Premium plan (monthly or annual)',
  'Students and writers rephrasing and condensing text',
  JSON_ARRAY('Multiple paraphrasing modes', 'Handy summarizer', 'Usable free tier'),
  JSON_ARRAY('Free word limits are restrictive', 'Rewrites may need checking to preserve meaning and originality'),
  FALSE
),

-- Research
(
  22, 'elicit', 'Elicit',
  'AI research assistant for finding and summarizing papers',
  'Searches academic literature, extracts key findings into tables, and summarizes papers to speed up literature reviews.',
  'https://elicit.com', 'freemium',
  'Free plan with limited searches and extractions',
  'Paid plans for higher limits and larger reviews',
  'Students and researchers doing literature reviews',
  JSON_ARRAY('Structured paper-by-paper summaries', 'Saves time on literature search', 'Table-style extraction of findings'),
  JSON_ARRAY('Verify claims against the original papers', 'Free usage caps limit large reviews'),
  FALSE
),

-- Image & Video
(
  23, 'leonardo-ai', 'Leonardo.Ai',
  'AI image generation with fine-grained style and model controls',
  'Generates images, concept art, and game or design assets with multiple models, style presets, and editing tools.',
  'https://leonardo.ai', 'freemium',
  'Free plan with limited daily or monthly generation credits',
  'Paid plans with larger credit pools',
  'Designers and game developers generating concept art and assets',
  JSON_ARRAY('Free credits to experiment', 'Many models and style controls', 'Good for asset-style outputs'),
  JSON_ARRAY('Free credits run out quickly', 'Free-plan images are public by default and commercial terms vary by plan'),
  FALSE
),
(
  24, 'comfyui', 'ComfyUI',
  'Node-based open-source engine for image and video generation',
  'Open-source graph/node interface for running Stable Diffusion-style image and video models locally, with a large ecosystem of community workflows.',
  'https://www.comfy.org', 'open_source',
  'Free and open-source when run locally',
  '$0 (needs a capable GPU, or pay for cloud GPU)',
  'Power users who want full control and zero per-image cost',
  JSON_ARRAY('Free and runs locally', 'Highly flexible workflows', 'Huge community of shared pipelines'),
  JSON_ARRAY('Steep learning curve', 'Needs a strong GPU for good speed'),
  FALSE
),

-- Audio & Voice
(
  25, 'suno', 'Suno',
  'Generate full songs with vocals from a text prompt',
  'Creates original music, including lyrics and vocals, from short text prompts or custom lyrics.',
  'https://suno.com', 'freemium',
  'Free daily credits; free-plan songs are for non-commercial use',
  'Paid plans add more credits and commercial rights',
  'Background music, jingles, and creative song experiments',
  JSON_ARRAY('Fast full-song generation', 'Free daily credits', 'Easy for non-musicians'),
  JSON_ARRAY('Commercial use needs a paid plan', 'Results vary and often need multiple tries'),
  FALSE
),
(
  26, 'openai-whisper', 'OpenAI Whisper',
  'Open-source speech-to-text for transcription and subtitles',
  'Open-source speech recognition model that transcribes and translates audio in many languages, runnable locally or via API integrations.',
  'https://github.com/openai/whisper', 'open_source',
  'Free and open-source when run locally',
  '$0 locally (hosted API usage is billed separately)',
  'Developers adding transcription or subtitles to apps and videos',
  JSON_ARRAY('Free and runs locally', 'Strong multilingual accuracy', 'Easy to integrate in scripts and backends'),
  JSON_ARRAY('Larger models need a good GPU for speed', 'No built-in editing UI'),
  FALSE
),

-- Productivity & Automation
(
  27, 'notion-ai', 'Notion AI',
  'AI writing, search, and summaries inside your Notion workspace',
  'Adds AI assistance to Notion pages and databases for summarizing notes, drafting text, and searching across your workspace.',
  'https://www.notion.com/product/ai', 'freemium',
  'Notion has a free plan; full AI access requires a paid plan, with only a limited trial on free',
  'AI included in paid Notion plans',
  'Students and teams already organizing notes and docs in Notion',
  JSON_ARRAY('Works directly on your notes and docs', 'Useful summaries and action items', 'Fits existing Notion workflows'),
  JSON_ARRAY('Full AI features need a paid plan', 'Less useful if your notes live elsewhere'),
  FALSE
),
(
  28, 'otter-ai', 'Otter.ai',
  'AI meeting notes, live transcription, and summaries',
  'Records and transcribes meetings and lectures in real time, then produces summaries and action items you can search and share.',
  'https://otter.ai', 'freemium',
  'Free plan with limited monthly transcription minutes and per-meeting length cap',
  'Paid plans for more minutes and features',
  'Students and professionals capturing meetings, lectures, and interviews',
  JSON_ARRAY('Accurate live transcripts', 'Auto summaries and action items', 'Searchable archive of conversations'),
  JSON_ARRAY('Free minutes are limited', 'Recording consent rules vary by region'),
  FALSE
);

-- tool_tasks mappings for tools 17..28
INSERT INTO tool_tasks (tool_id, task_id) VALUES
(17, 3),
(18, 3), (18, 4), (18, 5),
(19, 3),
(20, 4),
(21, 4),
(22, 5), (22, 4),
(23, 6),
(24, 6), (24, 2),
(25, 7),
(26, 7), (26, 2),
(27, 8), (27, 4), (27, 5),
(28, 8), (28, 7);
