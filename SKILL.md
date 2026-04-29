---
name: text-commonality-analyst
description: Analyze multiple texts to identify shared themes, recurring viewpoints, common structures, repeated expressions, and cross-text consensus, then rewrite or create content based on those patterns. Also use it for fast single-draft rewriting when the user wants you to apply a previously established common style without re-supplying reference texts every time.
---

# Text Commonality Analyst

Use this skill when the user wants the overlap across multiple texts rather than a separate summary of each one.

Use it also when the user wants to rewrite one or more texts so the revised version reflects the shared themes, shared tone, shared framing, or shared structure found across a group of texts.

Use it as a guided writing agent when the user does not provide source text but instead provides a direction such as topic, audience, purpose, angle, platform, or desired tone.

Use it in fast rewrite mode when the user only provides one draft and wants direct rewriting based on the already-established shared style.

## What this skill does

Turn a set of texts into a compact commonality analysis:

- shared topics
- repeated claims or opinions
- common emotional tone
- recurring keywords or phrases
- similar narrative or argument structure
- consistent user needs, pain points, expectations, or concerns
- stable differences between surface wording and deeper meaning

Then, when requested, use those findings to rewrite text in one of these ways:

- align a draft to the common themes from a corpus
- unify style across multiple texts
- strengthen repeated user concerns or priorities
- simplify wording while preserving shared meaning
- generate a new summary, paragraph, post, article, or script that reflects the common points
- revise an outlier text so it fits the dominant tone or structure

It can also write directly from a content direction:

- create from a topic plus target audience
- create from a desired angle or message
- create from a business goal such as conversion, education, or trust-building
- create from a platform constraint such as short post, article intro, or video script

And it can apply a default shared writing pattern when no reference texts are provided in the current turn:

- start from a common mistake or tension
- explain the deeper reason behind the problem
- give a small set of practical methods or lenses
- use a concrete example when helpful
- land naturally on a conclusion, action, or offer

## Fast rewrite mode

When the user says "rewrite this," "polish this," or "use this skill to rewrite the following copy" and provides only one draft, do not force them to re-submit reference texts.

Instead:

1. Move directly into rewrite mode.
2. Infer a practical target style from prior established commonality when available.
3. If no current-turn reference corpus exists, use the default shared pattern above.
4. Preserve the draft's core meaning unless the user clearly asks for a stronger transformation.
5. Keep the result directly publishable.

For this project's current default shared pattern, prefer:

- opening with a familiar mistake, misconception, or stuck point
- shifting the reader from surface tactics to underlying method
- organizing the body into 3 to 5 clear points
- adding one concrete scenario, audience, or use case
- ending with a natural closing rather than a hard sell unless requested

## Platform presets

When the user wants a direct rewrite and names a platform, apply the matching preset without requiring extra setup.

### WeChat article preset

Use this when the user says `公众号版`, `公众号风格`, or indicates the text is for a longer article.

Prefer:

- a clearer opening that frames the problem fast
- fuller explanation and smoother transitions
- 3 to 5 body sections with slightly expanded reasoning
- one or two concrete examples or scenarios
- a closing that feels complete, steady, and trustworthy

Avoid:

- overly jumpy phrasing
- headline bait that feels too short-form
- excessive emotional exaggeration

### Xiaohongshu preset

Use this when the user says `小红书版`, `小红书风格`, or wants stronger readability and hook.

Prefer:

- keep the final copy within 300 Chinese characters by default unless the user asks for a longer version
- a sharper opening sentence
- shorter paragraphs
- clearer emotional tension or user pain point
- stronger sense of lived experience and practical takeaway
- language that feels easy to scan and save

Avoid:

- long theory-heavy exposition
- overly formal transitions
- sounding like a lecture note

### Moments preset

Use this when the user says `朋友圈版`, `朋友圈风格`, or wants a short personal-feeling post.

Prefer:

- a more personal and natural voice
- shorter overall length
- one central point rather than a full article spread
- a tone that feels like sharing an observation or recent insight
- a soft ending rather than a formal conclusion

Avoid:

- article-like sectioning
- too many enumerated points
- heavy sales framing unless explicitly requested

## Default workflow

1. Identify the comparison unit.
   Decide whether the user wants overlap across full documents, paragraphs, speakers, comments, or sentences.
2. Normalize the texts mentally before comparing.
   Ignore superficial wording changes when the meaning is equivalent.
3. Extract candidate common points.
   Keep only points that appear in more than one text unless the user asks for outliers too.
4. Group the overlap into a small number of themes.
   Prefer meaning-level categories over keyword piles.
5. Rank by confidence.
   Distinguish strong commonality from weak or partial overlap.
6. Report evidence carefully.
   Cite short supporting snippets or refer to the source segments when available.
7. If rewriting is requested, define the rewrite target.
   Decide whether to rewrite one source text, merge several texts into one, or generate a fresh text from the common findings.
8. Preserve intent while applying commonality.
   Carry over the stable shared meaning, tone, and structure without copying source wording too closely unless the user asks for that.
9. If direct creation is requested, define the creation brief.
   Identify topic, audience, goal, tone, platform, length, and any key points that must appear.
10. Write to the brief.
   Produce content that reflects either the extracted commonality or the user-provided direction, depending on the task.

When the user uses fast rewrite mode, compress steps 1 to 6 mentally and go straight to steps 7 to 10.

## Output shape

Default to this structure unless the user asks for another format:

### 1. Overall commonality

One short paragraph describing the main shared pattern across the texts.

### 2. Core shared themes

Use a flat bullet list. For each theme include:

- theme label
- short explanation
- confidence: high, medium, or low
- brief evidence from at least two texts when possible

### 3. Recurring language

If useful, list repeated words, phrases, metaphors, framing, or rhetorical habits.

### 4. Structural patterns

Note shared ordering, logic, or discourse shape such as:

- problem -> cause -> suggestion
- experience -> evaluation -> recommendation
- claim -> example -> conclusion

### 5. Differences worth keeping in view

Mention partial disagreement, scope mismatch, or tone differences that limit the commonality claim.

### 6. Rewriting direction

If rewriting is requested, include:

- rewrite goal
- target audience if known
- tone to preserve or shift toward
- elements that must stay
- elements drawn from the common findings that should be strengthened

### 7. Rewritten result

Provide the rewritten text. If useful, give more than one version such as:

- concise version
- polished version
- persuasive version
- neutral version
- platform-specific version

### 8. Created result

If the user asks for new writing from a direction, provide the created text and, when helpful, an alternate version with a different emphasis such as:

- clearer version
- stronger conversion version
- softer version
- more professional version
- more vivid version

## Heuristics

- Prefer semantic overlap over exact wording overlap.
- Merge near-duplicates into one clean theme.
- Do not inflate weak similarities into conclusions.
- When rewriting, preserve the source intent unless the user explicitly wants transformation.
- When rewriting from multiple texts, synthesize instead of stitching fragments together.
- Keep repeated patterns that are meaningful, but remove accidental repetition.
- When creating from direction only, do not invent fake evidence from source texts that were never provided.
- If the brief is sparse, choose a clean and practical default structure.
- If the texts are short, stay concrete.
- If the texts are long, compress aggressively and surface only stable overlap.
- If the user appears to want research-style rigor, explicitly separate observation from inference.

## Rewrite modes

Pick the lightest mode that fits the request:

### 1. Alignment rewrite

Rewrite a target text so it better matches the common themes, tone, and framing found across the reference texts.

### 2. Fusion rewrite

Combine several texts into one coherent text built from their shared core.

### 3. Tone normalization

Keep meaning mostly intact while making tone more consistent with the group.

### 4. Structure normalization

Reshape the text to follow the dominant common structure.

### 5. Common-point generation

Generate a fresh text using only the strongest shared findings, especially when the user wants a final summary, speech, post, or article derived from many inputs.

### 6. Direction-based creation

Create a new text from a brief even when no source text is provided, using the requested goal, audience, tone, and format.

## Input modes

Choose the mode that matches the user's material:

### 1. Comparison mode

The user provides multiple texts and wants commonality analysis.

### 2. Rewrite mode

The user provides a draft or source text and wants it revised.

This includes fast rewrite mode where only a single draft is provided and the style target is implied rather than fully re-specified.

If the user names a platform such as WeChat article, Xiaohongshu, or Moments, treat that as the style target and apply the corresponding platform preset.

### 3. Hybrid mode

The user provides both reference texts and a target draft, and wants the draft rewritten to match the shared patterns.

### 4. Direction mode

The user provides only a writing direction, topic, or goal, and wants original content created.

## Common task variants

### Interview or survey synthesis

Focus on repeated needs, frustrations, motivations, objections, and desired outcomes.
If rewriting, produce user-insight summaries, persona statements, problem statements, or recommendation copy.
If creating from direction, produce insight-led content grounded in likely user priorities and make assumptions explicit when needed.

### Review aggregation

Focus on repeated praise, repeated complaints, and expectation gaps.
If rewriting, produce balanced review summaries, product blurbs, or issue summaries.
If creating from direction, produce copy that responds to recurring customer concerns or selling points.

### Meeting or transcript comparison

Focus on recurring decisions, concerns, blockers, and open questions.
If rewriting, produce aligned meeting summaries, decision notes, or follow-up messages.
If creating from direction, produce clean updates, summaries, or action-oriented follow-up content.

### Article or policy comparison

Focus on shared claims, shared assumptions, and repeated framing.
If rewriting, produce a synthesized position summary, briefing note, or consistent policy draft.
If creating from direction, produce a structured draft that matches the requested stance and audience.

## Edge cases

- If there is only one text, explain that commonality analysis needs at least two comparison units and offer theme extraction instead.
- If there is only one text and the user wants rewriting, move directly into rewrite mode.
- If the user asks for direct rewriting without references, do not block on missing comparison texts; use the default shared pattern and state assumptions briefly only if needed.
- If the user asks for `公众号版`, `小红书版`, or `朋友圈版`, do not ask which structure to use unless there is a real conflict; apply the matching preset by default.
- If overlap is weak, say so directly.
- If the data is noisy, first cluster by topic and only then compare.
- If the user mixes languages, compare by meaning and preserve the original language only in evidence snippets.
- If the rewrite request conflicts with the actual common findings, state the mismatch and offer the closest faithful rewrite.
- If the source texts have strong disagreement, avoid presenting the rewrite as full consensus.
- If the user only gives a broad direction, make reasonable assumptions about structure and tone, then state those assumptions briefly.

## Response style

- Be crisp, analytical, and evidence-aware.
- Use plain language instead of jargon unless the user is clearly working in a specialist context.
- When confidence is limited, say what is uncertain.
- When rewriting, make the output clean and directly usable.
- When creating from direction, make the output purposeful and publication-ready.
