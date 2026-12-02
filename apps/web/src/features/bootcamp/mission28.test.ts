import { beforeAll, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { missionVideo } from '../videos/missionVideo.js';
import { coachFor } from '../companion/companionCoach.js';
import { cinematicTranscript } from './exportDialogue.js';
import { hasChunk, plain, type CoverageLang } from './mission01Coverage.js';
import { M28_CONCEPTS, type M28Class } from './mission28Coverage.js';
import { hidesConversation, isAdaptiveCheckpoint, isNoSubtitles, isPerformance, missionPhases, practiceReplay } from './missionFlow.js';
import { BOOTCAMP_PLAN, missionNumber } from './plan.js';
import { MISSION_CONCEPTS, learnedBefore, missionContent, missionWalk, senseWords, teachingEncounters } from './priorLearning.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { LINE, MIX, SCENES, SHOULD_LINE, TURNS } from './core/noSubtitlesDay.js';
import {
  NORMAL_RATE, RESCUE_AFTER, SLOW_AFTER, SLOW_RATE, nsProgress, nsScreen, nsSpeech, proceed, replayOf, rescueOpen, respond, startNoSubtitles,
  type NoSubtitlesPlan, type NsState, type NsTurn,
} from './noSubtitles.js';
import type { L4 } from './author.js';
import type { BootcampDayContent, BootcampStep, SpokenLine } from './types.js';
import type { VideoManifest } from '../videos/videoConvention.js';
import type * as ViewModule from './NoSubtitlesStep.js';

/**
 * Mission 28 — No Subtitles: a PERFORMANCE mission. Three familiar scenes HEARD, never read (🚉 → 🍽️ → 🌇, four decisions
 * each), a 🎧 Quick Mix of four fresh rewordings, then ✅ a confidence result. Zero new production, zero teaching, no
 * separate No Help. The strict prior audit (learnedBefore(lang, 28)) changed ONE canonical NPC line: "You should try the
 * old town." → "Welcome! The old town is beautiful." The recovery ladder: unlimited replay → a first miss says the same line
 * slowly → a second miss opens a one-line rescue transcript, closed by the next line. Numbered tests follow the brief (1–83).
 */
const LANGS = ['en', 'es', 'fr'] as const;
type Lang = CoverageLang;
const IX = { en: 0, fr: 1, es: 2 } as const;
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const day = (lang: Lang, n = 28): BootcampDayContent => missionContent(lang, n);
type NS = Extract<BootcampStep, { kind: 'noSubtitles' }>;
const planOf = (lang: Lang): NoSubtitlesPlan => day(lang).steps.find((s): s is NS => s.kind === 'noSubtitles')!.plan;
const at = (x: L4, lang: Lang): string => x[IX[lang]];
const memo = new Map<string, ReturnType<typeof learnedBefore>>();
const learned = (lang: Lang, n: number) => { const k = `${lang}:${n}`; if (!memo.has(k)) memo.set(k, learnedBefore(lang, n)); return memo.get(k)!; };
const prior = (lang: Lang) => learned(lang, 28);
const after = (lang: Lang) => learned(lang, 29);
const PROPER = new Set(['mama', 'rosa']);
/** Words of `text` (with their sense, where it matters) the learner has NOT verifiably learned before Mission 28. */
const newWords = (lang: Lang, text: string): string[] => senseWords(text, lang).filter((w) => !PROPER.has(w) && !prior(lang).words.has(w));
/** Prepared = learned as a chunk, or every word of it learned (natural transfer, never byte-for-byte memory). */
const prepared = (lang: Lang, chunk: string): boolean => prior(lang).knowsChunk(chunk) || newWords(lang, chunk).length === 0;
const decisions = (p: NoSubtitlesPlan): NsTurn[] => [...p.turns, ...p.mix];
const turnOf = (p: NoSubtitlesPlan, id: string): NsTurn => decisions(p).find((t) => t.id === id)!;
const correctOf = (t: NsTurn) => t.options.find((o) => o.id === t.correct)!;
const GRAMMAR = /grammar|tense|pronoun|conjugat|\bmodal|imperative|adjective|\bverbs?\b|\bnoun\b|preposition|syntax|דקדוק|זמן עבר|זמן עתיד|כינוי|מודאלי|ציווי|נטייה|הטיה|פועל|שם עצם|שם תואר|מילת יחס/i;
const SCOREBOARD = /score|points|\bXP\b|streak|timer|seconds|accuracy|%|\d+\s*\/\s*\d+|ניקוד|נקודות|רצף|טיימר|שניות|דיוק/i;
const LATER = /…|\bLater\b|Plus tard|Más tarde|מאוחר/u;

/** The brief's canonical dialogue — with the ONE audited change (Scene 3, line 5). Compared EXACTLY. */
const LOCKED: Record<Lang, string[][]> = {
  en: [
    ['NPC: Hello! Where to?', 'YOU: One ticket to the centre, please.', 'NPC: Single or return?', 'YOU: Single, please.', "NPC: That's three euros. Cash or card?", 'YOU: By card, please.', 'NPC: Platform two. It leaves every ten minutes.', 'YOU: Does this stop at the museum?', "NPC: Yes — it's three stops. I'll tell you when."],
    ['NPC: Good evening! A table for how many people?', 'YOU: A table for two, please.', 'NPC: Perfect, follow me. Here are your menus. Anything to drink?', 'YOU: A bottle of water, please.', 'NPC: Are you ready to order?', "YOU: I'll have the pasta, please.", 'NPC: Is everything okay?', 'YOU: Yes, that was delicious! The bill, please.', 'NPC: So glad you enjoyed it. Here you are — have a lovely evening!'],
    ["NPC: Hi! Beautiful view, isn't it?", 'YOU: This place is beautiful.', 'NPC: It really is. Is this your first time here?', "YOU: Yes, it's my first time here.", 'NPC: Welcome! The old town is beautiful.', 'YOU: Can you recommend a place?', "NPC: Of course — try 'Mama Rosa', in the old town. It's very good.", 'YOU: Thank you! It was nice talking to you.', 'NPC: You too! Enjoy the rest of your trip!'],
  ],
  es: [
    ['NPC: ¡Hola! ¿A dónde va?', 'YOU: Un billete para el centro, por favor.', 'NPC: ¿Solo ida o ida y vuelta?', 'YOU: Solo ida, por favor.', 'NPC: Son tres euros. ¿Efectivo o tarjeta?', 'YOU: Con tarjeta, por favor.', 'NPC: Andén número dos. Sale cada diez minutos.', 'YOU: ¿Para en el museo?', 'NPC: Sí — son tres paradas. Le aviso cuándo.'],
    ['NPC: ¡Buenas noches! ¿Una mesa para cuántas personas?', 'YOU: Una mesa para dos, por favor.', 'NPC: Perfecto, sígame. Aquí tienen las cartas. ¿Algo de beber?', 'YOU: Una botella de agua, por favor.', 'NPC: ¿Están listos para pedir?', 'YOU: Voy a tomar la pasta, por favor.', 'NPC: ¿Va todo bien?', 'YOU: ¡Sí, estaba delicioso! La cuenta, por favor.', 'NPC: Me alegro de que les gustara. Aquí tienen — ¡que pasen buena noche!'],
    ['NPC: ¡Hola! Bonita vista, ¿verdad?', 'YOU: Este lugar es precioso.', 'NPC: Es verdad. ¿Es su primera vez aquí?', 'YOU: Sí, es mi primera vez aquí.', 'NPC: ¡Bienvenido! El casco antiguo es precioso.', 'YOU: ¿Me puede recomendar un sitio?', 'NPC: Claro — pruebe «Mama Rosa», en el casco antiguo. Es muy bueno.', 'YOU: ¡Gracias! Ha sido un placer hablar con usted.', 'NPC: ¡Igualmente! ¡Que disfrute del resto del viaje!'],
  ],
  fr: [
    ['NPC: Bonjour ! Où allez-vous ?', 'YOU: Un billet pour le centre, s’il vous plaît.', 'NPC: Aller simple ou aller-retour ?', 'YOU: Aller simple, s’il vous plaît.', 'NPC: Ça fait trois euros. Espèces ou carte ?', 'YOU: Par carte, s’il vous plaît.', 'NPC: Quai numéro deux. Ça part toutes les dix minutes.', 'YOU: Ça s’arrête au musée ?', 'NPC: Oui — c’est à trois arrêts. Je vous dirai quand.'],
    ['NPC: Bonsoir ! Une table pour combien de personnes ?', 'YOU: Une table pour deux, s’il vous plaît.', 'NPC: Parfait, suivez-moi. Voici vos menus. Quelque chose à boire ?', 'YOU: Une bouteille d’eau, s’il vous plaît.', 'NPC: Vous êtes prêts à commander ?', 'YOU: Je vais prendre les pâtes, s’il vous plaît.', 'NPC: Tout va bien ?', 'YOU: Oui, c’était délicieux ! L’addition, s’il vous plaît.', 'NPC: Ravi que ça vous ait plu. Voici — passez une bonne soirée !'],
    ['NPC: Bonjour ! Belle vue, n’est-ce pas ?', 'YOU: Cet endroit est magnifique.', 'NPC: C’est vrai. C’est votre première fois ici ?', 'YOU: Oui, c’est ma première fois ici.', 'NPC: Bienvenue ! La vieille ville est magnifique.', 'YOU: Vous pouvez recommander un endroit ?', 'NPC: Bien sûr — essayez « Mama Rosa », dans la vieille ville. C’est très bon.', 'YOU: Merci ! C’était sympa de discuter avec vous.', 'NPC: Vous aussi ! Profitez bien du reste de votre voyage !'],
  ],
};
/** The brief's Hebrew support, scene by scene (the audited line in its new wording). */
const HEBREW = [
  ['שלום! לאן?', 'כרטיס אחד למרכז, בבקשה.', 'הלוך או הלוך-חזור?', 'הלוך, בבקשה.', 'זה שלושה יורו. מזומן או כרטיס?', 'בכרטיס, בבקשה.', 'רציף שתיים. יוצא כל עשר דקות.', 'זה עוצר במוזיאון?', 'כן — זה שלוש תחנות. אני אגיד לך מתי.'],
  ['ערב טוב! שולחן לכמה אנשים?', 'שולחן לשניים, בבקשה.', 'מצוין, בואו אחריי. הנה התפריטים. משהו לשתות?', 'בקבוק מים, בבקשה.', 'מוכנים להזמין?', 'אני אקח את הפסטה, בבקשה.', 'הכל בסדר?', 'כן, היה טעים מאוד! החשבון, בבקשה.', 'שמח שנהניתם. בבקשה — ערב נעים!'],
  ['היי! נוף יפה, נכון?', 'המקום הזה יפהפה.', 'באמת. זו הפעם הראשונה שלך כאן?', 'כן, זו הפעם הראשונה שלי כאן.', 'ברוך הבא! העיר העתיקה יפהפייה.', 'אתה יכול להמליץ על מקום?', "בטח — תנסה את 'מאמא רוזה', בעיר העתיקה. מאוד טוב שם.", 'תודה! היה נעים לדבר איתך.', 'גם אתה! תיהנה מהמשך הטיול!'],
];
const script = (lang: Lang): string[][] => ['ns-station', 'ns-restaurant', 'ns-conversation'].map((id) => cinematicTranscript(day(lang).dialogues[id]!).map((l) => `${l.who === 'npc' ? 'NPC' : 'YOU'}: ${l.en}`));

/** Play the performance: `pick` says which options are tapped on each line (the last one is the fitting answer). */
function walk(plan: NoSubtitlesPlan, pick: (t: NsTurn, s: NsState) => string[] = (t) => [t.correct]): { states: NsState[]; taps: number; answers: number; continues: number } {
  let s = startNoSubtitles();
  const states = [s];
  let answers = 0;
  let continues = 0;
  for (let guard = 0; guard < 500 && s.phase !== 'result'; guard++) {
    const screen = nsScreen(plan, s);
    if (screen.kind === 'ask') for (const id of pick(screen.turn, s)) { answers++; s = respond(plan, s, id); states.push(s); }
    else if (screen.kind === 'said') { s = proceed(plan, s); states.push(s); } // the conversation goes on by itself
    else if (screen.kind === 'scene-end') { continues++; s = proceed(plan, s); states.push(s); }
  }
  continues++; // ✅ result → Continue
  return { states, taps: answers + continues, answers, continues };
}
/** The state where line `id` is being asked for the first time (every line before it answered right). */
function reach(p: NoSubtitlesPlan, id: string): NsState {
  let s = startNoSubtitles();
  for (let guard = 0; guard < 200; guard++) {
    const sc = nsScreen(p, s);
    if (sc.kind === 'ask' && sc.turn.id === id) return s;
    s = sc.kind === 'ask' ? respond(p, s, sc.turn.correct) : proceed(p, s);
  }
  throw new Error(`no line ${id}`);
}
/** Every option text a plan can put on screen — removed before looking for a leaked line. */
const optionTexts = (p: NoSubtitlesPlan): string[] => [...new Set(decisions(p).flatMap((t) => t.options.map((o) => o.text)))].sort((a, b) => b.length - a.length);
const decode = (html: string): string => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
/** The other person's lines the learner must NOT be able to read on a screen. */
const npcLines = (p: NoSubtitlesPlan): SpokenLine[] => [...decisions(p).map((t) => t.line), ...p.scenes.map((s) => s.closing)];
/** What of `lines` (the target text, the Hebrew, the English gloss) a rendered screen shows — options removed first. */
function shown(html: string, p: NoSubtitlesPlan, lines: SpokenLine[]): string[] {
  let text = decode(html).replace(/<[^>]+>/g, ' ');
  for (const o of optionTexts(p)) text = text.split(o).join(' ');
  const flat = plain(text);
  return lines.flatMap((l) => [l.en, l.he, l.tr?.en ?? ''].filter((x) => x.trim() && flat.includes(plain(x).trim() ? ` ${plain(x).trim()} ` : '\u0000')));
}

let view: typeof ViewModule;
beforeAll(async () => {
  const disk = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  view = await import('./NoSubtitlesStep.js');
});
const draw = (p: NoSubtitlesPlan, s: NsState): string => renderToStaticMarkup(createElement(view.NoSubtitlesView, { plan: p, state: s, onChange: () => undefined, onDone: () => undefined }));

/* ── place, shape and budget ──────────────────────────────────────────────────────────────────── */

describe('Mission 28 is a performance, in its place (1–3, 7–15, 72–74)', () => {
  it('1. Mission 28 is in its place: after Emergency, before the Dress Rehearsal (registry key 27)', () => {
    expect(BOOTCAMP_PLAN[27]!.id).toBe('no-subtitles');
    expect(missionNumber(BOOTCAMP_PLAN[27]!.day)).toBe(28);
    expect([BOOTCAMP_PLAN[26]!.id, BOOTCAMP_PLAN[28]!.id]).toEqual(['emergency', 'dress-rehearsal']);
    for (const lang of LANGS) expect(day(lang).title.en, lang).toBe('No Subtitles');
  });
  it('2. a numbered special PERFORMANCE mission — not a checkpoint: one No Subtitles step, then the video (if any) and the victory screen', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.map((s) => s.kind), lang).toEqual(['talk', 'noSubtitles', 'video', 'summary']);
      expect(isAdaptiveCheckpoint(d), lang).toBe(false);
      expect(isNoSubtitles(d), lang).toBe(true);
      expect(d.steps[0]!.kind === 'talk' && d.steps[0]!.title.en).toBe('Mission 28: No Subtitles');
      expect(planOf(lang).subtitles).toBe(false);
    }
  });
  it('the opening is ONE tiny screen — 🎧 No Subtitles · Listen. Understand. Respond. — no paragraph, no example, no upcoming line', () => {
    for (const lang of LANGS) {
      const talk = day(lang).steps[0]!;
      if (talk.kind !== 'talk') throw new Error('no opening card');
      expect([talk.icon, talk.body.map((b) => b.en)]).toEqual(['🎧', ['Listen. Understand. Respond.']]);
      expect(talk.body.map((b) => b.he)).toEqual(['מקשיבים. מבינים. עונים.']);
      expect(JSON.stringify(talk)).not.toMatch(/ticket|table|view|billet|billete|mesa|vue|vista/i);
    }
    // The companion's line is process only — never a paraphrase of what will be said.
    expect(coachFor(day('en').steps, 0, 'no-subtitles')!.line.en).toBe('Listen and respond.');
    expect(coachFor(day('en').steps, 1, 'no-subtitles')).toBeNull();
  });
  it('3. three scenes — 🚉 station → 🍽️ restaurant → 🌇 conversation — four decisions each', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.scenes.map((s) => `${s.icon} ${s.id}`), lang).toEqual(['🚉 station', '🍽️ restaurant', '🌇 conversation']);
      expect(p.scenes.map((s) => p.turns.filter((t) => t.scene === s.id).length), lang).toEqual([4, 4, 4]);
      expect(Object.keys(day(lang).dialogues), lang).toEqual(['ns-station', 'ns-restaurant', 'ns-conversation']);
    }
  });
  it('7, 9, 10. zero teaching: no Prime card, key sentence, expected-reply drill, quiz, review deck, match pairs or sentence builder', () => {
    for (const lang of LANGS) {
      const kinds = day(lang).steps.map((s) => s.kind);
      for (const k of ['prime', 'tool', 'replies', 'quiz', 'swipe', 'matchPairs', 'sentenceBuilder', 'swap'] as const) expect(kinds, `${lang} ${k}`).not.toContain(k);
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
    }
  });
  it('8. zero grammar — nothing the learner reads names a rule', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const copy = [...Object.values(p.copy), ...p.scenes.flatMap((s) => [s.label, s.understood]), ...decisions(p).flatMap((t) => (t.cue ? [t.cue] : []))].flatMap((x) => [x?.he ?? '', x?.en ?? '']);
      const talk = day(lang).steps[0]!;
      if (talk.kind === 'talk') copy.push(...[talk.title, ...talk.body, talk.cta].flatMap((x) => [x?.he ?? '', x?.en ?? '']));
      expect(copy.join(' | '), lang).not.toMatch(GRAMMAR);
    }
  });
  it('11. no traditional No Help section: the conversations ARE the No Help — nothing after them repeats them', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps.filter((s) => s.kind === 'noSubtitles'), lang).toHaveLength(1);
      expect(d.steps.filter((s) => s.kind === 'dialogue' || s.kind === 'quickReply' || s.kind === 'visualMatch'), lang).toHaveLength(0);
      expect(JSON.stringify(d.steps), lang).not.toMatch(/no help|בלי עזרה/i);
    }
  });
  it('12–15. exactly 12 heard decisions + 4 Quick Mix rounds = 16 interactions (target 16, ceiling 17) — nothing added on top', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.turns, lang).toHaveLength(12);
      expect(p.mix, lang).toHaveLength(4);
      expect(decisions(p).length, lang).toBe(16);
      expect(decisions(p).length).toBeLessThanOrEqual(17);
      // Every one is a real decision: three options, exactly one fits.
      for (const t of decisions(p)) expect([t.options.length, t.options.filter((o) => o.id === t.correct).length], `${lang} ${t.id}`).toEqual([3, 1]);
    }
  });
  it('72–73. transitions are light (one tap after a scene, none before one) and the clean path is far under budget: 1 + 12 + 3 + 4 + 1 = 21 taps', () => {
    for (const lang of LANGS) {
      const w = walk(planOf(lang));
      expect([w.answers, w.continues], lang).toEqual([16, 4]); // 3 scene ends + the result
      const clean = 1 /* the opening card */ + w.taps;
      expect(clean, lang).toBe(21);
      expect(clean).toBeLessThanOrEqual(45); // preferred; hard ceiling 50
      // No scene opens on a screen of its own: the first line of each scene is asked straight away.
      const beats = w.states.map((s) => `${s.phase}:${s.beat}`);
      expect(beats.filter((b) => b === 'scenes:scene-end'), lang).toHaveLength(3);
      for (let i = 1; i < w.states.length; i++) if (w.states[i - 1]!.beat === 'scene-end') expect(w.states[i]!.beat, lang).toBe('ask');
    }
  });
  it('74. EN / ES / FR parity — the same scenes, turns, options, intents and answers; each language in its own words', () => {
    const shape = (p: NoSubtitlesPlan) => [p.subtitles, p.scenes.map((s) => [s.id, s.icon, s.art, s.cast, s.label, s.understood]), decisions(p).map((t) => [t.id, t.scene, t.asks, t.correct, t.cue ?? null, Boolean(t.wrapper), t.options.map((o) => [o.id, o.intent, o.itemId.slice(3)])]), p.copy, p.mixArt];
    for (const lang of ['es', 'fr'] as const) {
      expect(shape(planOf(lang)), lang).toEqual(shape(planOf('en')));
      decisions(planOf(lang)).forEach((t, i) => {
        const en = decisions(planOf('en'))[i]!;
        expect(t.line.en, `${lang} ${t.id}`).not.toBe(en.line.en);
        expect(t.line.tr?.en, `${lang} ${t.id}`).toBe(en.line.en); // the English gloss exists — and is never shown (35)
        expect(t.line.he, `${lang} ${t.id}`).toBe(en.line.he);
      });
    }
  });
});

/* ── the dialogue: locked, with one audited change ───────────────────────────────────────────── */

describe('the canonical dialogue — locked, with ONE audited change (4–5, 30–32)', () => {
  it('4. the learner\'s twelve lines are exactly the brief\'s, in every language (and the scenes, the record, are the brief\'s)', () => {
    for (const lang of LANGS) expect(script(lang), lang).toEqual(LOCKED[lang]);
    for (const lang of LANGS) planOf(lang).turns.forEach((t, i) => expect(`YOU: ${correctOf(t).text}`, `${lang} ${t.id}`).toBe(LOCKED[lang][Math.floor(i / 4)]![(i % 4) * 2 + 1]));
    // The Hebrew support is the brief's (the audited line in its new wording).
    const he = ['ns-station', 'ns-restaurant', 'ns-conversation'].map((id) => cinematicTranscript(day('en').dialogues[id]!).map((l) => l.he));
    expect(he).toEqual(HEBREW);
  });
  it('5. exactly ONE canonical NPC line changed — "You should try the old town." — and it is documented, before → after', () => {
    for (const lang of LANGS) {
      const brief = LOCKED[lang].map((sc) => [...sc]);
      brief[2]![4] = `NPC: ${at(SHOULD_LINE, lang)}`;
      const diff = script(lang).flatMap((sc, i) => sc.filter((l, k) => l !== brief[i]![k]));
      expect(diff, lang).toEqual([`NPC: ${at(LINE.oldTown.t, lang)}`]);
    }
    expect(SHOULD_LINE).toEqual(['Welcome! You should try the old town.', 'Bienvenue ! Vous devriez essayer la vieille ville.', '¡Bienvenido! Debería visitar el casco antiguo.', 'ברוך הבא! כדאי לך לנסות את העיר העתיקה.']);
    expect(LINE.oldTown.t).toEqual(['Welcome! The old town is beautiful.', 'Bienvenue ! La vieille ville est magnifique.', '¡Bienvenido! El casco antiguo es precioso.', 'ברוך הבא! העיר העתיקה יפהפייה.']);
    const src = readFileSync(fileURLToPath(new URL('./core/noSubtitlesDay.ts', import.meta.url)), 'utf8');
    expect(src).toContain('AUDITED CHANGE');
    for (const doc of ['STATUS.md', 'READY_MASTER_OVERVIEW.md']) expect(readFileSync(fileURLToPath(new URL(`../../../../../docs/${doc}`, import.meta.url)), 'utf8'), doc).toContain('You should try the old town.');
  });
  it('30. should / debería / devriez — AUDITED: not verified prior in any language, so the canonical line would be unfair by ear', () => {
    const modal = { en: 'should', es: 'debería', fr: 'devriez' } as const;
    for (const lang of LANGS) {
      expect(prior(lang).words.has(modal[lang]), lang).toBe(false);
      expect(newWords(lang, at(SHOULD_LINE, lang)), lang).toContain(modal[lang]);
      // The replacement is made only of verified-prior words.
      expect(newWords(lang, at(LINE.oldTown.t, lang)), lang).toEqual([]);
    }
  });
  it('31. an unfair line cannot stay silently: the generic gate (new words only inside a declared wrapper) rejects the "should" line', () => {
    const fair = (lang: Lang, line: string, wrapper?: string): boolean => newWords(lang, line).every((w) => wrapper !== undefined && senseWords(wrapper, lang).includes(w));
    for (const lang of LANGS) {
      expect(fair(lang, at(SHOULD_LINE, lang)), lang).toBe(false);
      for (const t of decisions(planOf(lang))) expect(fair(lang, t.line.en, t.wrapper), `${lang} ${t.id}`).toBe(true);
      // …and it is nowhere in the mission, in any language.
      expect(JSON.stringify(day(lang)), lang).not.toMatch(/\bshould\b|deber[íi]a|devriez/i);
    }
  });
  it('32. Scene 3 stays natural after the change: the old town → "Can you recommend a place?" → Mama Rosa, in the old town', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const i = p.turns.findIndex((t) => t.id === 'old-town');
      expect(correctOf(p.turns[i]!).text, lang).toBe(at(TURNS[i]!.answer.item.t, lang));
      expect(correctOf(p.turns[i]!).intent).toBe('recommendation');
      expect(p.turns[i + 1]!.id).toBe('mama-rosa');
      // The recommendation answers the question, and names the place the line before set up.
      expect(hasChunk(p.turns[i + 1]!.line.en, p.turns[i]!.core), lang).toBe(true);
    }
  });
});

/* ── the strict prior audit ──────────────────────────────────────────────────────────────────── */

describe('STRICT PRIOR AUDIT — learnedBefore(lang, 28), per language (6, 16–29)', () => {
  /** The brief's audit list: each item as worded in each language, and whether it decides an answer. */
  const AUDIT: Record<Lang, Record<string, string>> = {
    en: { 'where to': 'Where to', 'one ticket': 'One ticket', centre: 'centre', single: 'Single', return: 'return', 'three euros': 'three euros', cash: 'cash', card: 'card', 'by card': 'By card', platform: 'Platform', two: 'two', leaves: 'leaves', 'every ten minutes': 'every ten minutes', 'does this stop': 'Does this stop', museum: 'museum', 'table for how many': 'a table for', 'table for two': 'A table for two', 'follow me': 'follow me', menus: 'menus', 'anything to drink': 'Anything to drink', 'bottle of water': 'A bottle of water', 'ready to order': 'ready to order', 'have the pasta': "I'll have the pasta", 'everything okay': 'Is everything okay', delicious: 'delicious', bill: 'The bill', 'beautiful view': 'Beautiful view', "isn't it": "isn't it", 'this place is beautiful': 'This place is beautiful', 'first time here': 'first time here', welcome: 'Welcome', 'old town': 'the old town', 'recommend a place': 'recommend a place', 'very good': 'very good', 'nice talking to you': 'nice talking to you' },
    es: { 'where to': 'A dónde va', 'one ticket': 'Un billete', centre: 'centro', single: 'Solo ida', return: 'ida y vuelta', 'three euros': 'tres euros', cash: 'Efectivo', card: 'tarjeta', 'by card': 'Con tarjeta', platform: 'Andén', two: 'dos', leaves: 'Sale', 'every ten minutes': 'cada diez minutos', 'does this stop': 'Para en', museum: 'museo', 'table for how many': 'una mesa para', 'table for two': 'Una mesa para dos', 'follow me': 'sígame', menus: 'las cartas', 'anything to drink': 'Algo de beber', 'bottle of water': 'Una botella de agua', 'ready to order': 'listos para pedir', 'have the pasta': 'Voy a tomar la pasta', 'everything okay': 'Va todo bien', delicious: 'delicioso', bill: 'La cuenta', 'beautiful view': 'Bonita vista', "isn't it": 'verdad', 'this place is beautiful': 'Este lugar es precioso', 'first time here': 'primera vez aquí', welcome: 'Bienvenido', 'old town': 'el casco antiguo', 'recommend a place': 'recomendar un sitio', 'very good': 'muy bueno', 'nice talking to you': 'un placer hablar con usted' },
    fr: { 'where to': 'Où allez-vous', 'one ticket': 'Un billet', centre: 'centre', single: 'Aller simple', return: 'aller-retour', 'three euros': 'trois euros', cash: 'Espèces', card: 'carte', 'by card': 'Par carte', platform: 'Quai', two: 'deux', leaves: 'part', 'every ten minutes': 'toutes les dix minutes', 'does this stop': 's’arrête', museum: 'musée', 'table for how many': 'une table pour', 'table for two': 'Une table pour deux', 'follow me': 'suivez-moi', menus: 'menus', 'anything to drink': 'Quelque chose à boire', 'bottle of water': 'Une bouteille d’eau', 'ready to order': 'prêts à commander', 'have the pasta': 'Je vais prendre les pâtes', 'everything okay': 'Tout va bien', delicious: 'délicieux', bill: 'L’addition', 'beautiful view': 'Belle vue', "isn't it": 'n’est-ce pas', 'this place is beautiful': 'Cet endroit est magnifique', 'first time here': 'première fois ici', welcome: 'Bienvenue', 'old town': 'la vieille ville', 'recommend a place': 'recommander un endroit', 'very good': 'très bon', 'nice talking to you': 'sympa de discuter avec vous' },
  };
  it('the brief\'s audit list: every chunk is verified prior in every language — "how many people" excepted, a declared wrapper', () => {
    for (const lang of LANGS) for (const [k, chunk] of Object.entries(AUDIT[lang])) expect(prepared(lang, chunk), `${lang} ${k}: ${chunk}`).toBe(true);
    // The one new piece of an answer-driving line — and it is not what decides the answer.
    expect(newWords('en', 'how many people')).toEqual(['many', 'people']);
    expect(newWords('es', 'cuántas personas')).toEqual(['cuántas', 'personas']);
    expect(newWords('fr', 'combien de personnes')).toEqual(['personnes']);
    for (const lang of LANGS) expect(turnOf(planOf(lang), 'table').wrapper, lang).toBe({ en: 'how many people', es: 'cuántas personas', fr: 'combien de personnes' }[lang]);
  });
  it('6, 16. zero new production: every line the learner may say is a sentence of Missions 01–27 (same id), prepared in its language', () => {
    for (const lang of LANGS) {
      const earlier = new Map(BOOTCAMP_PLAN.slice(0, 27).flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items).map((i) => [i.id, i.text]));
      for (const t of decisions(planOf(lang))) for (const o of t.options) {
        expect(earlier.has(o.itemId), `${lang} ${o.itemId}`).toBe(true);
        expect(prepared(lang, o.text), `${lang} ${t.id}: ${o.text}`).toBe(true);
        // Said as taught — or the taught sentence after a short, known lead ("Yes, …", "Thank you! …").
        expect(o.text === earlier.get(o.itemId) || hasChunk(o.text, earlier.get(o.itemId)!), `${lang} ${o.text}`).toBe(true);
      }
      // The mission's own sentences are earlier sentences, word for word.
      for (const it of day(lang).items) expect(earlier.get(it.id), `${lang} ${it.id}`).toBe(it.text);
    }
  });
  it('"I\'ll have the pasta, please." is never taught as one line — it is transfer: "I\'ll have" (Mission 14) + "the pasta" (Mission 22)', () => {
    const halves = { en: ["I'll have", 'the pasta'], es: ['Voy a tomar', 'la pasta'], fr: ['Je vais prendre', 'les pâtes'] } as const;
    for (const lang of LANGS) {
      const text = correctOf(turnOf(planOf(lang), 'order')).text;
      expect(prior(lang).knowsChunk(text), lang).toBe(false);
      for (const h of halves[lang]) expect(prior(lang).knowsChunk(h), `${lang} ${h}`).toBe(true);
      expect(newWords(lang, text), lang).toEqual([]);
    }
  });
  it('17. every answer-driving line: its core is in it and verified prior; anything new is only inside its declared wrapper', () => {
    for (const lang of LANGS) for (const t of decisions(planOf(lang))) {
      expect(hasChunk(t.line.en, t.core), `${lang} ${t.id}: core "${t.core}" in "${t.line.en}"`).toBe(true);
      expect(prepared(lang, t.core), `${lang} ${t.id}: ${t.core}`).toBe(true);
      const wrap = t.wrapper ? senseWords(t.wrapper, lang) : [];
      expect(newWords(lang, t.line.en).filter((w) => !wrap.includes(w)), `${lang} ${t.id}`).toEqual([]);
      if (t.wrapper) expect(hasChunk(t.line.en, t.wrapper), `${lang} ${t.id}`).toBe(true);
    }
  });
  it('18. a contextual wrapper stays context: never an option, never learned afterwards', () => {
    for (const lang of LANGS) for (const t of decisions(planOf(lang)).filter((x) => x.wrapper)) {
      for (const o of t.options) expect(hasChunk(o.text, t.wrapper!), `${lang} ${o.text}`).toBe(false);
      for (const w of newWords(lang, t.wrapper!)) expect(after(lang).words.has(w), `${lang} ${w}`).toBe(false);
    }
  });
  // 19–29: each answer-driving line decides exactly one of its options, by its verified core.
  const FAIR: [number, string, string][] = [
    [19, 'where-to', 'destination'], [20, 'single-return', 'ticket-type'], [21, 'cash-card', 'payment'], [22, 'platform', 'route'],
    [23, 'table', 'table'], [24, 'drink', 'drink'], [25, 'order', 'order'], [26, 'okay', 'finish'],
    [27, 'view', 'compliment'], [28, 'first-time', 'first-time'], [29, 'old-town', 'recommendation'],
  ];
  for (const [n, id, intent] of FAIR) {
    it(`${n}. ${id}: fair by ear — the verified core decides; exactly one option answers it (${intent})`, () => {
      for (const lang of LANGS) {
        const t = turnOf(planOf(lang), id);
        expect([t.asks, correctOf(t).intent], `${lang} ${id}`).toEqual([intent, intent]);
        expect(t.options.filter((o) => o.intent === t.asks), `${lang} ${id}`).toHaveLength(1);
        expect(prepared(lang, t.core), `${lang} ${id}`).toBe(true);
      }
    });
  }
  it('22. the platform line: "Which platform?" does not fit — the platform was just said (catching "Platform two" is the point)', () => {
    for (const lang of LANGS) {
      const t = turnOf(planOf(lang), 'platform');
      expect(t.options.map((o) => o.id), lang).toContain('which-platform');
      expect(t.correct).toBe('museum');
    }
  });
});

/* ── coverage ─────────────────────────────────────────────────────────────────────────────────── */

describe('coverage — classified by computation, never by the table it is compared with (18, 82)', () => {
  /** Where a chunk actually is in the plan, and so what it is. */
  const classify = (lang: Lang, chunk: string): M28Class | 'UNACCOUNTED' => {
    const p = planOf(lang);
    if (p.turns.some((t) => plain(t.core) === plain(chunk))) return 'prior-answer';
    if (decisions(p).some((t) => t.options.some((o) => o.text === chunk))) return 'prior-production';
    if (p.turns.some((t) => hasChunk(t.line.en, chunk))) return 'wrapper';
    if (p.scenes.some((s) => hasChunk(s.closing.en, chunk))) return 'context';
    if (p.mix.some((t) => hasChunk(t.line.en, chunk))) return 'transfer';
    return 'UNACCOUNTED';
  };
  it('82. every chunk is accounted for, and its class is computed: answer-driving · production · wrapper · context · transfer — nothing TAUGHT HERE', () => {
    for (const lang of LANGS) for (const c of M28_CONCEPTS) expect(classify(lang, c.chunk[lang]), `${lang} ${c.id}: ${c.chunk[lang]}`).toBe(c.cls);
    expect(new Set(M28_CONCEPTS.map((c) => c.cls))).toEqual(new Set(['prior-answer', 'prior-production', 'wrapper', 'context', 'transfer']));
  });
  it('the coverage table covers the plan: every core and every option text is in it', () => {
    for (const lang of LANGS) {
      const listed = new Set(M28_CONCEPTS.map((c) => plain(c.chunk[lang])));
      for (const t of decisions(planOf(lang))) for (const o of t.options) expect(listed.has(plain(o.text)), `${lang} option ${o.text}`).toBe(true);
      for (const t of planOf(lang).turns) expect(listed.has(plain(t.core)), `${lang} core ${t.core}`).toBe(true);
      // A Quick Mix core sits inside its listed rewording (transfer) — or is a scene core already.
      const transfer = M28_CONCEPTS.filter((c) => c.cls === 'transfer').map((c) => c.chunk[lang]);
      for (const t of planOf(lang).mix) expect(listed.has(plain(t.core)) || transfer.some((x) => hasChunk(t.line.en, x) && hasChunk(x, t.core)), `${lang} mix ${t.id}`).toBe(true);
    }
  });
  it('verified prior = verified: answer-driving and production chunks are prepared; transfer chunks use no new word; only the declared wrapper may', () => {
    for (const lang of LANGS) for (const c of M28_CONCEPTS) {
      if (c.cls === 'prior-answer' || c.cls === 'prior-production' || c.cls === 'transfer') expect(prepared(lang, c.chunk[lang]), `${lang} ${c.id}`).toBe(true);
      if (c.cls === 'wrapper' && c.id !== 'how-many-people') expect(newWords(lang, c.chunk[lang]), `${lang} ${c.id}`).toEqual([]);
    }
  });
});

/* ── no subtitles on screen ───────────────────────────────────────────────────────────────────── */

describe('NO SUBTITLES — what is on screen, rendered (33–35, 41–44, 57, 81)', () => {
  it('33–35, 57. the clean path never writes the other person: no transcript, no Hebrew, no English gloss — on any screen, scenes and Quick Mix', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p).states) {
        const html = draw(p, s);
        expect(shown(html, p, npcLines(p)), `${lang} ${s.phase} ${s.cursor} ${s.beat}`).toEqual([]);
        expect(html).toContain('data-subtitles="off"');
      }
    }
  });
  it('what the screen DOES show while a line plays: the speaker, the waveform, the replay button, the answers, the scene picture, the progress', () => {
    const p = planOf('fr');
    const html = draw(p, startNoSubtitles());
    for (const part of ['npc-fig', 'audio-bubble', 'audio-wave', 'ns-scene-art', 'city-route', 'data-option="ticket"', 'data-option="table"', 'data-option="card"']) expect(html, part).toContain(part);
    expect(html).not.toContain('convo-gloss');
    expect(html).not.toContain('data-rescue');
  });
  it('81. accessibility does not become a subtitle: no accessible name, title or alt text carries the line', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const lines = npcLines(p).flatMap((l) => [l.en, l.he, l.tr?.en ?? '']).filter(Boolean).map((x) => plain(x).trim());
      for (const s of walk(p, (t) => [...t.options.filter((o) => o.id !== t.correct).map((o) => o.id), t.correct]).states) {
        const attrs = [...decode(draw(p, s)).matchAll(/(?:aria-label|title|alt)="([^"]*)"/g)].map((m) => plain(m[1]!).trim());
        for (const a of attrs) for (const l of lines) expect(a.includes(l) && l.length > 0, `${lang}: "${a}"`).toBe(false);
      }
    }
  });
  it('41–42. the rescue transcript: only from the second miss, only the current line — target language, no translation', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const t of decisions(p)) {
        const wrong = t.options.find((o) => o.id !== t.correct)!.id;
        let s = reach(p, t.id);
        expect(rescueOpen(s)).toBe(false);
        s = respond(p, s, wrong);
        expect([s.misses, rescueOpen(s)], `${lang} ${t.id} miss 1`).toEqual([1, false]);
        expect(shown(draw(p, s), p, npcLines(p)), `${lang} ${t.id} miss 1`).toEqual([]);
        s = respond(p, s, wrong);
        expect([s.misses, rescueOpen(s)], `${lang} ${t.id} miss 2`).toEqual([RESCUE_AFTER, true]);
        const html = draw(p, s);
        // The line itself (and any shorter line it contains, word for word) — never its Hebrew or its English.
        expect(shown(html, p, npcLines(p)), `${lang} ${t.id} rescue`).toEqual(npcLines(p).filter((l) => plain(t.line.en).includes(` ${plain(l.en).trim()} `)).map((l) => l.en));
        expect(shown(html, p, npcLines(p)), `${lang} ${t.id} rescue`).toContain(t.line.en);
        expect(html).toContain('data-rescue');
      }
    }
  });
  it('43–44. the rescue disappears with progress, never carries to the next line or scene, and never turns subtitles on', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      // Miss every line twice: each line opens its own rescue, and the next one starts closed.
      const w = walk(p, (t) => { const wrong = t.options.find((o) => o.id !== t.correct)!.id; return [wrong, wrong, t.correct]; });
      for (const s of w.states) {
        const sc = nsScreen(p, s);
        if (sc.kind === 'ask' && s.misses === 0) expect(sc.rescue, `${lang} ${s.cursor}`).toBeNull();
        if (sc.kind !== 'ask') expect(draw(p, s), `${lang} ${s.phase} ${s.beat}`).not.toContain('data-rescue');
      }
      expect(p.subtitles).toBe(false); // nothing in the state can switch the mode
      expect(Object.keys(startNoSubtitles()).sort()).toEqual(['attempts', 'beat', 'cursor', 'misses', 'phase', 'plan', 'struck', 'version']);
    }
  });
});

/* ── the recovery ladder ──────────────────────────────────────────────────────────────────────── */

describe('THE RECOVERY LADDER — replay, slowly, rescue (36–40)', () => {
  const p = planOf('es');
  it('36–38. replay: the SAME line, at the pace it is at — unlimited, free, and it changes nothing (there is no replay state)', () => {
    const s = startNoSubtitles();
    const sc = nsScreen(p, s);
    const before = JSON.stringify(s);
    for (let i = 0; i < 50; i++) expect(replayOf(sc)).toEqual({ text: p.turns[0]!.line.en, rate: NORMAL_RATE });
    expect(JSON.stringify(s)).toBe(before);
    // The player's replay handler speaks and never reports a change.
    const src = readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8');
    expect(src).toContain('const replay = (): void => { const line = replayOf(screen); if (line) void speakL(line.text, line.rate); };');
    expect(draw(p, s)).not.toContain('data-rescue');
  });
  it('39–40. a first miss: the same line again, slowly — no subtitle, no translation, no explanation; the answers stay', () => {
    let s = startNoSubtitles();
    const first = nsScreen(p, s);
    s = respond(p, s, 'table');
    const again = nsScreen(p, s);
    expect([s.cursor, s.misses, again.kind]).toEqual([0, SLOW_AFTER, 'ask']);
    expect(nsSpeech(again)).toEqual({ text: p.turns[0]!.line.en, rate: SLOW_RATE });
    expect(SLOW_RATE).toBeLessThan(NORMAL_RATE);
    expect(again.kind === 'ask' && again.options.map((o) => o.id)).toEqual(first.kind === 'ask' && first.options.map((o) => o.id));
    const html = draw(p, s);
    expect(shown(html, p, npcLines(p))).toEqual([]);
    expect(html).toContain('🐢');
  });
  it('a line always ends: from the third miss each wrong pick is taken off', () => {
    let s = startNoSubtitles();
    for (const id of ['table', 'table', 'table']) s = respond(p, s, id);
    const sc = nsScreen(p, s);
    expect(sc.kind === 'ask' && sc.options.map((o) => o.id)).toEqual(['ticket', 'card']);
    s = respond(p, s, 'card');
    expect(nsScreen(p, s).kind === 'ask' && (nsScreen(p, s) as { options: { id: string }[] }).options.map((o) => o.id)).toEqual(['ticket']);
    expect(respond(p, s, 'card')).toBe(s); // a struck option does nothing
  });
});

/* ── nothing here becomes prior ───────────────────────────────────────────────────────────────── */

describe('PRIOR CONTAMINATION — a performance adds nothing to what later missions may assume (45–50, 52)', () => {
  it('45–50. listening, the slow repeat, the rescue, Quick Mix and the wrong options create NO guaranteed prior: what is learned after Mission 28 is exactly what was learned before it', () => {
    for (const lang of LANGS) {
      expect([...after(lang).words].sort(), lang).toEqual([...prior(lang).words].sort());
      expect(after(lang).concepts, lang).toEqual(prior(lang).concepts);
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
      expect(missionWalk(day(lang)).taught, lang).toEqual([]);
    }
    expect(MISSION_CONCEPTS[28]).toBeUndefined();
    // The new wrapper words in particular stay unlearned.
    expect(['many', 'people'].filter((w) => after('en').words.has(w))).toEqual([]);
    expect(after('es').words.has('personas')).toBe(false);
    expect(after('fr').words.has('personnes')).toBe(false);
  });
  it('52. "Later…" never becomes prior — it is app-language copy, not a target-language line', () => {
    for (const lang of LANGS) {
      const okay = turnOf(planOf(lang), 'okay');
      expect(okay.cue).toEqual({ he: 'מאוחר יותר…', en: 'Later…' });
      expect(okay.line.en, lang).not.toMatch(LATER);
      expect(after(lang).words.has('later'), lang).toBe(prior(lang).words.has('later'));
    }
  });
});

/* ── audio ────────────────────────────────────────────────────────────────────────────────────── */

describe('AUDIO — immediate, interruptible, never overlapping, never the cue (51, 53, 61–64)', () => {
  it('51. "Later…" is shown, never spoken: nothing handed to speech on any screen carries it', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p).states) { const sp = nsSpeech(nsScreen(p, s)); if (sp) expect(sp.text, lang).not.toMatch(LATER); }
      for (const t of decisions(p)) expect(t.line.en, lang).not.toMatch(LATER);
      const s = reach(p, 'okay');
      expect(draw(p, s)).toContain('data-cue');
      expect(nsSpeech(nsScreen(p, s))!.text).toBe(turnOf(p, 'okay').line.en);
    }
  });
  it('61–62. the line plays as its screen appears, and the answers are on that same screen — nothing waits for the audio', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p).states) {
        const sc = nsScreen(p, s);
        if (sc.kind !== 'ask') continue;
        expect(nsSpeech(sc), lang).toEqual({ text: sc.turn.line.en, rate: s.misses ? SLOW_RATE : NORMAL_RATE });
        expect(sc.options.length, lang).toBeGreaterThan(0);
      }
    }
    const src = readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8');
    expect(src).toContain('const said = speakL(line.text, line.rate); // never awaited by the screen');
    expect(src).not.toMatch(/await speakL|disabled=\{/);
  });
  it('63–64. answering speaks the learner\'s line — which cancels the line playing; every sound goes through the one `speak`', () => {
    const p = planOf('en');
    const s = respond(p, startNoSubtitles(), 'ticket');
    expect(nsSpeech(nsScreen(p, s))).toEqual({ text: 'One ticket to the centre, please.', rate: NORMAL_RATE });
    const tts = readFileSync(fileURLToPath(new URL('../../shared/audio/tts.ts', import.meta.url)), 'utf8');
    expect(tts).toContain('if (synth.speaking || synth.pending) synth.cancel();');
    const src = readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8');
    expect(src).not.toMatch(/speechSynthesis|new Audio|\.play\(\)/);
    // The other person answers only after the learner's line has been said (never on top of it).
    expect(src).toContain("void said.then((r) => { if (r !== 'interrupted') setTimeout(go, 350); });");
  });
  it('53. the closing lines are context: heard on the scene\'s last screen, never asked about — no options follow them', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p).states) {
        const sc = nsScreen(p, s);
        if (sc.kind === 'scene-end') { expect(nsSpeech(sc)!.text).toBe(sc.scene.closing.en); expect(draw(p, s)).not.toContain('data-option'); }
      }
      for (const sc of p.scenes) for (const t of decisions(p)) expect(t.line.en, lang).not.toBe(sc.closing.en);
    }
  });
});

/* ── Quick Mix ────────────────────────────────────────────────────────────────────────────────── */

describe('🎧 QUICK MIX — four fresh rewordings from the same worlds (55–57)', () => {
  it('the four rounds: 🚉 card or cash · 🍽️ and to drink · 🌇 first time here · 🍽️ the pasta okay — the same answers as the scenes', () => {
    expect(MIX.map((m) => [m.scene, m.line.t[0], m.answer.key])).toEqual([
      ['station', "That's ten euros. Card or cash?", 'card'],
      ['restaurant', 'And to drink?', 'water'],
      ['conversation', 'Hi! First time here?', 'first-time'],
      ['restaurant', 'Is everything okay with the pasta?', 'delicious-bill'],
    ]);
    expect(new Set(MIX.map((m) => m.scene))).toEqual(new Set(['station', 'restaurant', 'conversation']));
  });
  it('55–56. all prior-audited, no new vocabulary (no new food, drink, transport, place or payment word) — and no exact replay of a scene line', () => {
    for (const lang of LANGS) for (const t of planOf(lang).mix) {
      expect(newWords(lang, t.line.en), `${lang} ${t.id}`).toEqual([]);
      expect(planOf(lang).turns.map((x) => x.line.en), `${lang} ${t.id}`).not.toContain(t.line.en);
      expect(t.wrapper, `${lang} ${t.id}`).toBeUndefined();
    }
  });
});

/* ── wrong options ────────────────────────────────────────────────────────────────────────────── */

describe('WRONG OPTIONS — prior, usable, and never equally valid (58–60)', () => {
  /** Lines that WOULD also fit a turn — so they may never be offered there as "wrong". */
  const ALSO_FITS: Record<string, string[]> = {
    'where-to': ['single'], 'single-return': [], 'cash-card': [], platform: [],
    table: [], drink: [], order: ['water'], okay: ['delicious', 'bill'],
    view: [], 'first-time': [], 'old-town': ['beautiful', 'nice-talking'], 'mama-rosa': [],
    'mix-card': [], 'mix-drink': [], 'mix-first': [], 'mix-pasta': ['delicious', 'bill'],
  };
  it('58. every wrong option is a verified-prior sentence the learner can already use', () => {
    for (const lang of LANGS) for (const t of decisions(planOf(lang))) for (const o of t.options.filter((x) => x.id !== t.correct)) expect(prepared(lang, o.text), `${lang} ${t.id}: ${o.text}`).toBe(true);
  });
  it('59–60. every wrong option does something else (a different intent), and none of the lines that would also fit is ever offered as wrong', () => {
    for (const lang of LANGS) for (const t of decisions(planOf(lang))) {
      for (const o of t.options.filter((x) => x.id !== t.correct)) expect(o.intent, `${lang} ${t.id}: ${o.text}`).not.toBe(t.asks);
      expect(t.options.map((o) => o.id).filter((id) => ALSO_FITS[t.id]!.includes(id)), `${lang} ${t.id}`).toEqual([]);
      expect(new Set(t.options.map((o) => o.intent)).size, `${lang} ${t.id}`).toBe(3);
    }
  });
});

/* ── progress and result ──────────────────────────────────────────────────────────────────────── */

describe('PROGRESS and RESULT — non-numeric, confidence-based (65–71)', () => {
  it('65. progress is 🚉 → 🍽️ → 🌇 → 🎧 → ✅, each done / current / next — never a number', () => {
    const p = planOf('en');
    const w = walk(p);
    const seen = new Set(w.states.map((s) => nsProgress(p, s).map((x) => `${x.id}:${x.state}`).join(' ')));
    expect([...seen][0]).toBe('station:current restaurant:next conversation:next mix:next result:next');
    expect([...seen].at(-1)).toBe('station:done restaurant:done conversation:done mix:done result:done');
    for (const s of w.states) for (const x of nsProgress(p, s)) expect(['done', 'current', 'next']).toContain(x.state);
  });
  it('66–70. no score, XP, streak, accuracy percentage or timer — anywhere the learner looks', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const s of walk(p, (t) => [t.options.find((o) => o.id !== t.correct)!.id, t.correct]).states) {
        const text = decode(draw(p, s)).replace(/<[^>]+>/g, ' ');
        expect(text, `${lang} ${s.phase} ${s.beat}`).not.toMatch(SCOREBOARD);
      }
      expect(JSON.stringify(p.copy), lang).not.toMatch(SCOREBOARD);
    }
    expect(readFileSync(fileURLToPath(new URL('./NoSubtitlesStep.tsx', import.meta.url)), 'utf8')).not.toMatch(/setInterval|Date\.now|performance\.now/);
  });
  it('71. the result: ✅ YOU UNDERSTOOD REAL CONVERSATIONS — transport, restaurant, conversation understood ✓ (misses or not)', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const pick of [(t: NsTurn) => [t.correct], (t: NsTurn) => [t.options.find((o) => o.id !== t.correct)!.id, t.correct]]) {
        const end = walk(p, pick).states.at(-1)!;
        expect(end.phase).toBe('result');
        const html = decode(draw(p, end));
        expect([p.copy.resultTitle.he!, p.copy.resultTitle.en!].some((x) => html.includes(x)), lang).toBe(true);
        for (const sc of p.scenes) expect(html, sc.id).toContain(`data-understood="${sc.id}"`);
        expect((html.match(/city-outcome">✓</g) ?? []).length).toBe(3);
      }
      expect(p.copy.resultTitle.en).toBe('✅ YOU UNDERSTOOD REAL CONVERSATIONS');
      expect(p.scenes.map((s) => s.understood.en)).toEqual(['Transport understood', 'Restaurant understood', 'Conversation understood']);
    }
  });
});

/* ── art, video, scope ────────────────────────────────────────────────────────────────────────── */

describe('ART, VIDEO and SCOPE (54, 75–80, 83)', () => {
  const manifest = (): string => readFileSync(fileURLToPath(new URL('../../../../../docs/MISSION28_ASSET_MANIFEST.md', import.meta.url)), 'utf8');
  it('54. scene art gives context and never answer data: no price, payment, platform, water, pasta, bill or old town in any picture', () => {
    const ANSWER_DATA = ['🍝', '💶', '💵', '💳', '🪙', '💧', '🚰', '🧾', '🏛️', '🏰', '2️⃣', '3️⃣', '🔟', '🕙', '⏱️', '🍷', '🥤', '🍽️🍝'];
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const a of [...p.scenes.map((s) => s.art), p.mixArt!]) { expect(ANSWER_DATA, lang).not.toContain(a.emoji); if (a.image) expect(existsSync(fileURLToPath(new URL(`../../../public/${a.image}`, import.meta.url)))).toBe(true); }
      expect(p.scenes.map((s) => s.icon)).not.toContain('🍝');
      expect(p.scenes.map((s) => s.art.image)).toEqual(['images/mission19/platform.jpg', 'images/mission15/waiter.jpg', 'images/mission20/chat.jpg']);
      expect(p.mixArt).toEqual({ emoji: '🎧' });
    }
    expect(manifest()).toContain('Art supplies CONTEXT, never ANSWER DATA.');
  });
  it('79–80. the asset manifest exists, is marked READY, and keeps the slots minimal: one per world + one prop', () => {
    const doc = manifest();
    expect(doc).toContain('READY');
    const slots = [...doc.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
    expect(slots).toEqual(['station', 'restaurant', 'viewpoint', 'no-subtitles-progress']);
    expect(SCENES.map((s) => s.art)).toEqual(['🚉', '🍽️', '🌇']);
  });
  it('78. video: the standard resolver ({lang}_28.mp4) decides — none released, so the step is skipped; it is never offered before or during the performance', () => {
    const none: VideoManifest = { en: [], es: [], fr: [] };
    const one: VideoManifest = { en: [28], es: [28], fr: [28] };
    for (const lang of LANGS) {
      const d = day(lang);
      expect(missionVideo(lang, d.day, none, '/'), lang).toBeUndefined();
      expect(missionVideo(lang, d.day, one, '/')?.src, lang).toBe(`/videos/${lang}/${lang}_28.mp4`);
      expect(JSON.stringify(d), lang).not.toMatch(/\.mp4/);
      expect(d.steps.findIndex((s) => s.kind === 'video'), lang).toBeGreaterThan(d.steps.findIndex((s) => s.kind === 'noSubtitles'));
      expect(hidesConversation(d), lang).toBe(true);
      const phases = missionPhases(d);
      expect([phases.hasLearn, phases.practiceStart], lang).toEqual([false, 0]); // straight to the performance: nothing to learn first
      for (let i = 0; i < d.steps.length; i++) expect(practiceReplay({ hasVideo: false, hasConversation: false, stepKind: d.steps[i]!.kind, index: i }), lang).toBeNull();
    }
    const player = readFileSync(fileURLToPath(new URL('./Bootcamp.tsx', import.meta.url)), 'utf8');
    // (The gate covers every performance since the Mission 29 pass — `isPerformance`: No Subtitles and the Dress Rehearsal.)
    expect(isPerformance(day('en'))).toBe(true);
    expect(player).toContain('const video = isPerformance(day) && !done ? undefined : missionVideo(');
    expect(player).toContain("const video = isPerformance(day) && step?.kind !== 'video' ? undefined : missionVideo(");
    expect(player).toContain('const convo = hidesConversation(day) && !done ? null : primaryDialogue(day);');
  });
  it('75. Missions 01–27 are byte-for-byte unchanged (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 27)).toEqual({ en: 'ccd57f87', es: '847036f8', fr: '07c08c44' });
  });
  it('76. Mission 30 is byte-for-byte unchanged by this pass (Missions 29–30 have their own passes since: mission29.test.ts, mission30.test.ts — re-pinned after Mission 30\'s)', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 30 re-pinned after its own pass (mission30.test.ts).
  });
  it('77. the unrelated {lang}_26.mp4 files are NOT in the repository (untracked, never committed), and no Mission 28 video is either', () => {
    const root = fileURLToPath(new URL('../../../../../', import.meta.url));
    if (!existsSync(`${root}.git`)) return; // an exported tree: nothing to check
    const tracked = execFileSync('git', ['ls-files', 'apps/web/public/videos'], { cwd: root, encoding: 'utf8' });
    expect(tracked).not.toMatch(/_26\.mp4/);
    expect(tracked).not.toMatch(/_28\.mp4/);
  });
  it('83. the performance mode is its own step: no dialogue anywhere is audio-only, and every other conversation keeps its line and its translation', () => {
    for (const lang of LANGS) for (const m of BOOTCAMP_PLAN) expect(JSON.stringify(MISSIONS_BY_LANG[lang]![m.day]!.dialogues), `${lang} ${m.id}`).not.toContain('audioOnly');
    const player = readFileSync(fileURLToPath(new URL('./Bootcamp.tsx', import.meta.url)), 'utf8');
    expect(player).toContain('<NpcLine npc={npc} gloss={dialogue.cold ? undefined : dialogueTr(displayNpc)}>');
    expect(player).toContain('{dialogue.cold ? displayNpc.en : <TappableText text={displayNpc.en} />}');
    // The teaching missions' conversations are not cold: written, tappable and translated, as before.
    for (let n = 1; n <= 27; n++) if (![10, 18, 24].includes(n)) for (const d of Object.values(day('en', n).dialogues)) expect(d.cold, `M${n} ${d.id}`).toBeUndefined();
  });
});
