# READY — Master Overview

## Mission 11 final artwork (2026-11-03)

The 11 shared semantic slots and 2 result props now use individual final JPEGs.
Approved EN/ES/FR content and all 32 interactions remain unchanged. Exact tip data
and choices remain application UI. See [visual production report](./MISSION11_VISUAL_REPORT.md)
and [asset manifest](./MISSION11_ASSET_MANIFEST.md) for provenance, QA and limitations.
A follow-up CSS correction keeps wide teaching images above their text on desktop;
no learning or architecture change was required.


> **This is the most important document in the repository.** Every new developer, AI agent, or
> contributor must read it before making any change. It explains what READY is, why it exists,
> how it is built, what principles cannot be broken, and where the project stands today. Someone
> who has never seen the project should understand ~90% of it from this file alone.
>
> It is a **living document** (see §12): update it in the same sprint that changes the product
> philosophy, architecture, navigation, learning flow, or status.

---

## 1. Project summary

**The problem.** A traveler with little or no ability in the local language freezes in ordinary
moments — ordering a coffee, clearing passport control, asking for directions, fixing a wrong
bill. The fear of that freeze is what actually ruins the experience, not the missing vocabulary.

**The target user.** A near-beginner with a real, near-term trip. The pilot persona is a Hebrew
speaker heading abroad who needs **survival English** fast — concretely, "a 60-year-old traveler,
zero English, first time using the app." They have minutes a day, not months, and a deadline.

**Why traditional language learning fails travelers.** Classic apps optimize for the wrong thing:
breadth over depth (thousands of words, none deep enough to use), isolated words instead of usable
sentences, speaking drills that create anxiety before comprehension exists, streak-based
gamification that rewards showing up rather than becoming capable, and no awareness of a trip
deadline. You can "complete" a course and still freeze at the counter.

**Why READY exists.** To make a beginner **demonstrably capable** of surviving the ~10 situations
every trip runs on — in the smallest possible time. Success is a real moment handled, not a lesson
finished.

**The philosophy, in one line.**
> **READY does not teach languages. READY teaches travel confidence.**

## 2. Product goal

**The promise.** A complete beginner studies **~20 minutes a day for ~30 days** (the 30 Bootcamp
missions) and arrives abroad **feeling capable of handling common situations alone**.

**The success metric is not vocabulary.** We do not count words learned. The metric is a feeling
backed by evidence:

> *"I felt confident speaking. I didn't freeze."*

In-app, that feeling is earned through **receipts** — each mission ends by proving a real
situation was survived. Capability, demonstrated, is the product.

## 3. The READY philosophy

Each principle exists to protect the promise in §2.

- **Pareto 20/80.** Teach the 20% of language that covers 80% of real travel moments. Every screen
  must answer: *"What is the fastest way to help this traveler communicate tomorrow?"* If something
  exists only because other apps do it, it is removed.
- **Confidence before knowledge.** We sell the feeling "I can handle this," not a word count. A
  learner who feels safe keeps going; a learner drowning in vocabulary quits.
- **Dialogues before vocabulary.** Phrases are met **inside a live scene** (a café, a border desk),
  so they arrive with context and emotional stakes — the way real language is encountered.
- **Sentences before words.** The unit of learning is a **usable line** ("A table for two,
  please."), not a flashcard. Words are support; sentences are what you actually say.
- **Listening before speaking.** Understanding what you'll *hear* is trained first (expected-reply
  drills). Comprehension lowers fear; forced production raises it.
- **Recovery tools are superpowers.** "Sorry, I don't understand / Can you repeat that? / Please
  speak slowly." are **winning moves**, not failures. They mean you can never truly get stuck.
  They are not a lesson of their own: the tools are reused **inside** the missions' dialogues.
- **Understanding replies > perfect grammar.** Recognizing the barista's follow-up question matters
  more than a flawless sentence. Real conversations are survived by comprehension + recovery.
- **Every learning minute must justify itself.** No filler, no vanity metrics, no busywork. If a
  screen doesn't move the learner toward handling a real moment, it is cut.

## 4. Learning architecture (the flow)

```
ACTIVE   Home (four ways in) → Situations (30) → Mission: Watch → Learn → Practice → Watch again → Victory → Next situation
PASSIVE  Listen: choose a mode (stories · situations · sentences · situation videos) → choose what to hear → listen
```

- **Home** — where am I, and what can I do? The two languages in play, ONE progress number and FOUR
  ways to learn: **Basic words · Situations · Games & stories · Quick listening**. Nothing else.
- **Zero Start ("מתחילים מאפס")** — an **optional, strongly-recommended pre-Bootcamp bridge** for a
  learner who knows *zero* words and can't yet follow the first realistic mission. A short guided
  Pre-A1 path (8 modules, cumulative "one new brick at a time") that ends by **graduating the learner
  into the first real Bootcamp mission** (it never auto-completes the Bootcamp). Experienced learners
  skip it; it is recommended, never forced.
- **Situations** — the heart: the **Core 30** — 30 real-world missions across 5 phases (Foundations → Arrival →
  Everyday Life → City & Conversation → Mastery), listed 1 → 30. Depth before breadth — one situation, taken all the way, per mission.
- **Mission overview** — ONE guided path, with ONE primary button: **Watch** (the video; with no
  video, **Listen** to the conversation in the transcript reader) → **Learn** (the words, sentences
  and expected replies) → **Practice** (respond) → **Watch again** (the reward). The journey is
  shown as a short list, but a first-time learner never chooses between "Learn" and "Practice":
  the button always runs the next step ("start" / "continue learning" / "continue to practice"),
  and after the first viewing the video offers one way forward — never an "I understood
  everything" shortcut. Once the mission is COMPLETED the steps become shortcuts for revisiting.
  Learn and Practice are entries into the SAME unchanged step-flow (`missionFlow.ts`); cold
  checkpoints have no Learn step. "Watched" is not stored, so the Watch step is ticked only for a
  viewing in the current visit. The transcript stays one quiet tap away.
- **Video** — watch the full conversation **before** learning and understand almost nothing. This
  sets up the emotional payoff. (EN Missions 1–3, 6–9, 14 and FR Missions 1–3, 5, 6, 9, 14 ship a video; others
  show "Coming soon.")
- **Practice** — the actual learning: watch/listen → understand → repeat (tools) → recognize
  (expected replies) → answer (quizzes/dialogue) → recover (recovery tools) → a cold-open ambush.
- **Transcript** — the full conversation as a premium bilingual reader with per-line replay: the
  study sheet for quiet review.
- **Victory Screen** — completion **celebrates** (confetti + "20 minutes ago you didn't understand
  this — now watch it again"). The **reward is re-watching** the conversation you now understand;
  the next mission is a quiet ghost action. **Confidence before progress.**
- **Next Mission** — only after the learner has felt the win. The loop repeats, confidence compounding.

Why this order: **Watch (feel lost) → Learn → Watch again (feel progress)** is a far stronger
emotional loop than "learn → get told you're done."

## 5. Application structure (screens)

Primary navigation — **Home · Situations · Listen · Profile** (בית · סיטואציות · האזנה · פרופיל; exactly
four destinations — Stories and the situation videos live inside Listen, the fundamentals under Basic words on
Home). ONE model (`app/nav.ts`) and ONE component (`shared/ui/AppNav`) for every screen size: a floating bottom bar
on phones/tablets, a side rail on desktop (on the inline-start edge — right in Hebrew, left in
English). The bottom bar hides inside a focused flow (an active mission, a game); the desktop rail
stays as a calm way out. READY is used in two modes over the SAME content: **active learning**
(Situations) and **passive listening** (Listen). **Every main screen answers "where am I?" and "what can I
do here?" in about two seconds:** a title, at most one short line, then the choices (the shared
`ChoiceCard` — icon, strong title, one short line, chevron; a row on phones, a two-up TILE — icon and chevron on
top, the words below — from tablets up).

- **Home** — not a coach, not a dashboard: READY ✈️, then ONE compact language row ("אני דובר: עברית ·
  אני לומד: ספרדית" / "I speak: English · I'm learning: Spanish" — the real app and learning languages,
  tap → Languages), then ONE progress ("X% למידה" / "X% learned" — situations completed ÷ the plan, the
  one progress model, with a small buddy beside it), then exactly FOUR large choices: **🔤 Basic words**
  (המילים והביטויים שחייבים לדעת) · **🎬 Situations** (the 30-situation journey) · **🎮 Games & stories**
  (Free learning) · **🎧 Quick listening** (the Listening hub). Each opens an EXISTING area on its first
  screen (never mid-mission, never inside a player); Home owns no content and no state. All four fit the
  first screen of a 360×740 phone, clear of the floating Daily Goal. No readiness ring, no "X of N
  sentences", no next-step card, no promos (2026-11-18 UX simplification pass).
- **Travel Readiness (מוכנות לטיול)** — the one progress model: completed missions ÷ the plan's
  length (`features/bootcamp/readiness.ts`, pure). Never "% of a language", never a hard-coded
  number. It is the number on Home and the "learned X of 30" on Situations. The old detail screen
  (`readiness` view: a ring, "X of Y core sentences practiced", the situations by status) is kept in the
  code but no longer linked — the Situations list itself now shows every situation's status. Capability is
  the motivation — there are no points, streaks, hearts or invented achievement badges.
- **Situations (סיטואציות)** — the 30 real situations and the ONE route to them (internally still the
  `bootcamp` view; the tab and the screen are both titled סיטואציות / Situations). Top to bottom: the title,
  "למדת X סיטואציות מתוך 30" / "You've learned X of 30 situations" with ONE bar, the buddy's ONE
  progress-aware line (0 · 1–25% · 26–50% · 51–75% · 76–99% · 100% — `presenceFor`), then the situations
  themselves, 1 → 30: compact mission cards (number, the mission's own icon, title, objective, status), exactly
  ONE highlighted as "your next step". Nothing stands before Situation 1 — no phase headings, no Foundations
  card, no first-visit pop-up, no "More practice" rows. One column on phones, two on tablets, two or three on desktops
  by width (a card never narrower than 360px).
- **Basic words (מילים בסיסיות)** — the fundamentals, one tap from Home (`features/basics`, the `basics` view):
  🛟 Language foundations (the Foundation sheet) · 💬 the sentence library (by topic: "Introduce myself, Numbers &
  money, Coffee shop and more") · 📝 the words library · 🌱 Start from zero. The same surfaces that used to sit
  above / below the situations, moved — no new content, no second progress store; each one's Back returns here.
  Its FIRST card is **🎬 Beginner videos (סרטוני מתחילים)** (`features/beginnerVideos`, the `beginnerVideos` view):
  six playlists (animals, colors, pronouns, positions, fruit & vegetables, home & kitchen), one video each per
  learning language from `public/videos/beginner/{en,es,fr}/{slug}.mp4`, found by the build-time scan. A missing
  file is "בקרוב" and never a player; "Play all" plays the existing ones in order. Watched ("n / 6 נצפו",
  `ready.beginnerVideos.v1`) is EXPOSURE ONLY — never learned, prior, review, coverage or Core30. See
  [BEGINNER_VIDEOS.md](./BEGINNER_VIDEOS.md).
- **Listen (האזנה)** — the listening hub, three levels and never more than one at a time: **choose a mode** —
  📖 stories · 💬 situations (their dialogues) · 🔊 sentences · 🎬 situation videos in a row — then **choose
  what to hear** (the stories; the situations, numbered like the journey; the sentence groups, conversation
  help last; the topic the learner was in is marked "continue"), then **listen**. Where the hub is lives in
  the app store (`listenPage`), so the Listen tab always lands on the four modes. Playlists are built from
  content that already exists (`features/listen/playlists.ts`; nothing is duplicated). The player: a
  **now-playing** card (sentence in its own direction + translation), prev / play / next, **Repeats (חזרות)**
  1× 2× 3× (how many times a sentence is said — NOT speed), **Continuous play (ניגון רציף)**, shuffle, three
  **listening modes** (app language → target · target only · target → app language) and **Quick listen** (10
  minutes, then it stops itself); choosing a topic starts it there (resuming inside it when the learner had
  left off there). Speech speed is NOT here: the one global speed lives in Profile. A story chosen to be heard
  opens in the story reader already reading aloud; Back returns to the stories.
- **Videos (situation videos in a row)** — the Listening hub's fourth mode: every situation that HAS a video in
  the learning language (the manifest resolver, `missionVideo.ts` — nothing probed, nothing invented) plays in
  journey order, one after another in the same player; previous / next skip around; a clip that fails is
  skipped (safe-skip); "practice this situation" opens its Mission Hub; the end of the run is one calm screen.
- **Reading (📖)** — a reusable reading surface (a supporting screen, reached from Listen's stories and from Games & stories): browse collections →
  story → full-screen reader. First collection **Beginner Stories** (15 A1–A2 stories in EN/FR/ES +
  Hebrew gloss). Three persisted modes (Original / Bilingual / Tap-to-reveal), sentence-by-sentence
  with **Universal Tap** on every Core word and whole-story/per-sentence audio via the shared
  `shared/playback` engine, then a short comprehension quiz. Collection-agnostic + code-split
  (`features/reading/`): future collections (Easy Conversations, News, Recipes, …) are data-only.
- **Zero Start ("מתחילים מאפס", 🌱)** — the guided zero-beginner path, reached from **Basic words** on Home
  (its Back returns there). **Navigation:** it is the `zerostart` view — NOT a
  bottom-nav tab, so the permanent nav auto-hides during lessons (a focused flow with its own back/exit,
  like an active mission). Flow: hub (module list + overall progress + resume) → lesson steps → module
  "I can now…" outcome → graduation screen with a CTA into the first real Bootcamp mission. **Teaching
  model:** 8 cumulative modules (First contact → Me & my identity → Wants & needs → Finding things →
  Buying & paying → Understanding & repair → Essential questions → Readiness checkpoint), each brick
  moving through introduce → recognize → build → recall → mini-dialogue, with rotating exercise types
  (listening recognition, picture recognition, missing-word/cloze, sentence builder) and a badged
  end-of-module mastery stretch; every target-language item has a small per-item replay speaker. The
  checkpoint reuses only material already taught. **Architecture (`features/zerostart/`):** fully data-driven — content
  (`content.ts`: a shared chunk library + modules), pure progress/validation (`zeroStartProgress.ts`),
  persistence (`zeroStartStore.ts`), and the renderer (`ZeroStart.tsx`); audio via the shared
  `shared/audio/tts` engine; personalization via a saved learner name (`{name}` substituted at render,
  no PII in static data). **Persistence:** per-language completed-step ids + completion date + name in
  `localStorage` (`ready.zerostart.v1`); progress is completed-step based (never "screens visited") and
  resumes from the first incomplete step. **Foundation sync:** learning a chunk marks its Foundation
  concept `viewed` (idempotent, deduped — no double-count), so Zero Start and the Foundation library
  share one progress signal rather than competing.
- **Bootcamp** — the **Core 30**: a 30-mission journey in 5 phases (Foundations → Arrival → Everyday
  Life → City & Conversation → Mastery). **Pareto-first:** the smallest amount of language that gives
  the largest amount of real communication — reusable sentence frames (want / need / have / can,
  I'm going to, I think, because) before nouns. A learner who finishes Mission 30 can survive travel
  AND hold a simple human conversation: plans, home and family, hobbies, yesterday, tomorrow, opinions.
  **Mission 1 is Introduce Myself**, Mission 4 is Everyday Core, Mission 30 is A Complete Day Abroad
  Alone. Checkpoints (cold integration days — they test, they never teach) sit at **10 / 18 / 24 / 30**.
  The last three missions teach nothing: 28 (No Subtitles) is heard only — no transcript and no
  translation before the answer; 29 is one evening; 30 is one whole day of real decisions.
  Eight missions are new (4, 12, 13, 16, 20, 21, 23, 25); Restaurant Basics, Hotel Requests and Paying
  Anywhere were merged away; Street Food, Tickets, Wifi/SIM and Souvenirs moved to the **Extended
  Mission Pool** (`plan.ts` `EXTENDED_POOL`, content in `extended.ts`) for a later 31+ track. See
  **[CORE_30_FINAL_CURRICULUM_REPORT.md](./CORE_30_FINAL_CURRICULUM_REPORT.md)** (Curriculum V1.0 —
  locked; AI linguistic review completed, native review still recommended). The **Recovery Toolkit** is
  **not a mission** ("ערכת חילוץ" was removed from the curriculum): it is not a mission,
  a special card, a checkpoint, or part of the count/progress. Only the shared recovery phrases
  survive (`recovery.ts` per language), because other missions reuse them inside their dialogues.
  `plan.ts` (`BOOTCAMP_PLAN`) is the one source of truth for mission count and order.
- **Language buddy (החבר שלך)** — one living character per learning language that is with the learner
  on Home, on the Route, inside missions and when they finish one. It reacts to what they do and,
  over time, changes. The change is a DISCOVERY: the app never names a stage, counts stages or shows
  what it will become. Internally it is a six-stage, cumulative, monotonic progression that is
  deliberately NOT Trip Readiness. It never shows target-language text the learner has not learned
  and never awards growth for an answer.
  See **[COMPANION_SYSTEM.md](./COMPANION_SYSTEM.md)**.
- **Foundation** — reached from **Basic words** ("יסודות בשפה") and from Games & stories — never from the
  top of the situations, never a floating button — opening a bottom sheet of "building block" categories (People, Question Words,
  Connectors, Position, Essential Verbs, Colors, Numbers, Time, Quantity, Quick Responses) → word
  list → word page (translation · native audio · frequency stars · example · "Appears in" missions).
  Pareto "grab the missing brick and keep going": no progression, no gating. It is a **data-driven
  VIEW over the Core Corpus** (categories declared as data in `features/foundation/taxonomy.ts`; no
  new content), so it scales to thousands of words and lights up per language (EN + FR) with no code.
  Three capabilities extend it, all reusing that ONE word sheet: **Universal Tap** (every Core word
  across dialogue, flashcards, Core Words/Phrases and mission drills is tappable → the sheet),
  **Smart Detection** (a non-blocking "🛟 Missing Foundation Brick" nudge for the first unviewed
  building block in a mission — Learn now / Dismiss, never gates; once every brick is learned it stays
  as an always-available **Review** action that reopens the guided session in review mode without
  resetting progress), and **Progress** (motivational
  per-category + overall bars from the words you've viewed; persisted, never gates).
- **Library (formerly the "Core" tab)** — no longer a destination of its own: its content powers
  Situations, Listen and Quick Review, and it stays reachable as a secondary screen (words + sentence
  library) from Basic words and Games & stories (Back returns to whichever opened it). Quick Review's door is the
  first card of Games & stories, shown only once something was practiced. In the sentence library the shared conversation-help phrases
  ("Can you repeat that?") are the LAST group, named **עזרה בשיחה / Conversation help** — never the
  learner's first or default encounter. Inside it: **Core Phrases** is live (every sentence READY teaches, grouped by mission,
  tap to hear) with **🎴 Sentence Flashcards** review (flip/hear/shuffle over the canonical mission
  sentences) and a shared **🎧 Listen Mode** (Parrot Mode), and **Core Words** is live — the **Core
  Corpus (Core 633)** with Browse · **🎧 Listen Mode** · Picture Quiz · Swipe Recall, backed by the real concept pipeline (see CORE-CORPUS.md): 633 language-independent
  concepts (grew from 500 → 511 when the high-reuse connectors/sizes `with/without/and/or/here/there/can/
  more/less/medium/large` were promoted to global Core, then 511 → 532 with the **Core World
  Vocabulary Phase 1**, then 532 → 633 with the **Core World Audit** — everyday world nouns/verbs +
  story animals/objects that recur in beginner stories; see CORE-WORLD-AUDIT.md), 305 game-eligible
  with unique emoji, one offline pack per language. Core Patterns · Common Questions · Emergency · Favorites remain honest
  "coming soon".
- **Mission vocabulary priming** — a "Before we speak" step primes 3–8 building-block words before a
  longer sentence (the foundation missions — registry keys 1–7 and Everyday Core — all languages in parity), with new-vs-review tracking; every mission's
  priming decision is audited in `vocabAudit.ts`. French 70/80/90 number patterns are tested in
  `fr/frenchNumbers.ts`. See VOCABULARY-AUDIT.md.
- **Profile / Settings** — the one home for everything configurable: trip language (opens the
  language screen), app language (English/Hebrew), the single global **speech-speed** control
  (80–105%, default 95%) with Test Voice, appearance (light/dark), and honest "coming soon" rows
  (Google sign-in, statistics, notifications). Nothing configurable lives on Home.
- **Mission overview** — the guided journey Watch → Learn → Practice → Watch again (see §4).
- **Video** — full-conversation player: manual play (no autoplay with sound), inline on iOS,
  replayable, fullscreen; degrades gracefully if the file is missing.
- **Transcript** — bilingual reader: every line, both languages, per-line replay, current line
  highlighted + auto-scrolled; playback driven by the shared **Parrot Mode** engine
  (`shared/playback`) so it also offers repeat, sequential/random and translation on/off.
- **Practice** — the Bootcamp step-flow (talk → tools → expected-reply drills → quizzes → dialogue →
  sentence review → cold open → victory). Unlimited repeats; never "finished."
- **Victory Screen** — the celebratory completion screen (Pareto): confetti + "{Mission}
  completed!" + large action cards (Watch Conversation · Transcript · Practice Again); evidence is
  collapsed behind a tiny "What did I learn?" toggle. Minimal reading, maximum celebration.
- **Feedback system** — one reusable success/error system (burst + glow/shake + synthesized
  chime/tone + haptic) fired by every drill, dialogue pick, quiz and game; wrong answers get a
  redesigned view (your answer · right answer · one-line Why? · Try Again / Continue).
- **Navigation** — `AppNav`: Home / Situations / Listen / Profile; a bottom bar on phones/tablets and a
  side rail on desktop, from one model (`app/nav.ts`). A tab tap always lands on that area's first screen
  (a mission is left, the Listening hub returns to its four modes).
- **Responsive shell** — phones are the reference layout (`app/styles.css`); tablets and desktops are laid out
  by `app/responsive.css`, every rule of which sits in a `min-width ≥ 768px` query, so a phone can never change
  (tested). Column tokens: **`--page-max`** for browse pages (480 → 760 on a portrait tablet, up to 900 on a
  landscape one → 1160 on a desktop → 1240 from 1400px), **`--launch-max`** for the launch pages — Home, Basic
  words, the Listening hub: a few large choices on a centred stage (1040 on desktops) — and **`--focus-max`** for
  focused flows (480 → 640 → 780px), so a lesson, the player and the reader stay one comfortable centred
  column on a wide monitor. Breakpoints: phone < 768, tablet 768–1099, desktop ≥ 1100 (where the rail appears),
  wide ≥ 1400. Launch pages show 2×2 tiles; Situations and the listening lists go two-up (three-up on wide
  desktops); Games & stories two-up / three-up with a short last row centred; a sheet (the Foundation) opens as
  a centred dialog; a story's square cover is shown whole beside its title; on a landscape screen a situation
  video stands beside its controls.
- **Legacy content-pack screens** — the pre-Bootcamp trip-plan product (daily Mission, Words,
  Phrases, Situations, Practice, Session, Emergency, Plan) is retired from the journey: no shipped
  learning language has a content pack and nothing links to these views. They remain only so the
  content-pack systems keep compiling; reached without a pack they show an honest notice and a way
  back to Learn.

## 6. Technical architecture

Each layer has one responsibility.

- **React (`apps/web`)** — the UI. Vite + React 18, mobile-first, RTL-aware, PWA. Screens under
  `src/features/*`; shared UI/audio/i18n/stores under `src/shared/*`; app shell in `src/app/`.
- **TypeScript** — strict, end to end (project references across packages). The content model and
  every entity are typed and shared.
- **Zustand (state)** — `shared/stores/appStore.ts` (routing/`view`, user, content pack, `theme`,
  `uiLang`, `learningLang`), `features/bootcamp/bootcampStore.ts` (active mission, hub/play `stage`,
  progress + receipts in **localStorage**, keyed by stable mission id — `ready.bootcamp.v2.<lang>`), `shared/stores/sessionStore.ts`. Single sources of
  truth — no duplicated navigation, settings, or state.
- **Content Schema (`packages/content-schema`)** — zod-typed `ContentPack` / `ContentItem` /
  `Situation` / memory + review types, shared by web, server, engine, and the pipeline.
- **Concept Layer + Pipeline (`content/`)** — the corpus → concepts → phrases → validated-pack
  toolchain (`content/pipeline`, `content/build.ts`, `content/concepts`, `content/core-corpus`).
  It builds the **Core 633 packs** (`core-{lang}.v1.json`) and the **Italian `it-IT` pack** into
  `apps/web/public/content/`. **Important
  nuance:** the Bootcamp (the actual pilot) is *decoupled* from this — Bootcamp missions are pure
  TypeScript data files, not pipeline output. The pipeline feeds the content-pack app
  (Words/Phrases/Situations), which is currently gated in the English pilot.
- **MongoDB (`server/`)** — the API + seeders (`contentApi`, `seeders`). **Optional** for the pilot:
  the web app is local-first and the Bootcamp needs no server. `ApiProvider` is used only when
  `VITE_API_BASE` is set (server pack → IDB cache → static fallback + background sync).
- **Offline / PWA** — `vite-plugin-pwa` precaches the app shell + content JSON; `LocalProvider`
  (IndexedDB, via `@ready/data`) stores users/plans/events/packs and projects memory state offline.
  Videos are **runtime-cached** (not precached — too large) so first load never waits on them.
- **Videos** — `apps/web/public/videos/{language}/{language}_{displayedMissionNumber}.mp4`:
  the language being learned and the mission number the learner sees (`videos/es/es_4.mp4`). The build
  scans the folders; nothing lists videos by hand. To add one, drop the file in, commit, push, deploy —
  no mission file or code changes. (The file number follows the displayed number, so reordering the
  journey means renaming the affected video files.)
  The Core 30 restructure changed some dialogues that already have a video (see the video migration map in
  CORE_30_RESTRUCTURE_REPORT.md): those videos still play, but await the video audit. Shipped for EN
  missions 1–4, 6–8, 10 and FR missions 1–5, 8, 10; only Mission 1 (EN & FR) injects intro/again
  video steps, the rest surface it in the hub / Videos.
- **Audio preference ownership** — a playback option never affects a screen where the learner
  cannot see or change it. **Global:** speech speed (Profile; `ready.speechRate`), applied to every
  spoken line by the TTS layer — there is no second speed anywhere. **Listen:** repeats, continuous
  play, shuffle, the quick-listen timer (`ready.playback.listen`) and its listening mode
  (`ready.listen.mode`). **Story:** reading mode + voice order (`ready.reading.v1`); it owns no
  engine option, so every sentence is spoken once. **Transcript / word listening:** their own
  controls panels (`ready.playback.transcript`, `ready.playback.words`).
- **Developer diagnostics** — the audio / data badges are not product UI: they render only in a
  development build AND when explicitly requested with `?debug=1` (never in production).
- **Parrot Mode (`shared/playback`)** — ONE content-agnostic listening engine + controls reused by Core Words, Core Sentences and the Dialogue Transcript. A surface supplies a list of items; the engine owns play/pause/resume, sequential/random, repeat ×1–3, translation on/off, continuous loop, playback speed (0.5/0.75/1/1.25×), pause durations, a sleep timer, per-surface listening bookmarks and Screen Wake Lock. Preferences persist; "currently playing" never does (no auto-start on refresh). Pure planning/persistence/sleep are unit-tested; see ARCHITECTURE.md.
- **TTS / audio (`shared/audio/tts.ts`)** — Web Speech with a Chrome keep-alive + visibility resume
  (the "works then stops" fix), a first-gesture unlock, and the **single global speech-rate**
  multiplier applied to every `speak()`. Asset-first playback, TTS fallback.
- **Localization (`shared/i18n`)** — a small dictionary system (English + Hebrew shipped), full
  **RTL** support, and per-language theming. Adding a UI language is one dictionary, zero screens.

## 7. Content system (how the pieces connect)

- **Concepts** — atomic meanings/skills in the corpus (pipeline side); the backbone of the
  content-pack app. Not used directly by the Bootcamp.
- **Words** — vocabulary items; *support*, never the main unit. Surfaced (future) via Core review.
- **Phrases** — usable sentences (`en.phrase.<situation>.<slug>`), the primary "you say" unit.
- **Expected Replies** — what the learner will *hear* (`en.reply.<situation>.<slug>`), trained as a
  first-class comprehension skill before the live dialogue.
- **Recovery Tools** — the shared 8-phrase conversation-help kit (six help tools — don’t understand / say that again /
  speak slowly / one moment / show me / **what does that mean?** — plus "Thank you!" and "Sorry!") (`en.phrase.recovery.*`, in `recovery.ts`),
  reused inside every mission so the safety net stays warm in context.
- **Dialogues** — branching trees (visual-novel, one line at a time). The **happy path** is the
  canonical conversation; wrong picks route to **recovery beats** and rejoin — never a dead end.
- **Moments** — a full situation taken end to end (greeting → order → follow-ups → pay → goodbye).
  A mission is one moment, deep.
- **Cold Opens (ambush)** — a fast, off-script sentence that trains "don't freeze, use a tool."
- **Missions** — pure data combining items + dialogues + a step sequence, registered in `registry.ts`.
  Two authoring forms, one content model: hand-written `dayN.ts` files (per language), and missions
  **authored once for every language** as a `MissionSpec` in `bootcamp/core/*.ts` and built by
  `author.ts` (`buildMission`) — every line carries its English / French / Spanish / Hebrew wording
  side by side, so a language can never lose a turn. `plan.ts` holds the 30-mission metadata — each
  entry has a stable semantic `id` (e.g. `introduce-myself`), a `day` (the stable content-registry
  key — NOT its position; Taxi is still `day: 6` though it is Mission 7), and a display number derived
  from plan order (`missionNumber()`); `transcript.ts` linearizes a tree into its happy path; `types.ts`
  is the model.
- **Core 1500** — the practical-vocabulary surface: an aggregated, audio-enabled view of every
  phrase the missions teach (the "vocabulary engine"), with spaced review planned.

Human-review surface for all of the above: **[BOOTCAMP_CONVERSATIONS.md](./BOOTCAMP_CONVERSATIONS.md)**,
auto-generated from source by `npm run gen:conversations`. The four-language dialogue reference
(**[ALL_LANGUAGES_DIALOGUES_BY_MISSION_V2.md](./ALL_LANGUAGES_DIALOGUES_BY_MISSION_V2.md)** — English / French /
Spanish / Hebrew, mission by mission) is generated by `npm run gen:dialogues-doc`; a test fails if it is stale.

## 8. Current project status (honest)

**Done ✅**
- English Bootcamp pilot, live and validated on a real device.
- The **Core 30** (5 phases, checkpoints at 10/18/24/30), all structurally tested — including turn-for-turn
  parity of every mission across English / French / Spanish (`core30.test.ts`).
- Mission Hub (Practice / Transcript / Video), always replayable.
- Transcript reader (bilingual, per-line replay, play-all).
- Video system (EN 1–3, 6–9, 14 and FR 1–3, 5, 6, 9, 14 shipped; graceful fallback for the rest).
- Victory Screen (confetti, watch-first reward order).
- Product IA: Home (four ways in) · Situations (30) · Listen (hub: mode → content → player) · Profile
  (settings), laid out for phone, iPad and desktop (side rail, 2×2 launch tiles, two- and three-up lists,
  one centred column for lessons, the player and the reader).
- Travel Readiness derived from real mission completion; Quick Review from the real review log.
- **Zero Start ("מתחילים מאפס")** guided zero-beginner path — built, routed, tested (validation +
  progress + store + Foundation-sync). User-facing for the active learning language; graduates into the
  first real Bootcamp mission.
- Offline/PWA (local-first, IndexedDB, runtime-cached video).
- Chrome + Safari speech stability (keep-alive + visibility resume + gesture unlock).
- Concept Layer, content Pipeline, and MongoDB server exist and are green.
- Smart translation rule (real-world names) documented and applied.
- Full docs set + auto-generated conversations file.

**In progress / next 🚧**
- **Core Corpus (Core 633) shipped** ✅ — 633 concept-first entries (two-sided comm/recog scoring,
  RoF, layers, 25 categories) through the real pipeline (concepts → Mongo seed → per-language
  offline packs), powering live Core Words + Picture Quiz + Swipe Recall. **Adding a language is
  content-only** (proven by test). Next: native Hebrew review, per-word audio, French pilot
  realizations, and expansion 500 → 1500 (see CORE-CORPUS.md).
- **English Core content pack** (so Phrases/Situations light up instead of "coming soon").
- **Native (Hebrew) content review** — all mission content is AI-drafted, pending a native pass.
- **Zero Start content native review** — the EN/FR/ES Zero Start chunks/sentences are **AI-authored
  and user-facing, but NOT yet natively reviewed** (no native speaker has proofed the French or Spanish
  phrasing/politeness). Same status as the Bootcamp content: shipped as pilot/Early-Access quality,
  pending a native pass. Do not describe FR/ES Zero Start as native-reviewed.
- **Core review engine** — spaced/weak-word review over Bootcamp sentences (currently browsable only).
- **More mission videos** (EN 1–3, 6–9, 14 and FR 1–3, 5, 6, 9, 14 shipped; remaining missions pending).
- **Auth + sync** (Google sign-in) and per-user server-side settings/statistics.
- **Future languages** (Italian/Spanish/French/Arabic) — infrastructure exists; not user-facing yet.

**Active trip languages**
- **English** (full pilot), **French** (Early Access, AI-drafted) and **Spanish** (`es-ES`, full 30/30
  Bootcamp + Core 633 + Foundation examples, Early Access / AI-drafted, pending native review) are all
  selectable and fully usable. Italian/Arabic and the rest remain honest "coming soon" until their
  reviewed content ships. Adding a learning language stays content-only (registry + mission set + a
  Core pilot pack) — proven again by the Spanish integration.
- **Zero Start availability:** the path ships content for **EN / FR / ES** and is user-facing whenever
  one of those is the active language (parity verified by test: every chunk realizes in all three, and
  every referenced Foundation concept id exists in all three packs). That content is **AI-authored and
  not yet natively reviewed** — it inherits each language's status (EN pilot; FR/ES Early Access), and
  FR/ES Zero Start must not be described as shipped-native or review-complete.

## 9. Development rules (never break)

- **Never bypass the pipeline / hardcode content-pack material.** Content packs come from `content/`.
- **Never duplicate business meaning.** One source of truth per concept (navigation, speed, theme,
  progress). No parallel copies of the same state or setting.
- **Never hardcode language assumptions.** Default/trip language flows from the language registry;
  keep the **English pilot honest** (others "coming soon" unless real content exists).
- **Keep offline working.** Local-first; never make first load depend on the network or a video.
- **Keep mobile-first** and **keep RTL working** (English + Hebrew, mirrored correctly).
- **Never fake native review.** Target-language/Hebrew content is AI-drafted until a native signs off.
- **Never optimize for features over learning.** If a change helps engineering but hurts confidence,
  confidence wins. No meaningless gamification.
- **Do not redesign** Bootcamp pedagogy, the learning engine, the content model, Mongo, the Concept
  Layer, the pipeline, or the review engine as a side effect of UX work.
- **Verify every change:** `typecheck → lint → test → build → smoke` must stay green.

## 10. Project roadmap

**Short term** — native Hebrew review of all mission content; ship the English Core content pack to
un-gate Words/Phrases/Situations; add the Core spaced-review engine; more mission videos.

**Medium term** — Google auth + cross-device sync; per-user settings/statistics server-side; a
lightweight content editor so non-engineers can review/approve missions; richer wrong-answer
explanations; system-preference dark mode.

**Long term** — additional trip languages (turn on the existing multilingual infrastructure once
real, reviewed content exists per language); expanded situation coverage beyond the core 10;
adaptive scheduling tuned to the individual learner and trip date.

## 11. Quick start for new developers

Read, in this order, then start coding:

1. **READY_MASTER_OVERVIEW.md** (this file) — the whole picture.
2. **[READY_PROJECT_STRUCTURE.md](./READY_PROJECT_STRUCTURE.md)** — product rules + app/architecture detail.
3. **[BOOTCAMP_CONVERSATIONS.md](./BOOTCAMP_CONVERSATIONS.md)** — the actual mission content (auto-generated).
4. **[DATABASE.md](./DATABASE.md)** — data + persistence model.
5. **[ARCHITECTURE.md](./ARCHITECTURE.md)** — engineering deep-dive.
6. **[STATUS.md](./STATUS.md)** — build report + what's done.

Verify locally with `npm run verify` (typecheck → lint → test → build), plus `npm run smoke`.

## 12. Living document

This document is the single source of truth for **understanding** READY. Whenever the product
philosophy, architecture, navigation, learning flow, or project status changes, **update this file
in the same sprint.** When Bootcamp content changes, also regenerate the conversations doc:

```
npm run gen:conversations
npm run gen:dialogues-doc
```


### Mission 08 visual integration update (2026-10-29)

Hotel Check-in now has a shared EN/ES/FR hotel artwork system, deterministic floor/room/hour
controls and a 2×2 progressive stay summary. Dialogue, learning order and 34 interactions are
unchanged. Mobile verification and release status: [Mission 08 visual report](./MISSION08_VISUAL_REPORT.md).

## Mission 09 final visual integration — 2026-11-02

Mission 09 now uses 13 canonical semantic images, 2 prop images and 2 supplemental scenes, shared across EN/ES/FR. One continuous store environment replaces the cell-map presentation; four equivalent hit areas retain semantic answer IDs. The ordered S/M/L/XL ladder marks M as current, discounts remain equal text tiles, and Shopping Journey retains its compact grid and reveal timing. Approved dialogue and all 33 interactions are unchanged. Optional talk/receipt images and the opt-in `shopping-store` presentation leave other missions unchanged. See [the visual report](MISSION09_VISUAL_REPORT.md) for validation and asset inventory.

## Mission 10 — Arrival Day, adaptive checkpoint — 2026-11-02

Mission 10 (CHECKPOINT: Arrival Day) is now an ADAPTIVE checkpoint: retrieve first → repair only what
fails → retrieve again in context. One new step kind, `checkpoint`, runs a pure, data-driven state
machine (`features/bootcamp/checkpoint.ts`): DIAGNOSTIC (the whole day: 🛂 border → 🚕 taxi → 🏨 hotel,
14 interactions, nothing taught first; a miss gets one quiet beat — line, meaning, audio — and is
recorded by CONCEPT) → QUICK FIX (only the missed concepts; one supported retry; skipped entirely on
zero misses) → ONE-TAKE (the whole day, no help) → FINAL REPAIR (a card + one retrieval per one-take
miss, until the queue is empty) → 🌍 ARRIVAL DAY COMPLETE. 16 concepts (11 production, 5 comprehension
captures: fare €15 + traffic, room 204 + floor 2, breakfast 7–10, never on screen before their line).
Mastery = every concept answered right at least once with its answer not on screen — no score.
State is plain JSON, saved per mission by the store (`ready.bootcamp.checkpoint.v1.<lang>`), so the
video overlay, leaving and reloading resume exactly; restart / a fresh entry / completion clear it.
Content: `core/arrivalDay.ts` (locked EN/ES/FR dialogue; learner lines are Missions 06–08's sentences,
same id and wording; recovery beats and the elevator ambush removed). Checkpoint-only transparent
recombination: `checkpointAudit.ts` (`learnedBefore` / `unprepared*` unchanged). No new artwork:
M07's road pictures, M08's elevator panel, figures as UI. Strong learner: 28 interactions; gaps add
only their repairs. Tests: `mission10.test.ts` (71); Missions 01–09 and 11–30 byte-for-byte unchanged.

## Mission 11 — Small Talk & Recommendations, full learning flow — 2026-11-03

Mission 11 is rebuilt around its LOCKED EN/ES/FR conversation (unchanged wording) as conversational
RHYTHM: Connect → Share (answer + bounce the question back) → Ask (the learner's own initiative after
"the food here is wonderful") → Close. Journey: `practiceSmallTalk.ts` (`m11Steps`), wired through the
spec (`core/smallTalk.ts`, new optional `facts` / `image` on `MissionSpec`). Briefing = the brief's
Hebrew line + traveller card (🇮🇱 Israel · 🧳 First visit) — nothing about the local, the food or the tip.
Each beat: whole-line cards with their meaning → answered. Partial prior learning: "I'm from Israel." and
"Yes, it's my first time here." (Mission 01, verified by `learnedBefore(lang, 11)`) are ♻️ review cards;
"How about you?" gets its own card; the request builder keeps the prior "Can you" apart from the new
"recommend a place". Mama Rosa / the Old Town first appear on the recommendation card; the Local Tip
("📍 Local tip: ?") fills only after the capture (place, then area; later one combined tap). Then the
local's goodbye by ear → supported
conversation (flow stages + tip card on screen) → the conversation (each turn a real decision; a miss is
re-asked slowly) → no help (natural speed) → video (none recorded yet: safely skipped) → final →
💬 SMALL TALK COMPLETE · 📍 LOCAL TIP FOUND: Mama Rosa · Old Town. 32 interactions. Removed: the
"repeat" recovery tool, the alternative answers, the quiz/tools/review/speed-chain shape and the
unrelated "How long are you here for?". Coverage: `mission11Coverage.ts` (24 chunks, all covered), now
also feeding `learnedBefore` for later missions. Artwork: 11 slots + 2 result props, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION11_ASSET_MANIFEST.md`. Tests:
`mission11.test.ts` (61); Missions 01–10 and 12–30 byte-for-byte unchanged (the old "11–30" pins now
pin 12–30).

### Mission 11 cleanup — invented line removed — 2026-11-03

"You should try the old town." (`reply.talk.you-should-try`) was not part of the locked conversation; it
had been kept only so that Mission 24's "You should take the boat tour." would count as recombination.
Removed from Mission 11 entirely (items, the by-ear drill, generated docs). The by-ear drill is now one
listening check on the local's goodbye (its other meanings are the local's own lines): 32 interactions.
Rule: a later mission's need never justifies inserting language into an earlier one. Mission 24 is
unchanged; "should" (devriez / debería) is not verified prior learning before it in any language, and its
strict vocabulary test now records that gap explicitly (FR devriez, ES debería; EN "should" is met only
in Mission 15's dialogue, which does not count as teaching) until Mission 24's design pass teaches it.
`mission11.test.ts`: 66 tests (incl. the canonical transcript, byte-identical to before the rebuild).

## Mission 12 — Time & Plans, full learning flow — 2026-11-05

Mission 12 is rebuilt around its LOCKED EN/ES/FR conversation (transcript byte-identical to before) as
MAKING PLANS, not clock vocabulary: "We made plans for tonight and tomorrow." Journey:
`practiceTimePlans.ts` (`m12Steps`), wired through the spec (`core/timePlans.ts`). Briefing = the brief's
Hebrew line + the traveller's own availability (☀️ this morning open · 🌙 tonight free · 🌅 tomorrow free)
— nothing the friend will propose. New deterministic UI, rendered by `HotelStaySummary.tsx`
(`splitTimeBoard`): the **Time Strip** (Now · this morning → later → tonight → tomorrow morning; the
current period highlighted; never a fact) and the **live planner** (Tonight: Plan ? / Time ? ‖ Tomorrow:
Plan ? / Meet ?), filled only after the line that reveals each fact: dinner · centre after the
invitation, 20:00 after "At eight" (captured as plain 18:00 / 20:00 / 22:00, no clock), the beach after
the tomorrow-morning line, "leaving early" (no hour) after "we leave early", and "Meet here · 07:00" only
after the LEARNER says "Let's meet here at seven" (their plan, not news). Prime intros now go through
`HotelStaySummary` too (plain text renders exactly as before). Teach once, then transfer: "I'm free
tonight." has a card; "Yes, I'm free tomorrow." has none — it is retrieved against "I'm free tonight";
"What are you doing tomorrow?" is shown beside the friend's own today / tonight questions, then one
swap. One builder: "No problem. / Let's meet / here / at seven." in each language's own chunks (new item
`phrase.time.no-problem-meet` = the locked line). Then the supported conversation (strip + planner) →
the conversation (each turn a real decision; a miss is re-asked slowly) → no help → video (none
recorded: safely skipped) → final ("close your plans") → 📅 PLANS MADE. 32 interactions. Removed: the
"repeat" recovery tool, the alternative "When?", the old review/speed shape and the invented "At ten" /
"At five" times. Prior learning (`learnedBefore(lang, 12)`): numbers, here, centre, eat, come, do you
want, great, perfect; "No problem" (EN/FR only) and "It's very good" (EN/FR) are partial prior. Sentence
ids reused by the Everyday checkpoint are unchanged. Coverage: `mission12Coverage.ts` (26 chunks, all
covered), feeding `learnedBefore` for later missions. Artwork: 14 slots + 1 result prop, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION12_ASSET_MANIFEST.md`. Tests:
`mission12.test.ts` (72); Missions 01–11 and 13–30 byte-for-byte unchanged (the old "12–30" pins now pin
13–30).

## Mission 13 — Home, Family & Daily Routine, full learning flow — 2026-11-06

Mission 13 is rebuilt around its LOCKED EN/ES/FR conversation (transcript byte-identical to before) as ONE
home visit — no rooms or family list, no "going to" grammar. Journey: `practiceHomeFamily.ts` (`m13Steps`),
wired through the spec (`core/homeFamily.ts`). Briefing = the brief's Hebrew line only (no mother, kitchen,
grandmother, tiredness or sleep). The **Home Visit board** (Home: Room ? / Family ? ‖ My evening: Dinner ? /
Feeling ? / Next ?) fills only when the visit reveals it: the living room after the friend's line, mother →
kitchen after the friend says it (captured on semantic room tiles — ids `living-room` / `kitchen`, app-language
captions, shuffled), and dinner → grandmother's, tired, next → home → sleep only after the LEARNER says them.
The **evening route** (🧭 Now: Friend's home → Home · rest → Dinner at grandmother's → Sleep) appears once the
learner says they are going home. The board parser in `HotelStaySummary.tsx` now takes any number of rows per
column and a 🧭 route (Mission 12's planner parses exactly as before). Learner initiative: the sofa and family
questions follow statements, never questions. The one builder is the polite decline (Thanks, but / I'm going to
eat / at my grandmother's — each language's own chunks; new item `phrase.home.thanks-but-grandmothers` = the
locked line). A **Flex Round** (2 interactions: "My mother is in the living room." by ear; after dinner → "I'm
going to sleep.") recombines only words Mission 13 taught and is marked `transferOnly` (new optional step field):
`teachingEncounters` and coverage `encounters` skip it, so it never becomes prior learning, coverage or a course
sentence. Then the supported visit → the conversation (real decisions; a miss is re-asked slowly; the recovery
tool is gone) → no help → video (none recorded: safe skip) → final → 🏠 HOME VISIT COMPLETE. 34 interactions.
Prior learning (`learnedBefore(lang, 13)`): Thanks, "Where is", "I'm going" (EN) / je vais / voy a, eat, with us.
Sentence ids reused by the Everyday checkpoint are unchanged. Coverage: `mission13Coverage.ts` (27 chunks, all
covered, identical with or without the Flex Round). Artwork: 12 slots + 1 result prop, emoji PLACEHOLDERS —
VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION13_ASSET_MANIFEST.md`. Tests: `mission13.test.ts` (68);
Missions 01–12 and 14–30 byte-for-byte unchanged (the old "13–30" pins now pin 14–30).

**Word senses (2026-11-06 fix): same form ≠ same meaning.** Prior learning used to compare bare surface forms,
so French "cuisine" (food, Mission 11: "la cuisine ici est excellente") counted as prior for Mission 13's
"dans la cuisine" (the kitchen). `priorLearning.ts` now has a small sense registry (`WORD_SENSES`: form →
senses, each recognised by cue chunks of its line). A registered form is tracked as `form#sense`
(`cuisine#food`, `cuisine#kitchen`) by `senseWords`, `learnedBefore` (words and `knowsChunk`) and
`unpreparedWords(day, prior, lang)`; a line that decides no sense (`#?`) never counts as learned and is always
flagged. Same form + same meaning is still prior; same form + another meaning is NEW. French kitchen "cuisine"
is now taught by Mission 13's own mother → kitchen card; it is prior from Mission 14 on. Tests: Mission 13 76.

**Mission 14 — Restaurant Meal (registry key 4), 2026-11-09.** One ordinary sit-down meal, deliberately SHORT
(26 interactions: 5 teaching · 5 Waiter Signals · 1 Flex · 5 supported · 5 no help · 5 final). The locked
dialogue is unchanged word for word (transcript fingerprint identical); the tree changed on purpose: every turn
is a real decision (a miss is re-asked slowly), the pasta and "one moment" branches are gone, and the door keeps
its one recovery move ("I don't understand" → "A table? For how many people?" — the only Core turn where it is
met; Mission 28's word audit relies on it). Journey (`practiceRestaurant.ts`, shared by EN / ES / FR): briefing
(two of you, no reservation, chicken without onions, water) → door cards + "a table for two" → table cards ("Are
you ready to order?" = the waiter wants your food order) + the ONE builder (I'll have → the chicken, → without
onions, please.) → drink cards + water → "Anything else?" → "That's all, thanks." (Mission 03's own sentence
`phrase.coffee.thats-all`: used, never re-taught) → "Coming right up!" → ⏳ Later… → "Is everything okay?" →
"Yes, that was delicious! The bill, please." → WAITER SIGNALS (one fast board: what does the waiter want now?
table / food / drink / more / meal check) → FLEX (transferOnly, one round: "a table for four" by ear — "four"
is verified prior learning, "three" is not) → supported meal → conversation → no help → video (EN / FR exist, ES
safe skip) → final → 🍽️ MEAL COMPLETE. The **Restaurant Ticket** (Table / Main / Change ‖ Drink / Order / Bill)
fills only when the learner has said each fact; "Later…" is a scene cue only (app-language note + `mealPhase`
eating → bill), never spoken, never a sentence, never prior learning or coverage. Coverage:
`mission14Coverage.ts` (26 chunks: covered here, verified prior, or context-only waiter lines with nothing to
answer). New sentence `phrase.rest.chicken-no-onions` (the builder's exact line). The board parser treats a row
ending " —" as not yet known. The companion's first visual-board hint for this mission is the waiter's intent
(`MISSION_GAME_INTRO`), not "hear the price". Artwork: 10 slots + 1 prop, emoji PLACEHOLDERS — VISUAL
PRODUCTION REQUIRED (Astra pass): `MISSION14_ASSET_MANIFEST.md`. Tests: `mission14.test.ts` (71); Missions 01–13
and 15–30 byte-for-byte unchanged (the old "14–30" pins now pin 15–30).

**Mission 15 — Food Preferences & Allergies (registry key 13), 2026-11-09.** A deliberately SMALL survival mission
(20 interactions: 1 kitchen check · 4 "What do you do?" situations · 5 supported · 5 no help · 5 final; no Flex).
The locked dialogue is unchanged word for word (transcript fingerprint identical); the tree changed on purpose:
every turn is a real decision (a miss is re-asked slowly), the "Is this spicy?" branch and the repeat / slowly
recovery branches are gone, and a polite "Thank you!" to "Any other allergies…?" keeps its own follow-up ("…is
there anything else I should know?" — Mission 24's word audit relies on its "should"). Journey
(`practiceAllergies.ts`, shared by EN / ES / FR): briefing (the learner's own needs) → cards: "Are you ready to
order?" (Mission 14; in FR / ES the singular "prêt" / "listo" is new, so it is shown once as the allergy card's
context) + "I'm allergic to nuts." → "Any other allergies…?" + "I'm vegetarian." → the kitchen-check line, then
ONE comprehension board: what did the waiter say about the nuts? (not known yet — the kitchen will check) →
"Does it have dairy?" + the cream answer → "I'll tell the kitchen" / "I'll check with them and come right back"
→ WHAT DO YOU DO? (nuts → allergy, no meat → vegetarian, dairy → the question, onions → "Great. Without onions,
please.") → supported → conversation → no help → video (none recorded: safe skip) → final → 👨‍🍳 KITCHEN CHECK
SENT. "Without onions", "Great", please and "Thank you!" are verified prior: retrieved, never re-taught (no card,
no builder). **Safety:** the **Food Check** (My needs ‖ What the waiter said) fills only from the waiter's lines;
the nuts go from "?" to "Kitchen checking…" and STAY there — the state's nut status has no "safe" value, and no
copy, tile, receipt or result says safe. The board parser treats a row ending "…" as still pending. Six
off-scope sentences (is-spicy, not-spicy, contains-nuts, let-me-check, make-without, anything-else-allergic) are
archived in `retired.ts`; six whole waiter lines are new hear items. The companion's board hint is "Hear the waiter
— and tap what he really said." Coverage: `mission15Coverage.ts`. Artwork: 5 slots + 1 prop, emoji PLACEHOLDERS —
VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION15_ASSET_MANIFEST.md`. Tests: `mission15.test.ts` (61);
Missions 01–14 and 16–30 byte-for-byte unchanged (the old "15–30" pins now pin 16–30). The same release commits
the user's re-recorded videos en_1, en_2, en_3, en_6, en_7, fr_3, fr_5, fr_6 (verified H.264 / AAC, byte-exact).

**Optional exposure ≠ guaranteed learning (2026-11-09 fix).** Mission 15 keeps its optional branch (a polite
"Thank you!" → "…anything else I should know?"), but nothing the learner can skip counts any more: coverage
(`encounters`) counts only a conversation's guaranteed path (`cinematicTranscript`) — and only lines the learner
actually picks as retrieval — and the City-phase word audit (`practiceCity.test.ts`) counts only that path as
"met". `learnedBefore` already ignored conversations entirely, so "should" was never verified prior learning —
only that test-level "met" audit had leaned on the branch. "should" / "devriez" / "debería" is now NEW in Mission
24 (City & Conversation): one context card (`SceneSpec.prime`, a generic checkpoint option) shows "You should
take the boat tour." right before the chat that uses it — no grammar. Missions 01–23 and 25–30 byte-for-byte
unchanged; both locked dialogues unchanged. The same rule surfaced one recorded gap: French "celui(-là)" in
Mission 19's fast correction is met only in Mission 19's own optional branch (flagged in its test; the answer there
is "Can you repeat?").

**Mission 16 — Hobbies & Free Time (registry key 33), 2026-11-10.** SHORT, VISUAL, TRANSFER-DRIVEN: a reusable
preference system (ask what someone does for fun → love / like / don't like → usually + when → want to try → ask
back), not a hobby word list and no grammar (no like + -ing, want + infinitive or frequency adverbs). 22
interactions (10 teaching · 5 no help · 7 final) + the conversation, run ONCE (supported, translations on); no
Flex, no builder, no review deck. The locked dialogue is unchanged word for word (transcript fingerprint
identical); the tree changed on purpose: the "what-mean" recovery branch is gone and every turn is a real decision
(a miss is re-asked slowly). Journey (`practiceHobbies.ts`, shared by EN / ES / FR; the spec is still
`core/hobbies.ts`): briefing (the learner's own preferences, the brief's Hebrew) → whole-line cards for each
function → **SORT YOUR HOBBIES**, the one game: five moments, one per hobby, each identical (the hobby's picture
above four category tiles LOVE / LIKE / DON'T LIKE / WANT TO TRY; the learner HEARS their own line and places the
hobby) → a Morning / Afternoon / Evening time choice for "I usually draw in the evening" → one "too" reply → the
diving school (comprehension card) → **"Do you like diving?" with NO card** — built from the friend's "Do you
like ___?" (asked three times) and "diving" (coverage: `M16_TRANSFER`) → the plan (one check: tomorrow) → the
conversation → no help (love · when · don't like · want to try · ask back) → video (none recorded: safe skip) →
final (ask · love · like · when · don't like · want to try · ask back) → 🎯 FREE TIME MATCH. **My Free Time** (a
two-column board: yours ‖ your friend's, plus the plan route) starts empty and fills only as the mission
reveals it: your hobbies when YOU place them, Drawing → Evening after the time choice, the friend's facts when
the friend says them; serialisable state `freeTimeState` (hobbyPreferences love / like / dislike / wantToTry,
drawingTime, friend, divingSchoolKnown, tomorrowPlan). Verified prior (`learnedBefore(lang, 16)`): Hi, Yes, No,
Great, Nice, "I like", and "Do you like" in English. One generic addition: `VisualMatchRound.picture` (what a round
is about, drawn above the tiles, never an answer). Learner sentence ids unchanged (the Everyday checkpoint's two
reuses intact); the friend's lines are whole-line hear items (four ids kept with their whole line, four new);
"Me neither!" alone is archived in `retired.ts`. Coverage: `mission16Coverage.ts`. Artwork: 7 slots (friends,
five hobbies with equal treatment, the diving school) + 1 prop, emoji PLACEHOLDERS — VISUAL PRODUCTION REQUIRED
(Astra pass): `MISSION16_ASSET_MANIFEST.md`. Tests: `mission16.test.ts` (65); Missions 01–15 and 17–30
byte-for-byte unchanged (the old "16–30" pins now pin 17–30).

**Mission 17 — Supermarket & Everyday Shopping (registry key 16), 2026-11-10.** A MINIMAL, VISUAL, FAST
supermarket sprint and the shortest teaching mission yet: 18 interactions (10 teaching · 3 no help · 5 final)
plus the conversation, run ONCE (supported). The locked dialogue is unchanged word for word (transcript
fingerprint identical); the tree changed on purpose: the "Do you have bread?" branch and the repeat / show-me
recovery branches are gone, and every turn is a real decision (a miss is re-asked slowly). Journey
(`practiceSupermarket.ts`, shared by EN / ES / FR; the day files keep the sentences and the dialogue): briefing
("buy milk", nothing to discover given away) → **Shelf Scan**: EXACTLY six essentials (milk, water, bread,
cheese, eggs, apples; bread is just "bread") on one word card, then three recognition rounds (hear the word, tap
the picture, three tiles each, no product the answer twice) → "Can I help you find something?" + "Where is the
milk?" → "Where is the bread / cheese?" (a `transferOnly` swap: never in the dialogue, never teaching or
coverage) → the **Aisle Finder** (deterministic tiles 1–3 × ⬅️ / ➡️: aisle 3, on the left) → a SILENT checkout
cue → "Is that everything?" + "Just this, thanks." → "Do you need a bag?" + "Could I get a bag?" → the card
(one cashier-signal board) → the conversation → no help (where is · just this · a bag) → video (none recorded:
safe skip) → final micro run (find → aisle → just this → bag → card) → 🛒 QUICK SHOP COMPLETE. The **🛒
Supermarket sprint** (🔎 Find → 📍 Locate → 🧾 Checkout → 🛍️ Bag → 💳 Pay) is a staged journey on the board;
"📍 Aisle 3 ⬅️" appears only after the assistant says it. Serialisable `sprintState` (productsSeen, milkFound,
aisleKnown, checkoutReached, bagRequested, paymentDone, phase; no cart). "Thank you!" is the toolkit's: prior,
no card, no drill. No prices, no payment methods, no receipt, no Flex, no builder, no grammar. Generic
additions: `transferOnly` on swap steps (skipped by teaching and coverage like the other transfer checks) and
the sprint as a third staged journey in the board renderer. "Over there, on the left." and "Sorry, we're sold
out." are archived; "Do you have bread?" stays an (untaught) Mission 17 sentence only because the Everyday
checkpoint reuses it as a wrong option. The old `practiceEveryday.ts` (Mission 17's previous flow) is removed.
Coverage: `mission17Coverage.ts` (+ the six essentials as recognition concepts). Artwork: 9 slots + 1 prop, emoji
PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass): `MISSION17_ASSET_MANIFEST.md`. Tests:
`mission17.test.ts` (63); Missions 01–16 and 18–30 byte-for-byte unchanged (the old "17–30" pins now pin 18–30).

**Mission 18 — CHECKPOINT: Everyday Day (registry key 17), 2026-11-10.** Rebuilt as a SAMPLED adaptive
checkpoint — try first, teach only after failure — on the Mission 10 engine (`checkpoint.ts`) with opt-in
`adaptive` rules, so Mission 10 behaves exactly as before. **Quick scan:** six core probes (coffee order,
preference, plan & time, find an item, the bag, the restaurant order), nothing taught first; each line is
recalled before its options are shown, and "💡 Help" shows a hint and marks the answer ASSISTED; a miss is
noted, not shown. **Quick fix:** only the misses — one card, one retry each (REPAIRED or UNRESOLVED, never a
loop); zero misses → zero quick fix. **One-take day:** ☕ Morning → 👋 Plans → 🛒 Supermarket → 🍽️ Dinner, the
four locked scenes once (15 learner lines + 2 comprehension captures: aisle 3 / left, the card); a first miss
is re-asked slowly, a second shows the line and gives one supported pick — the day goes on. "At the checkout…"
and "Later…" are silent `sceneCue`s on their turns (text, never speech; no sentence, concept or interaction).
**Final repair:** at most two of the one-take's misses, by survival priority (restaurant order → supermarket →
paying → plans → preferences), once each. **Report:** a deterministic `checkpointReport` from the attempt log
(so a restore reads the same): 🟢 READY (0 core needing review · ≥ 4 independent probes · ≤ 1 core line
shown in the one-take) · 🔴 REVIEW NEEDED (2+ core needing review) · 🟡 ALMOST READY otherwise; five rows
(Order & pay · Plans & time · Preferences · Shopping · Restaurant) say Independent / Needed help / Recovered /
Needs review — never a score. **No video:** the plan entry carries `video: false`, and the resolver then never
looks for a file. Prior-learning audit (`learnedBefore(lang, 18)`, per language): no unknown word anywhere;
learner lines are taught chunks except named compositions of verified parts ("Yes, I'm free tomorrow." in all
three; "I'm tired. I'm going home." in EN / FR). "three / trois / tres" is prior only through Mission 17's aisle
card — Mission 02 (its market conversation: five, two, eight) never taught it; no infrastructure bug. "Do you
have bread?" (never taught) left the checkpoint: "Where is the milk?" is the wrong option at the bag question;
the sentence stays an untaught Mission 17 item. New spec file `core/everydayDay.ts`. Tests: `mission18.test.ts`
(52); Missions 01–17 and 19–30 byte-for-byte unchanged (the old "18–30" pins now pin 19–30).

**Mission 19 — Public Transport: Catch Your Train (registry key 18), 2026-11-10.** One train journey, not a
transport vocabulary lesson: 20 interactions (8 teaching · 4 no help · 8 final) plus the conversation, run ONCE
(supported). The locked dialogue is unchanged word for word (transcript fingerprint identical); the tree changed
on purpose: the "When's the next one?" and repeat / slowly branches are gone, "Thank you!" no longer skips the
platform question, and every turn is a real decision (a line from another moment, re-asked slowly). Journey
(`practiceTransport.ts`, shared by EN / ES / FR; the day files keep the sentences and the dialogue): briefing
(the centre, the museum — nothing the station will say) → "Where are you headed?" + "One ticket to the centre,
please." (one whole line, one retrieval) → "Single or return?" + "Single, please." (a ➡️ one-way / ↔️ there-and-back
board, then the answer) → "€3 · every 10 min" (ONE combined fare board) → "Which platform?" → "Platform two.
Straight ahead." (the Platform Finder: six ordered tiles, platforms 1–3 × ⬆️ / ⬅️) → "Hop on" + "Does this stop at
the museum?" → "three stops" (the stops board, 🛑 1 · 2 · 3) → "your stop is next" (card only) → the conversation
→ no help (the four tools) → video (none recorded: safe skip) → the final ride (4 said · 4 understood: ticket,
single, fare, platform, find it, museum check, three stops, get off) → 🚆 RIDE COMPLETE. The **🚆 Your ride**
travel ticket is the two-column board (Destination · Ticket · Price · Every ‖ Platform · Museum · Get off), "?"
until a line has said it, plus a 🧭 route strip (Start → 1 → 2 → 🏛️) once the stop count is heard; reveal tests
pin that no fact appears before its line, in teaching and again in the final. Serialisable `rideState`. Prior
audit (verified, per language): 2 / 3 / 10 are prior everywhere (Missions 02, 17, 08 — "three" only through
Mission 17's aisle), "straight ahead / todo recto / tout droit" is prior (Mission 05), "Thank you!", "Hello" and
"the centre" are prior; ticket, platform, single, return, every, train and museum are not — and "airport" is not,
so there is no transfer round. French "prochain" is not prior (Mission 06 said "suivant"). "Thank you!" is the
toolkit's: no card, no drill. No transport deck, no other ticket type, no money drill, no Flex, no builder, no
grammar. Archived: "When's the next one?", "Platform two.", "Every ten minutes.", "Your stop is next." (the whole
staff lines replace the fragments). KNOWN GAP (flagged, not fixed — Missions 20–30 untouched): "It's three
stops." and "You're going the wrong way." stay untaught Mission 19 sentences because the City checkpoint
(Mission 24) reuses them; the old Mission 19 listening drill that taught "wrong way" is gone, so Mission 24's
speed correction now rests on a line no earlier mission teaches as guaranteed learning. Removed:
`practiceCity.ts` (the old Mission 19 flow). Coverage: `mission19Coverage.ts`, registered as prior for later
missions. Artwork: 6 slots + 1 prop, emoji PLACEHOLDERS — VISUAL PRODUCTION REQUIRED (Astra pass):
`MISSION19_ASSET_MANIFEST.md`. Tests: `mission19.test.ts` (66); Missions 01–18 and 20–30 byte-for-byte unchanged
(the old "19–30" pins now pin 20–30).

**Daily Goal — the global practice timer (`features/dailyGoal/`), 2026-11-17.** A small floating timer for the
whole app, owned by NO mission: mounted once at the app shell (`App.tsx`, outside the screen switch), so no
route, tab, mission, checkpoint or tool resets or pauses it. Tap "⏱ Daily goal" → pick 5 / 10 / 15 minutes →
it starts at once ("⏱ 4:21 / 10m", brand colour) → at the goal ~1 s of confetti (the app's own `.confetti`)
and it turns green "✓ 12:48" — and keeps counting. Never red, no streak, XP or score. Layers:
`dailyGoalTime.ts` (local-date key — the learner's LOCAL calendar day, never UTC; `M:SS` / `H:MM:SS`),
`dailyGoalStorage.ts` (the versioned record `ready.dailyGoal.v1` = `{ v, date, goalMinutes, activeMs,
celebratedForDate, updatedAt }`, validated on read — corrupt, foreign-version or impossible values fall back to a
clean day; `ready.dailyGoal.owner.v1` = the counting tab; per-tab `sessionStorage` flag
`ready.dailyGoal.session.v1`; behind interfaces so an account sync can replace localStorage later),
`dailyGoalEngine.ts` (the ONE place that decides what counts — no DOM, no React), `useDailyGoalTimer.ts` (the
page wiring + `useSyncExternalStore`, so the 1 s update re-renders the bubble only) and `DailyGoalTimer.tsx`
(bubble, panel, confetti; its own error boundary renders nothing on a crash). Active time is never a tick
counter: stored `activeMs` + (end − countingSince) for the one running interval, where `end` is now but never
later than 2 min after the last activity (pointerdown / keydown / touchstart / wheel / scroll on the document,
capture phase — mouse movement does not count) and never later than the last moment the page was seen alive (a
sleeping device or frozen tab is excluded: >10 s of silence). Counting needs a goal, today's session switched on,
a visible page, recent activity and being the counting tab (the last READY tab the learner used — another tab
stops at once via the `storage` event; never double-counts). Checkpoints every ~12 s plus a flush on hidden,
idle, pause, goal change, `pagehide`, day change. A refresh within 2 min continues the open session; a tab opened
later (or the same day, hours later) shows the stored time PAUSED and never starts by itself ("Resume"). At local
midnight: time, completion and celebration reset, the goal stays, nothing starts. Confetti once per day
(`celebratedForDate`), only in the tab that counted; `prefers-reduced-motion` → no confetti, just green ✓.
Placement: the inline-end bottom corner (bottom-right in English, bottom-left in Hebrew), 12 px from the edge
(24 px on desktop), floating just above whichever fixed bottom bar shares that corner — nav bar, an action zone's
CTA (measured from layout, so an entry animation can never leave it on the CTA), the reader transport — and in
the free corner beside a centred CTA on wide screens. z 85: above learning surfaces, below sheets / modals.
Tests: `dailyGoal.test.ts` (46). Real-Chrome QA (CDP, real taps / tabs / reloads, accelerated clock): a 44-check
click-through of every behaviour and a 54-screen placement matrix (360 / 390 / 430 × HE / EN) — never on a bar,
nothing under it at full scroll; at rest, scrolling content passes beneath it as it does beneath the fixed bars.

## UX simplification pass — Home, Situations, Basic words, the Listening hub (2026-11-18)

Real users did not immediately know what to do, so the structure — not the look — was simplified: every main
screen answers "where am I?" and "what can I do here?" in about two seconds (a title, at most one short line,
then the choices; the same white cards, lavender background, purple brand, mascot and bottom navigation).
**Home** = READY ✈️ · one language row ("אני דובר: עברית · אני לומד: ספרדית") · ONE progress ("X% למידה" —
situations completed ÷ 30) · FOUR choices (🔤 Basic words · 🎬 Situations · 🎮 Games & stories · 🎧 Quick
listening), all in the first screen of a 360×740 phone and clear of the Daily Goal; the readiness ring, the
sentence count, the next-step card, the Free-learning and Quick-listen promos and the zero-start link are gone
from it. **Situations** (the tab is now "סיטואציות" / "Situations"; the route id stays `bootcamp`) = title ·
"למדת X סיטואציות מתוך 30" + one bar · the buddy's one progress-aware line · Situation 1. The Foundations
phase heading, the "יסודות בשפה" card, the one-time Foundations pop-up (`FoundationOnboarding`, removed) and
the "More practice" rows no longer stand before (or after) the situations. **Basic words** (new `basics` view,
`features/basics/BasicWords.tsx`) holds those fundamentals: the Foundation sheet, the sentence library (by
topic), the words library, Start from zero — the same surfaces and stores, moved. **Games & stories** (Free
learning) keeps its seven tools; its title now matches its Home card, it has a Back, and it is the new door to
Quick Review (only once something was practiced). **Listen** ("האזנה") = four modes → content → player:
stories (a story opens in the reader, already reading aloud), situations' dialogues and sentence groups (the
existing player: transport, repeats, continuous, shuffle, the three listening modes, quick listen), and
**situation videos in a row** (`Videos` rewritten: manifest-only, journey order, auto-advance in one player,
safe-skip, practice-this-situation). The shared `VideoPlayer` gained optional `autoPlay` / `onFailed`
(missions pass neither). No mission content, dialogue, prior-learning, coverage, interaction count, checkpoint,
FSRS, video-resolution, sentence, translation or audio-engine change; no progress store added or reset.
Tests: `app/uxSimplification.test.ts` (30) plus updated nav / copy / free-learning / companion / review / listen
tests. Real-Chrome QA (CDP, real taps): a 63-check click-through and before/after screenshots at
360 / 390 / 430 × HE / EN plus desktop.

## Responsive pass — phone, iPad, desktop (2026-11-18)

Phones were approved and stay exactly as they are; on iPads and desktops the same screens felt like a phone column
floating in a large canvas. A presentation-only pass lays them out for the space they have —
`app/responsive.css`, loaded after `styles.css`, every rule inside a `min-width ≥ 768px` query (tested), so no
phone can change through it. No content, copy, route, navigation, store, Daily Goal, mission or engine change.
- **Launch pages** (Home · Basic words · the Listening hub) — a centred stage (`--launch-max`, 1040px on desktops)
  of 2×2 tiles: the same `ChoiceCard`, set as a tile (icon and chevron on top, title + one line below, ≥ 160px
  tall). Home's language row becomes a centred pill; the progress card and the buddy grow with the room.
- **Browse pages** — Situations two-up on tablets and laptops, three-up on wide desktops (a card never under
  360px; titles wrap at whole words); the listening lists likewise; Games & stories two-up / three-up with a short
  last row centred; the sentence library's three review cards in one row.
- **Focused flows** — one comfortable centred column (`--focus-max`): the listening player shares it with its
  title; the story reader shows its square cover whole, beside the title (it was cropped into a strip); on a
  landscape screen a situation video stands beside its title and controls, as tall as the screen allows; in a
  mission two answer tiles stay a pair (≤ 540px), picture grids ≤ 640px, mission pictures up to 560px.
- **Dialogs and shell** — a sheet (the Foundation, reading settings) opens as a centred dialog from 768px; on
  desktops each page's first row sits level with the rail's READY, and cards answer a pointer with a soft shadow.
  Portrait tablets keep their 760px column; a landscape tablet's grows to 900px.
- **One fix that also reaches phones**: the story player's ⚙ inherited `.btn-secondary`'s `width: 100%` and
  pushed the "✓ Quiz" button off-screen at every width; it now sizes to its icon.
QA in real Chrome at 360 / 390 / 430 / 768 / 820 / 1024 / 1280 / 1440 × HE / EN, 23 screens each: no horizontal
overflow, nothing on the rail, the Daily Goal never on a fixed control (CTA, transport, bar, rail) and nothing under
it at the end of any scroll; phone screens pixel-identical to before except the story player.

## Mission 20 — Past & Recent Events: tell your yesterday (2026-11-24)

The learner does not study a tense: they understand what a friend asks about their yesterday (and last month), answer
it, and turn the question back. The conversation is locked word for word (EN / ES / FR; Hebrew support from the brief).
- **Four production tools** — I went to ___ · I saw ___ · I ate ___ · What did you do yesterday? (the ask-back: the
  conversation keeps the locked line "It was good. And you? What did you do yesterday?", but teaching, no help and the
  final retrieve the question ALONE — a reusable tool, not a memorised line). "It was great" and "I stayed in ___" are secondary: one card, one small check, the
  conversation and one final answer each. The friend's own day ("Me? Nothing! I was tired. I slept all day.") is one
  comprehension moment.
- **The Yesterday Story** — the one game object: a compact two-column story (🗓️ yesterday: 📍 went · 👀 saw · 🍽️ ate ·
  ⭐ it was ‖ 📅 last month: 🛏️ stayed), "?" until the learner has heard and answered the line that says it. The
  friend's questions are played and the learner taps WHICH PART of the story is asked about — the question's function,
  never its grammar ("Where were you?" → 📍, "Where did you stay?" → 🛏️).
- **Transfer, verified prior** (`learnedBefore(lang, 20)`): one small swap each for went (the beach), ate (chicken) and
  stayed (a hotel); the final is ANOTHER day — the same questions with the centre, the museum, chicken and a hotel —
  every detail met in Missions 01–19 in every language. No grammar, no builder, no Flex Round, no vocabulary deck.
- **21 interactions** (the hard ceiling): 8 teaching / comprehension · 3 transfer · 4 no help · 6 final. The video
  step uses the standard resolver (`{lang}_20.mp4`; none exists yet — safely skipped). Artwork: semantic emoji slots;
  production art pending (docs/MISSION20_ASSET_MANIFEST.md). Missions 01–19 and 21–30 are byte-for-byte unchanged — the
  four Mission 20 sentences later missions reuse keep their id and wording.

## Mission 21 — Future Travel & Plans: talk about what happens next (2026-11-27)

The learner does not study a future tense: they already know their next trip, and learn to understand what a friend
asks about it, say the right part, and ask back. The conversation is locked word for word (EN / ES / FR; Hebrew
support from the brief).
- **Four production tools** — I'm going to ___ · I'll be there for ___ · I want to ___ · Where are you going next? (the
  ask-back: the conversation keeps "And you? Where are you going next?", but teaching and no help retrieve the question
  ALONE). "After that I'm going to ___", "Tomorrow morning I'm going to ___" and "I want to travel by ___" are the same
  tools reused — never tools of their own. The friend's own plan ("Me? I'm going home. Have a great trip!") is one
  comprehension moment.
- **✈️ MY NEXT TRIP** — the one game object: the learner's OWN plan (📍 next · ⏳ for · 🎯 want to · 🏍️ also ‖ 🗓️ ➡️ after ·
  🌅 tomorrow morning), so it is shown from the start (not an information gap); a part is ticked ✓ once the learner has
  said it. The friend's questions are matched to WHICH PART of the plan they ask about ("Where are you going next?" →
  📍, "What are you doing tomorrow morning?" → 🌅 — not 🎯). What the friend says is never shown before it is heard.
- **Verified prior, used — not re-taught** (`learnedBefore(lang, 21)`): "I'm going to ___" (Missions 12–13), "I want to
  ___" (Mission 16), "how long" / "two weeks" (Mission 06), "Anything else?" (Mission 03), "tomorrow morning" (Mission
  12), "I'm going home" (Mission 13). Same form ≠ same meaning: "we'll miss you" is new (Mission 05's "you can't miss
  it" is another sense — registered in `WORD_SENSES`).
- **The final is ANOTHER TRIP** — the same questions, a new plan, every detail verified prior in every language:
  Argentina · a week · the museum · trying diving · the beach · the station. No grammar, no builder, no Flex Round,
  no swap, no vocabulary deck.
- **20 interactions** (the hard ceiling; Mission 20 used 21): 10 teaching / comprehension · 4 no help · 6 final. The
  video step uses the standard resolver (`{lang}_21.mp4`; none exists yet — safely skipped). Artwork: semantic emoji
  slots; production art pending (docs/MISSION21_ASSET_MANIFEST.md). Missions 01–20 and 22–30 are byte-for-byte
  unchanged — the five Mission 21 sentences Missions 24 and 30 reuse keep their id and wording.

## Mission 22 — Fixing Problems: notice → explain → ask for a fix (2026-11-27)

Two locked scenes, ONE skill. The learner meets four problems — the wrong meal, charged twice, the air conditioning,
a noisy room — as four examples of the same system: ⚠️ notice · 🗣️ explain · 🛠️ ask for a fix. The conversations are
locked word for word (EN / ES / FR; Hebrew support from the brief; the "Later…" cue is shown, never spoken).
- **Four production tools** — This isn't what I ordered. · I think there's a mistake. · ___ isn't working. · Can you fix
  it? "Can I change rooms?" gets ONE meaningful retrieval (sometimes the fix is an alternative); "I ordered the pasta",
  "I was charged twice", "There's a problem with my room", "My room is very noisy" are secondary — a card and the
  conversation; "No problem, thank you." is verified prior — the conversation carries it.
- **🧰 FIX IT** — the one game object: the learner's own problems (ordered 🍝, got 🥩 · charged twice · AC · noisy),
  shown from the start; each moves ⚠️ → 🗣️ (said) → ✅ the staff's solution, and a solution reaches the board only once
  it has been heard AND understood ("what did they do?": 🍝 the right meal · 💰 money back · 🍰 dessert · 👨‍🔧 someone
  comes · 🔑 another room). The hotel is a marked transition: another place, the same skill.
- **Transfer, verified prior** (`learnedBefore(lang, 22)`): one not-working swap — the KEY (Missions 04, 08); the final
  is NEW PROBLEMS — you got fish (Mission 20) though you ordered chicken (Mission 14), the key isn't working, the new key
  is for room 204 (Mission 08) though yours is 305. Same form ≠ same meaning: "right", "change" (money) and ES "cuenta"
  (the bill ≠ "por cuenta de la casa") are audited; "working" was never met before.
- **21 interactions** (ceiling 22): 12 teaching / comprehension · 4 no help · 5 final; never two card screens in a row.
  The video step uses the standard resolver (`{lang}_22.mp4`; none exists yet — safely skipped). Artwork: semantic emoji
  slots; production art pending (docs/MISSION22_ASSET_MANIFEST.md). Missions 01–21 and 23–30 are byte-for-byte
  unchanged — every Mission 22 learner sentence the checkpoints reuse keeps its id and wording.

## Mission 23 — Opinions, Feelings & Reactions: a real social decision (2026-11-28)

Not "opinion vocabulary", not "emotions": the learner decides what to do with a friend. 🚤 a boat tour or 🚶 a walking
tour? The conversation is locked word for word (EN / ES / FR; Hebrew support from the brief).
- **Five production tools** — the social arc OPINION → DISAGREE → REASON → MAYBE → YES: I think it's too expensive. ·
  I don't think so. · Because it's only one hour. · Maybe. I'm not sure. · Okay, let's do it. "Yes, I like it." is
  verified prior (a confidence moment, never re-taught); "At six? That's strange." and "I'm tired" are secondary.
- **🎟️ PICK A TOUR** — the one game object, and an information gap: most facts come from the friend, so each stays "?"
  until heard (€50 · 1 hour · free · 06:00 · 2 hours); the learner watches the decision move: 🚤 👎 · 🚶 👍 → 🤔 → ✅.
- **Same form ≠ same meaning** — "free" (no cost) is not the "free" (available) of Missions 12 and 16: taught on its card,
  checked against the other sense, registered in `WORD_SENSES`.
- **ANOTHER PLAN** — the final: the museum (twenty minutes) and the beach, another arc (maybe → no → yes), the same
  five tools; no canonical fact, every detail verified prior.
- **Budget** — 17 interactions, 54 taps; no grammar, no builder, no Flex, no vocabulary deck, no score.

## Mission 24 — CHECKPOINT: City & Conversation: a day in the city, adaptive (2026-11-29)

Not a review lesson: a short, adaptive proof that the learner can handle one connected day — 🚉 get around → 🧭 talk to
locals → 🍝 fix a problem → 💬 catch up — without freezing.
- **⚡ City Scan** — six quick comprehension checks of what people actually say (ticket type, schedule, a free
  recommendation, what you ordered, yesterday, how long). No teaching first, no verdict.
- **🩹 Quick Fix** — only what the scan missed: the line and its meaning, then one fresh check. A strong learner never
  sees it.
- **🗺️ City Run** — the four locked scenes, once. A miss: the same line again, slowly; a second: one tiny cue; the
  conversation goes on.
- **🔀 City Mix** — transfer: the same functions with new, verified-prior details (airport, market, chicken, beach,
  Argentina, Hanoi).
- **🔧 Final Fix** — only what is still unresolved, one reminder and one fresh check each.
- **✅ City Ready** — six capabilities, ✓ or "✓ Fixed during the run". No score, no percentage, no XP, no streak, no timer.
- **Budget** — clean run: 28 interactions, 35 taps; repairs appear only for real gaps.

**Patch (2026-11-29).** Scan 3 is now "It's free." (FREE = NO COST; "available" is the wrong sense), so no scan check
needs "should". The run's first recommendation line carries one non-blocking chip, "💡 Recommendation" / "💡 המלצה";
nothing else changed (28 interactions, 35 taps). "should" is comprehension-only context, not prior learning.

## Mission 25 — Lost / Stolen / Police: one survival story (2026-11-29)

📱 PHONE GONE → 🔎 LOST OR STOLEN? → 👮 FIND POLICE → 📝 FILE THE REPORT → two conversations → ⚡ NO HELP → 📁 ANOTHER CASE
→ ✅ CASE STARTED. Five tools said whole (can't find · I think it was stolen · police station · my phone was stolen ·
report it); a 📁 CASE FILE that reveals each fact only once said; two semantic taps (lost ≠ stolen · an official
report); "should" carried by ONE non-blocking 💡 Recommendation chip (`QuickReplyRound.note`) — never taught, tested
or prior; EN "report" registered as two senses (to report it ≠ the report). 18 interactions, 57 measured taps.
`practiceLost.ts`, `core/lostStolen.ts`, `mission25Coverage.ts`, `mission25.test.ts`.

## Mission 26 — Pharmacy & Health: one short pharmacy visit (2026-11-30)

🤕 WHAT'S WRONG? → ⚠️ SAFETY CHECK → 💊 HOW DO I TAKE IT? → 👀 YOUR INSTRUCTIONS → 🤧 ONE MORE THING → the conversation →
⚡ NO HELP (4) → 💊 ANOTHER PHARMACY (5) → ✅ PHARMACY READY. Four lines said whole (headache · allergic to penicillin —
the frame verified prior from Mission 15, only "penicillin" new · how often do I take it · something for a cold); the
pharmacist's safety question and instruction are comprehension (one meaning tap each; the dosage is deterministic UI);
"This may help.", "Please follow the instructions." and "Feel better soon!" are context only. A 💊 PHARMACY CARD reveals
each fact only once said. New senses: EN take (general ≠ medicine), cold (temperature ≠ illness), matter; FR prends; ES
pasa. The instruction no longer names an object (no label / leaflet / notice / prospecto). Now a multilingual spec
(`core/pharmacy.ts`; the hand-written `day25.ts` files and `practiceMastery.ts` are gone). 15 interactions, 45
measured taps. `practicePharmacy.ts`, `core/pharmacy.ts`, `mission26Coverage.ts`, `mission26.test.ts`.

## Mission 27 — Emergency: one short SOS call (2026-11-30)

🆘 ASK FOR HELP → 🙋 who is hurt → 🚑 GET AN AMBULANCE → 📍 GIVE YOUR LOCATION → ⏳ WHAT TO DO NOW → the call → ⚡ NO HELP
(4) → 🚨 ANOTHER EMERGENCY (5) → ✅ CALL COMPLETE. Four lines said whole (I need help · No, but someone is hurt — the
reusable tool "Someone is hurt." · Please call an ambulance · I'm at the train station) and one supported line ("Okay,
I'll stay here." — one card, said once in the call); "Are you hurt?" and the instruction to stay are comprehension (one
meaning tap each), "an ambulance or the police?" is a real choice, "Where are you?" is verified prior; "Okay, stay
calm.", "An ambulance is on the way." and "Help is on the way. You're doing everything right." are context only. A 🚨
EMERGENCY CALL board reveals each fact only once said. New senses: EN stay (visit · lodge ≠ remain); ES quédese (keep ≠
stay); FR restez, reste, appelez. No first aid, no emergency number. Now a step-authored spec (`core/emergency.ts` +
`practiceEmergency.ts`). 15 interactions, 47 taps by the model (measured: 47 clean, 49 with one miss). `practiceEmergency.ts`,
`core/emergency.ts`, `mission27Coverage.ts`, `mission27.test.ts`.

## Mission 28 — No Subtitles: a performance, heard not read (2026-12-01)

🎧 one card → 🚉 GET AROUND (4) → 🍽️ EAT OUT (4) → 🌇 TALK TO SOMEONE (4) → 🎧 QUICK MIX (4) → ✅ YOU UNDERSTOOD REAL
CONVERSATIONS. A performance, not a lesson: zero new production, no Prime card, no grammar, no deck, no separate No Help.
A new step kind, `noSubtitles` (`noSubtitles.ts` engine, `NoSubtitlesStep.tsx`, content `core/noSubtitlesDay.ts`):
`subtitles: false` — the other person is heard, never written or translated; replay is unlimited; a first miss says the
same line slowly; a second opens a one-line rescue transcript that the next line closes. Every answer is a sentence of
Missions 01–27; every answer-driving line has a verified-prior core (learnedBefore(lang, 28)); "how many people" is the
one new wrapper. ONE canonical change: "You should try the old town." (should / debería / devriez never taught) → "Welcome!
The old town is beautiful." Nothing in it becomes prior. 16 interactions, 21 clean taps measured (24 with the miss path).
The dialogue `audioOnly` flag is retired. `noSubtitles.ts`, `NoSubtitlesStep.tsx`, `core/noSubtitlesDay.ts`,
`mission28Coverage.ts`, `mission28.test.ts`.

## Mission 29 — Dress Rehearsal: one continuous evening (2026-12-01)

🌙 one card → 🚕 RIDE (3) → 🍴 DINNER (4) → the meal (3) → 👛 PAY (3) → ✅ EVENING COMPLETE. A rehearsal, not a lesson: 13
decisions, nothing taught, no No Help, no Quick Mix, no second final. One `rehearsal` step on the performance engine
(`noSubtitles.ts`, `subtitles: true`): the line is written in the language being learned, never translated before the
answer; a miss repeats it slowly, a second shows that line's meaning. The strict audit (learnedBefore(lang, 29)) needed NO
canonical change: Keep the change (Mission 07) and the receipt question (Mission 03, FR "ticket") are verified prior in all
three languages; new words only in context ("how many people", ES "ciudad", "patience"). The third stage stays a neutral
🍽️ until the steak is served, then ⚠️; wrong options never tell what is still to come. 19 clean taps measured.
`core/dressRehearsal.ts`, `mission29Coverage.ts`, `mission29.test.ts`.

## Mission 30 — A Complete Day Abroad Alone: the capstone (2026-12-01)

🎖️ one card → 🌅 START THE DAY (2) → 🚕 GET AROUND (3) → 🍽️ EAT & FIX IT (5) → 🌆 A REAL CONVERSATION (7) → 🌙 END THE DAY
(2) → ✅ YOU'RE READY. The end of the Core 30 journey: 19 decisions, nothing taught, no No Help, no Quick Mix, no extra
final. One `rehearsal` step (written line, never translated before the answer; a miss repeats it slowly, a second shows
that line's meaning). Three acknowledgements ("Okay, thank you.", "No problem, thank you.", "Thank you. Good night!") play
by themselves — engine beats `aside` / `ack`, never a decision or a tap. The strict audit (learnedBefore(lang, 30)) needed
NO canonical change: every word of the day was met before; the duration answer is Mission 21's own line in every
language; "with onions" is transfer, nothing about onions is taught. The onion problem is never announced (the timeline
is 🌅 → 🚕 → 🍽️ → 🌆 → 🌙, never ⚠️, never a number). The day hands off (`plan.handoff`) to the summary step's `finale`
(`FinaleView`): ✅ YOU'RE READY, one line, the five moments, "30 missions complete." (only when the whole journey is), Back
to READY · Replay the day; one confetti burst on the first completion only; completion from the existing progress model.
25 clean taps measured. `core/completeDay.ts`, `finale.ts`, `FinaleView.tsx`, `mission30Coverage.ts`, `mission30.test.ts`.
