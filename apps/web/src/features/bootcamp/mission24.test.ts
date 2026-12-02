import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITY_STOP_IMAGES, citySceneImage } from './cityCheckpointVisuals.js';
import { afterEach, describe, expect, it } from 'vitest';
import { cinematicTranscript } from './exportDialogue.js';
import { BOOTCAMP_PLAN } from './plan.js';
import { MISSIONS_BY_LANG } from './registry.js';
import { isAdaptiveCheckpoint, missionPhases } from './missionFlow.js';
import { learnedBefore, missionContent, senseOf, teachingEncounters, type PriorLearning } from './priorLearning.js';
import { checkpointTransfer } from './checkpointAudit.js';
import { validatePracticeStep } from './practiceEngines.js';
import {
  CAPABILITIES, SCAN_CAPABILITIES, SCAN_SKILL, SKILLS, SKILL_CAPABILITY, cityInteractions, cityReport, cityScreen, currentTask, isCityRestorable, proceed,
  repairAgenda, respond, routeProgress, screenSpeech, startCity,
  type CityPlan, type CityScreen, type CityState, type CityTask, type SayOption,
} from './cityCheckpoint.js';
import type { CoverageLang } from './mission01Coverage.js';
import type { BootcampDayContent, BootcampStep } from './types.js';

/**
 * Mission 24 — CHECKPOINT: City & Conversation, rebuilt as an ADAPTIVE city checkpoint:
 * ⚡ CITY SCAN → 🩹 QUICK FIX (only the misses) → 🗺️ CITY RUN (the four locked scenes, once) → 🔀 CITY MIX
 * (new, verified-prior details) → 🔧 FINAL FIX (only what is still unresolved) → ✅ CITY READY.
 * Numbered tests follow the brief's list (1–60); the rest pin the audits behind them.
 */

const LANGS = ['en', 'es', 'fr'] as const;
type Lang = (typeof LANGS)[number];
const day = (lang: Lang, n = 24): BootcampDayContent => MISSIONS_BY_LANG[lang]![BOOTCAMP_PLAN[n - 1]!.day]!;
const planOf = (lang: Lang): CityPlan => (day(lang).steps.find((s): s is Extract<BootcampStep, { kind: 'cityCheckpoint' }> => s.kind === 'cityCheckpoint')!).plan;
const strip = (id: string): string => id.replace(/^[a-z]{2}\./, '');
const fnv = (s: string): string => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const raw = (a: number, b?: number) => Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(BOOTCAMP_PLAN.slice(a, b).map((m) => MISSIONS_BY_LANG[l]![m.day]!)))]));
const transcript = (lang: Lang): [string, string][][] => Object.values(day(lang).dialogues).map((d) => cinematicTranscript(d).map((x) => [x.who, x.en]));

/** Plays the checkpoint: `miss[taskId]` wrong answers first (each time a different wrong option), then the right one. */
function drive(plan: CityPlan, miss: Record<string, number> = {}, from?: CityState): { state: CityState; screens: CityScreen[]; trail: CityState[] } {
  let s = from ?? startCity(plan);
  const screens: CityScreen[] = [];
  const trail: CityState[] = [];
  const done: Record<string, number> = {};
  for (let i = 0; i < 600 && s.phase !== 'ready'; i++) {
    trail.push(s);
    const sc = cityScreen(plan, s);
    screens.push(sc);
    if (sc.kind === 'meaning' || sc.kind === 'say') {
      const t = sc.task;
      const k = done[t.id] ?? 0;
      if (k < (miss[t.id] ?? 0)) { done[t.id] = k + 1; s = respond(plan, s, sc.options.find((o) => o.id !== t.correct)!.id); }
      else s = respond(plan, s, t.correct);
    } else s = proceed(plan, s);
  }
  trail.push(s);
  screens.push(cityScreen(plan, s));
  return { state: s, screens, trail };
}
const phasesSeen = (screens: CityScreen[]): string[] => [...new Set(screens.map((x) => ('phase' in x ? x.phase : x.kind === 'stop-end' ? 'run' : 'ready')))];
const allTasks = (p: CityPlan): CityTask[] => [...p.scan, ...p.fix.map((f) => f.check), ...p.run, ...p.mix, ...p.repair.map((r) => r.check)];
const answerOf = (t: CityTask & { kind: 'say' }): SayOption => t.options.find((o) => o.id === t.correct)!;

/* The brief's canonical scenes, VERBATIM. English is compared with the curly apostrophe written straight —
   the one typographic convention every English mission of the repository uses (its learner sentences are
   the earlier missions' own, same id and wording). French and Spanish are compared character for character. */
const BRIEF: Record<Lang, string[][]> = {
  en: [
    ['Hello! Where are you headed?', 'One ticket to the centre, please.', 'Single or return?', 'Single, please.', 'That’s three euros. It leaves every ten minutes.', 'Which platform?', 'Platform two. Straight ahead.', 'Does this stop at the museum?', 'Yes — it’s three stops. I’ll tell you when.'],
    ['Welcome! Do you like it here?', 'Yes, I like it a lot.', 'You should take the boat tour. It’s fifty euros.', 'I think it’s too expensive.', 'Really? Then you should try the old town. It’s free.', 'Can you recommend a place?', 'Of course — try ‘Mama Rosa’, in the old town. It’s very good.'],
    ['Here’s your meal — one steak!', 'This isn’t what I ordered.', 'Oh no, I’m so sorry! What did you order?', 'I ordered the pasta.', 'Of course — I’ll bring the right one right away.', 'No problem, thank you.', 'Thank you for your patience. Dessert is on the house!'],
    ['Hey! Where were you yesterday?', 'I went to the old town.', 'Did you like it?', 'Yes, it was great!', 'So, where are you going next?', 'I’m going to Vietnam.', 'Wow! How long will you be there?', 'I’ll be there for two weeks.', 'Already! We’ll miss you.', 'And you? Where are you going next?', 'Me? I’m going home. Are you coming?', 'Maybe. I’m not sure — I’m tired.', 'Great! See you at six!'],
  ],
  es: [
    ['¡Hola! ¿A dónde va?', 'Un billete para el centro, por favor.', '¿Solo ida o ida y vuelta?', 'Solo ida, por favor.', 'Son tres euros. Sale cada diez minutos.', '¿Qué andén?', 'Andén número dos. Todo recto.', '¿Para en el museo?', 'Sí — son tres paradas. Le aviso cuándo.'],
    ['¡Bienvenido! ¿Le gusta este lugar?', 'Sí, me gusta mucho.', 'Debería hacer el paseo en barco. Son cincuenta euros.', 'Creo que es demasiado caro.', '¿De verdad? Entonces debería visitar el casco antiguo. Es gratis.', '¿Me puede recomendar un sitio?', 'Claro — pruebe «Mama Rosa», en el casco antiguo. Es muy bueno.'],
    ['Aquí tiene su plato — ¡un filete!', 'Esto no es lo que pedí.', '¡Ay, lo siento muchísimo! ¿Qué pidió?', 'Pedí la pasta.', 'Claro — le traigo el correcto enseguida.', 'No pasa nada, gracias.', 'Gracias por su paciencia. ¡El postre corre por cuenta de la casa!'],
    ['¡Hola! ¿Dónde estuviste ayer?', 'Fui al casco antiguo.', '¿Te gustó?', '¡Sí, estuvo genial!', 'Bueno, ¿a dónde vas después?', 'Voy a Vietnam.', '¡Guau! ¿Cuánto tiempo vas a estar allí?', 'Voy a estar allí dos semanas.', '¡Ya! Te vamos a echar de menos.', '¿Y tú? ¿A dónde vas después?', '¿Yo? Me voy a casa. ¿Vienes?', 'Quizás. No estoy seguro — estoy cansado.', '¡Genial! ¡Nos vemos a las seis!'],
  ],
  fr: [
    ['Bonjour ! Vous allez où ?', 'Un billet pour le centre, s’il vous plaît.', 'Aller simple ou aller-retour ?', 'Aller simple, s’il vous plaît.', 'Ça fait trois euros. Ça part toutes les dix minutes.', 'Quel quai ?', 'Quai numéro deux. Tout droit.', 'Ça s’arrête au musée ?', 'Oui — c’est à trois arrêts. Je vous dirai quand.'],
    ['Bienvenue ! Ça vous plaît ici ?', 'Oui, j’aime beaucoup.', 'Vous devriez faire le tour en bateau. C’est cinquante euros.', 'Je pense que c’est trop cher.', 'Vraiment ? Alors vous devriez essayer la vieille ville. C’est gratuit.', 'Vous pouvez recommander un endroit ?', 'Bien sûr — essayez « Mama Rosa », dans la vieille ville. C’est très bon.'],
    ['Voici votre plat — un steak !', 'Ce n’est pas ce que j’ai commandé.', 'Oh non, je suis vraiment désolé ! Qu’avez-vous commandé ?', 'J’ai commandé les pâtes.', 'Bien sûr — je vous apporte le bon tout de suite.', 'Pas de problème, merci.', 'Merci de votre patience. Le dessert est offert par la maison !'],
    ['Salut ! Tu étais où hier ?', 'Je suis allé dans la vieille ville.', 'Tu as aimé ?', 'Oui, c’était super !', 'Alors, tu vas où après ?', 'Je vais au Vietnam.', 'Waouh ! Tu restes combien de temps ?', 'Je vais rester deux semaines.', 'Déjà ! Tu vas nous manquer.', 'Et toi ? Tu vas où après ?', 'Moi ? Je rentre chez moi. Tu viens ?', 'Peut-être. Je ne suis pas sûr — je suis fatigué.', 'Super ! À six heures !'],
  ],
};
/** The scenes' Hebrew, as the frozen repository version gives it (the supplied meanings). */
const HEBREW: string[][] = [
  ['שלום! לאן אתה נוסע?', 'כרטיס אחד למרכז, בבקשה.', 'הלוך או הלוך-חזור?', 'הלוך, בבקשה.', 'זה שלושה יורו. יוצא כל עשר דקות.', 'איזה רציף?', 'רציף שתיים. ישר קדימה.', 'זה עוצר במוזיאון?', 'כן — זה שלוש תחנות. אני אגיד לך מתי.'],
  ['ברוך הבא! אתה אוהב את המקום?', 'כן, אני מאוד אוהב.', 'כדאי לך לעשות את הסיור בסירה. זה חמישים יורו.', 'אני חושב שזה יקר מדי.', 'באמת? אז כדאי לך לנסות את העיר העתיקה. זה בחינם.', 'אתה יכול להמליץ על מקום?', "בטח — תנסה את 'מאמא רוזה', בעיר העתיקה. מאוד טוב שם."],
  ['הנה הארוחה שלך — סטייק אחד!', 'זה לא מה שהזמנתי.', 'אוי לא, אני מצטער מאוד! מה הזמנת?', 'הזמנתי את הפסטה.', 'כמובן — אביא את הנכון מיד.', 'אין בעיה, תודה.', 'תודה על הסבלנות. הקינוח על חשבון הבית!'],
  ['היי! איפה היית אתמול?', 'הלכתי לעיר העתיקה.', 'אהבת?', 'כן, היה מעולה!', 'אז לאן אתה נוסע אחרי זה?', 'אני נוסע לווייטנאם.', 'וואו! כמה זמן תהיה שם?', 'אני אהיה שם שבועיים.', 'כבר! נתגעגע אליך.', 'ואתה? לאן אתה נוסע אחרי זה?', 'אני? אני חוזר הביתה. אתה בא?', 'אולי. אני לא בטוח — אני עייף.', 'מעולה! נתראה בשש!'],
];
/** The canonical transcript of the four scenes (who · text · Hebrew), the SAME value as the frozen pre-pass Mission 24. */
const TRANSCRIPT_PRINT = { en: '985819f9', es: '70871882', fr: 'b20a1aaa' };

/** The one word the locked scenes use that Missions 01–23 never teach — reported, never hidden, never decisive. */
const SHOULD: Record<Lang, string> = { en: 'should', es: 'debería', fr: 'devriez' };
/** The locked closing line of the wrong-meal scene: context only (Mission 22 too: `M22_CONTEXT_ONLY`), never tested. */
const DESSERT: Record<Lang, string> = { en: 'Thank you for your patience. Dessert is on the house!', es: 'Gracias por su paciencia. ¡El postre corre por cuenta de la casa!', fr: 'Merci de votre patience. Le dessert est offert par la maison !' };

const prior = (lang: Lang): PriorLearning => learnedBefore(lang as CoverageLang, 24);
const knownLine = (text: string, p: PriorLearning): boolean => checkpointTransfer(text, p).how !== 'unknown';

/* ── the conversation is locked ───────────────────────────────────────────────────────────────── */

describe('the four scenes are the brief’s, word for word', () => {
  for (const [n, lang] of [[1, 'en'], [2, 'es'], [3, 'fr']] as const) {
    it(`${n}. all canonical ${lang.toUpperCase()} scenes are exact`, () => {
      const brief = BRIEF[lang].map((sc) => sc.map((l) => (lang === 'en' ? l.replace(/[’‘]/g, "'") : l)));
      expect(transcript(lang).map((sc) => sc.map(([, t]) => t))).toEqual(brief);
      for (const sc of transcript(lang)) expect(sc.map(([who]) => who).join(''), lang).toMatch(/^(npc,?you)+npc$|^(npcyou)+npc$/);
    });
  }
  it('the canonical transcript (who · text · Hebrew) is byte-identical to the frozen pre-pass Mission 24', () => {
    expect(Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(Object.values(day(l).dialogues).map((d) => cinematicTranscript(d).map((x) => [x.who, x.en, x.he]))))]))).toEqual(TRANSCRIPT_PRINT);
  });
  it('4. Hebrew support is exact — the same meanings in every language', () => {
    for (const lang of LANGS) {
      expect(Object.values(day(lang).dialogues).map((d) => cinematicTranscript(d).map((x) => x.he)), lang).toEqual(HEBREW);
    }
  });
});

/* ── the checkpoint's place and shape ─────────────────────────────────────────────────────────── */

describe('Mission 24 is a checkpoint, in its place', () => {
  it('5. position: Mission 24 of 30, registry key 23, phase 4, between Opinions (23) and Lost / Stolen (25)', () => {
    expect(BOOTCAMP_PLAN[23]).toMatchObject({ id: 'city-day-checkpoint', day: 23, phase: 4 });
    expect([BOOTCAMP_PLAN[22]!.id, BOOTCAMP_PLAN[24]!.id]).toEqual(['opinions-reactions', 'lost-stolen-police']);
    expect(BOOTCAMP_PLAN).toHaveLength(30);
  });
  it('6. checkpoint flag: a checkpoint in the plan, an adaptive checkpoint at runtime — one step, then the summary', () => {
    expect(BOOTCAMP_PLAN[23]!.checkpoint).toBe(true);
    for (const lang of LANGS) {
      expect(day(lang).steps.map((s) => s.kind), lang).toEqual(['talk', 'cityCheckpoint', 'summary']);
      expect(isAdaptiveCheckpoint(day(lang)), lang).toBe(true);
      expect(missionPhases(day(lang)).hasLearn, lang).toBe(false);
      expect(day(lang).title.en).toBe('CHECKPOINT: City & Conversation');
    }
  });
  it('the route is one connected day: 🚉 get around → 🧭 talk to locals → 🍝 fix a problem → 💬 catch up → ✅', () => {
    expect(planOf('en').stops.map((s) => `${s.icon} ${s.label.en}`)).toEqual(['🚉 Get around', '🧭 Talk to locals', '🍝 Fix a problem', '💬 Catch up']);
    const p = planOf('en');
    expect(routeProgress(p, startCity(p)).map((x) => x.state)).toEqual(['next', 'next', 'next', 'next']);
    const { trail } = drive(p);
    const runStates = trail.filter((s) => s.phase === 'run');
    expect(routeProgress(p, runStates[0]!).map((x) => x.state)).toEqual(['current', 'next', 'next', 'next']);
    expect(routeProgress(p, runStates.find((s) => s.beat === 'stop-end')!).map((x) => x.state)).toEqual(['done', 'next', 'next', 'next']);
    expect(routeProgress(p, trail.at(-1)!).map((x) => x.state)).toEqual(['done', 'done', 'done', 'done']);
  });
});

/* ── ⚡ CITY SCAN ─────────────────────────────────────────────────────────────────────────────── */

describe('⚡ CITY SCAN — six comprehension checks, nothing taught first', () => {
  it('7. six scan checks — the six capabilities, each on a locked line of the other person', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.scan.map((t) => t.capability), lang).toEqual(['transport-type', 'schedule', 'recommendation', 'ordered-item', 'past-location', 'future-duration']);
      const npcLines = transcript(lang).flat().filter(([who]) => who === 'npc').map(([, t]) => t);
      for (const t of p.scan) expect(npcLines.some((l) => l === t.cue.en || l.endsWith(` ${t.cue.en}`)), `${lang} ${t.id}: ${t.cue.en}`).toBe(true);
      for (const t of p.scan) { expect(t.kind, lang).toBe('meaning'); expect(t.options, lang).toHaveLength(3); }
    }
    expect(planOf('en').scan.map((t) => t.cue.en)).toEqual(['Single or return?', 'It leaves every ten minutes.', "It's free.", "Oh no, I'm so sorry! What did you order?", 'Hey! Where were you yesterday?', 'Wow! How long will you be there?']);
  });
  it('semantic choices — "what is the person asking / saying?", never a word-for-word translation', () => {
    for (const lang of LANGS) for (const t of planOf(lang).scan) {
      expect(t.question.en, lang).toMatch(/^What are they (asking|telling) you\?$/);
      for (const o of t.options) {
        expect((o.label.en ?? '').toLowerCase(), `${lang} ${t.id}`).not.toBe(t.cue.tr?.en?.toLowerCase() ?? t.cue.en.toLowerCase());
        expect(o.label.he, `${lang} ${t.id}`).not.toBe(t.cue.he);
      }
    }
  });
  it('8. the scan comes first, with no teaching before it: the opening card, then straight into the first check', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      expect(d.steps[0]!.kind).toBe('talk');
      const p = planOf(lang);
      const first = cityScreen(p, startCity(p));
      expect(first.kind, lang).toBe('meaning');
      expect(first.kind === 'meaning' && first.phase, lang).toBe('scan');
      // The opening card names the route, never a line of the conversation.
      const talk = JSON.stringify(d.steps[0]);
      for (const [, t] of transcript(lang).flat()) expect(talk.includes(t), `${lang}: ${t}`).toBe(false);
    }
  });
  it('9. the scan tracks misses by capability — noted, never shown: no reveal, no verdict, the next check follows', () => {
    const p = planOf('en');
    let s = startCity(p);
    const t = currentTask(p, s)!;
    s = respond(p, s, t.options.find((o) => o.id !== t.correct)!.id);
    expect(s.needsRepair).toEqual({ 'transport-type': true });
    expect(s.beat).toBe('ask');
    expect(currentTask(p, s)!.id).toBe('s.schedule');
    expect(cityScreen(p, s).kind).toBe('meaning');
  });
  it('10. a perfect scan skips the quick fix completely — not even an empty screen', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      let s = startCity(p);
      for (const t of p.scan) s = respond(p, s, t.correct);
      expect(s.phase, lang).toBe('run');
      expect(cityScreen(p, s).kind, lang).toBe('say');
      expect(drive(p).screens.some((x) => 'phase' in x && x.phase === 'fix'), lang).toBe(false);
    }
  });
});

/* ── 🩹 QUICK FIX ─────────────────────────────────────────────────────────────────────────────── */

describe('🩹 QUICK FIX — only what the scan missed, one small unit each', () => {
  it('11. one scan miss creates only that repair', () => {
    const p = planOf('en');
    const { trail, screens } = drive(p, { 's.past-location': 1 });
    const fix = trail.find((s) => s.phase === 'fix')!;
    expect(fix.agenda).toEqual(['past-location']);
    expect(screens.filter((x) => 'phase' in x && x.phase === 'fix').map((x) => x.kind)).toEqual(['card', 'meaning']);
  });
  it('12. several misses create only the matching repairs, in scan order', () => {
    const p = planOf('en');
    const { trail } = drive(p, { 's.future-duration': 1, 's.transport-type': 1, 's.ordered-item': 1 });
    expect(trail.find((s) => s.phase === 'fix')!.agenda).toEqual(['transport-type', 'ordered-item', 'future-duration']);
  });
  it('13. the unit is the line and its meaning, then ONE fresh recognition check — a new line, never the scan’s again', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const canonical = transcript(lang).flat().map(([, t]) => t);
      for (const f of p.fix) {
        const scanTask = p.scan.find((t) => t.capability === f.capability)!;
        expect(f.check.cue.en, `${lang} ${f.capability}`).not.toBe(scanTask.cue.en);
        expect(canonical.includes(f.check.cue.en), `${lang} ${f.capability}`).toBe(false);
        expect(f.check.skill, lang).toBe(SCAN_SKILL[f.capability]);
        expect((f.meaning.en ?? '').length, lang).toBeLessThan(110); // a meaning, not a lesson
      }
      // The card replays the scan's own line: hear it, with its meaning.
      const { screens } = drive(p, { 's.schedule': 1 });
      const card = screens.find((x) => x.kind === 'card')!;
      expect(card.kind === 'card' && card.line?.en, lang).toBe(p.scan[1]!.cue.en);
    }
  });
  it('a fix check answered right repairs the capability; answered wrong, it shows the meaning that fits and moves on (one unit, never a loop)', () => {
    const p = planOf('en');
    const ok = drive(p, { 's.recommendation': 1 });
    expect(ok.state.attempts.filter((a) => a.phase === 'fix')).toEqual([{ phase: 'fix', task: 'q.recommendation', skill: 'recommendation', correct: true, try: 1 }]);
    const bad = drive(p, { 's.recommendation': 1, 'q.recommendation': 1 });
    expect(bad.screens.filter((x) => 'phase' in x && x.phase === 'fix').map((x) => x.kind)).toEqual(['card', 'meaning', 'reveal']);
    expect(bad.state.attempts.filter((a) => a.phase === 'fix')).toHaveLength(1);
  });
});

/* ── 🗺️ CITY RUN ─────────────────────────────────────────────────────────────────────────────── */

describe('🗺️ CITY RUN — the four locked scenes, once each, no teaching inside', () => {
  it('14. the four canonical scenes run once each: 16 turns (4 · 3 · 3 · 6), each cue the locked line before the learner’s', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.run.map((t) => t.stop).join(','), lang).toBe('transport,transport,transport,transport,locals,locals,locals,problem,problem,problem,catch-up,catch-up,catch-up,catch-up,catch-up,catch-up');
      const sc = transcript(lang);
      const pairs = sc.flatMap((x) => x.flatMap(([who, t], i) => (who === 'you' ? [[x[i - 1]![1], t]] : [])));
      expect(p.run.map((t) => [t.cue.en, answerOf(t).text]), lang).toEqual(pairs);
      expect(p.stops.map((s) => s.closing.en), lang).toEqual(sc.map((x) => x.at(-1)![1]));
      const { screens } = drive(p);
      expect(screens.filter((x) => x.kind === 'stop-end').map((x) => x.kind === 'stop-end' && x.stop.id), lang).toEqual(['transport', 'locals', 'problem', 'catch-up']);
      expect(screens.filter((x) => x.kind === 'say' && x.phase === 'run'), lang).toHaveLength(16);
    }
  });
  const capability = (n: string, skills: string[], answers: string[]) => it(n, () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const turns = p.run.filter((t) => skills.includes(t.skill));
      expect(turns.map((t) => strip(answerOf(t).itemId)), lang).toEqual(answers);
      // A first-try miss here marks only its own capability; the rest of the day stays ready.
      const r = drive(p, { [turns[0]!.id]: 1, [p.mix.find((m) => SKILL_CAPABILITY[m.skill] === SKILL_CAPABILITY[turns[0]!.skill])?.id ?? '']: 0 });
      const report = cityReport(r.state).capabilities;
      for (const c of report) expect(c.outcome, `${lang} ${c.id}`).toBe(c.id === SKILL_CAPABILITY[turns[0]!.skill] ? 'fixed' : 'ready');
    }
  });
  capability('15. station capability (get around): the ticket, the kind, the platform, the stop', ['ticket', 'route'], ['phrase.trans.one-ticket', 'phrase.trans.single', 'phrase.trans.which-platform', 'phrase.trans.does-stop']);
  capability('16. recommendation capability: like it here, the opinion, asking for a place', ['recommendation'], ['phrase.talk.i-like-it', 'phrase.opin.i-think-expensive', 'phrase.talk.recommend-place']);
  capability('17. problem-solving capability: the wrong meal, what was ordered, thanks', ['problem'], ['phrase.fix.not-ordered', 'phrase.fix.i-ordered', 'phrase.fix.no-problem-thanks']);
  capability('18. past capability: where you were, how it was', ['past'], ['phrase.past.i-went', 'phrase.past.it-was-great']);
  capability('19. future capability: where next, how long', ['future'], ['phrase.future.going-to-vietnam', 'phrase.future.ill-be-there']);
  capability('20. ask-back capability: "And you? Where are you going next?"', ['ask-back'], ['phrase.future.where-next']);
  capability('21. uncertainty capability: "Maybe. I’m not sure — I’m tired."', ['uncertainty'], ['phrase.opin.not-sure']);
  it('the learner says the canonical turns exactly (Scene 4 integrates past → reaction → next → duration → ask back → uncertainty)', () => {
    for (const lang of LANGS) expect(planOf(lang).run.map((t) => answerOf(t).text), lang).toEqual(BRIEF[lang].flatMap((sc) => sc.filter((_, i) => i % 2 === 1)).map((l) => (lang === 'en' ? l.replace(/’/g, "'") : l)));
    expect(planOf('en').run.filter((t) => t.stop === 'catch-up').map((t) => t.skill)).toEqual(['past', 'past', 'future', 'future', 'ask-back', 'uncertainty']);
  });
  it('22. the first miss in the conversation: the SAME line, again, slowly — the same choices come back', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      let s = drive(p).trail.find((x) => x.phase === 'run')!;
      const before = cityScreen(p, s);
      const t = currentTask(p, s)!;
      s = respond(p, s, t.options.find((o) => o.id !== t.correct)!.id);
      const after = cityScreen(p, s);
      expect(after.kind === 'say' && after.slow, lang).toBe(true);
      expect(after.kind === 'say' && after.task.cue.en, lang).toBe(before.kind === 'say' && before.task.cue.en);
      expect(after.kind === 'say' && after.options.map((o) => o.id).sort(), lang).toEqual(t.options.map((o) => o.id).sort());
      expect(screenSpeech(after), lang).toEqual({ text: t.cue.en, rate: 0.72 });
    }
  });
  it('23. no lecture on a first miss: no cue, no translation, no answer shown', () => {
    const p = planOf('en');
    let s = drive(p).trail.find((x) => x.phase === 'run')!;
    const t = currentTask(p, s)!;
    s = respond(p, s, t.options.find((o) => o.id !== t.correct)!.id);
    const sc = cityScreen(p, s);
    expect(sc.kind).toBe('say');
    expect(sc.kind === 'say' && sc.hint).toBeUndefined();
    expect(JSON.stringify(sc)).not.toMatch(/"meaning":\{"he":"[^"]*","en":"[^"]*"\}.*"kind":"reveal"/);
    expect(s.beat).toBe('ask');
  });
  it('24. a second miss: one tiny contextual cue — what is being asked, never the answer — then retry', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      for (const turn of p.run) {
        expect((turn.hint.en ?? '').length, `${lang} ${turn.id}`).toBeLessThan(70);
        for (const o of turn.options) expect((turn.hint.en ?? '').includes(o.text), `${lang} ${turn.id}`).toBe(false);
      }
      let s = drive(p).trail.find((x) => x.phase === 'run')!;
      const t = currentTask(p, s)!;
      const wrong = t.options.filter((o) => o.id !== t.correct);
      s = respond(p, respond(p, s, wrong[0]!.id), wrong[1]!.id);
      const sc = cityScreen(p, s);
      expect(sc.kind === 'say' && sc.hint?.en, lang).toBe(p.run[0]!.hint.en);
      expect(sc.kind === 'say' && sc.options.map((o) => o.id).sort(), lang).toEqual(t.options.map((o) => o.id).sort()); // retry: the same choices, with the cue
      // From a third miss on, each wrong pick is taken away — a turn always ends.
      const third = respond(p, s, wrong[0]!.id);
      expect(cityScreen(p, third).kind === 'say' && (cityScreen(p, third) as Extract<CityScreen, { kind: 'say' }>).options.map((o) => o.id).includes(wrong[0]!.id), lang).toBe(false);
    }
    expect(planOf('en').run.find((t) => t.id === 'r.single')!.hint.en).toBe('🎫 They’re asking which ticket: one way, or there and back.');
    expect(planOf('en').run.find((t) => t.id === 'r.how-long')!.hint.en).toBe('⏳ They’re asking how long you’ll be there.');
    expect(planOf('en').run.find((t) => t.id === 'r.yesterday')!.hint.en).toBe('🕘 They’re asking where you were yesterday.');
  });
  it('25. after the retry the conversation goes on from where it was — the scene is never restarted', () => {
    const p = planOf('en');
    const { trail } = drive(p, { 'r.what': 2 });
    const at = trail.findIndex((s) => s.phase === 'run' && s.agenda[s.cursor] === 'r.what' && s.misses === 2);
    const next = trail.slice(at + 1).find((s) => s.beat === 'ask')!;
    expect(next.agenda[next.cursor]).toBe('r.right-one');
    expect(trail.filter((s) => s.phase === 'run' && s.beat === 'ask' && s.agenda[s.cursor] === 'r.steak').length).toBe(1);
  });
  it('26. misses become repair state — recorded by skill for the final fix', () => {
    const p = planOf('en');
    const { trail, state } = drive(p, { 'r.miss': 1 });
    expect(state.attempts.filter((a) => a.task === 'r.miss').map((a) => [a.correct, a.try])).toEqual([[false, 1], [true, 2]]);
    expect(trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['ask-back']);
  });
});

/* ── 🔀 CITY MIX ─────────────────────────────────────────────────────────────────────────────── */

describe('🔀 CITY MIX — the same functions, new details', () => {
  it('27. at most six rounds — one per capability: ticket · recommendation · problem · past · future · uncertainty', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(p.mix.length, lang).toBeLessThanOrEqual(6);
      expect(new Set(p.mix.map((m) => SKILL_CAPABILITY[m.skill])).size, lang).toBe(6);
      expect(p.mix.map((m) => m.skill), lang).toEqual(['ticket', 'recommendation', 'problem', 'past', 'future', 'uncertainty']);
    }
  });
  it('28. the details change: no round replays the centre, the museum, the pasta, Vietnam or two weeks', () => {
    const CANON: Record<Lang, RegExp> = { en: /centre|museum|pasta|Vietnam|two weeks/i, es: /centro|museo|pasta|Vietnam|dos semanas/i, fr: /centre|musée|pâtes|Vietnam|deux semaines/i };
    for (const lang of LANGS) for (const m of planOf(lang).mix) {
      expect(answerOf(m).text, `${lang} ${m.id}`).not.toMatch(CANON[lang]);
      expect(m.cue.en, `${lang} ${m.id}`).not.toMatch(CANON[lang]);
      expect(transcript(lang).flat().some(([, t]) => t === m.cue.en), `${lang} ${m.id}`).toBe(false);
    }
    expect(planOf('en').mix.map((m) => answerOf(m).text)).toEqual(['One ticket to the airport, please.', "Okay, let's do it.", 'I ordered the chicken.', 'I went to the beach.', "I'll be there for one week.", "Maybe. I'm not sure."]);
  });
  it('29. every changed detail is verified prior — learnedBefore(lang, 24), each language on its own', () => {
    for (const lang of LANGS) {
      const p = prior(lang);
      const swaps = [...planOf(lang).mix, ...planOf(lang).repair.map((r) => r.check)].flatMap((t) => t.options.filter((o) => o.swap));
      expect(swaps.length, lang).toBeGreaterThan(10);
      for (const o of swaps) {
        const frame = day(lang).items.find((i) => i.id === o.swap!.frameItemId)!.text;
        expect(['taught', 'chunks'], `${lang} frame “${frame}”`).toContain(checkpointTransfer(frame, p).how);
        expect(frame.replace(o.swap!.from, o.swap!.to), lang).toBe(o.text);
        expect(knownLine(o.swap!.to, p), `${lang} detail “${o.swap!.to}”`).toBe(true);
        expect(checkpointTransfer(o.text, p).how, `${lang} “${o.text}”`).not.toBe('unknown');
      }
    }
  });
  it('30. no optional content creates prior: Mission 15’s skippable "…should know?" branch does not make "should" known', () => {
    for (const lang of LANGS) expect(prior(lang).words.has(SHOULD[lang]), lang).toBe(false);
  });
  it('31. no transferOnly content creates prior: a transfer check teaches nothing — prior learning is the same without them', () => {
    const noTransfer = (l: CoverageLang, n: number): BootcampDayContent => { const d = missionContent(l, n); return { ...d, steps: d.steps.filter((s) => !('transferOnly' in s && s.transferOnly)) }; };
    for (const lang of LANGS) expect([...learnedBefore(lang, 24, noTransfer).words].sort(), lang).toEqual([...prior(lang).words].sort());
  });
  it('32. no future mission content leaks: prior learning is Missions 01–23 only, and every checkpoint line is made of it', () => {
    for (const lang of LANGS) {
      expect(prior(lang).missions).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
      const p = planOf(lang);
      const lines = [...p.fix.map((f) => f.check.cue.en), ...[...p.mix, ...p.repair.map((r) => r.check)].flatMap((t) => [t.cue.en, ...t.options.map((o) => o.text), ...(t.before ? [t.before] : [])])];
      for (const l of lines) expect(knownLine(l, prior(lang)), `${lang} “${l}”`).toBe(true);
    }
  });
  it('a mix round answered wrong shows the line that fits and moves on; the skill then waits for the final fix', () => {
    const p = planOf('en');
    const { screens, trail } = drive(p, { 'x.past': 1 });
    expect(screens.filter((x) => 'phase' in x && x.phase === 'mix').map((x) => x.kind)).toEqual(['say', 'say', 'say', 'say', 'reveal', 'say', 'say']);
    expect(trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['past']);
  });
});

/* ── the semantic audit ──────────────────────────────────────────────────────────────────────── */

describe('the semantic prior audit — every line, every option, in its own sense', () => {
  it('33. clean: every line of the checkpoint is retrievable — except the one reported gap and the dessert line (context only)', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const pr = prior(lang);
      const unknown: string[] = [];
      for (const t of allTasks(p)) for (const l of [t.cue.en, ...(t.kind === 'say' ? t.options.map((o) => o.text) : [])]) {
        const r = checkpointTransfer(l, pr);
        if (r.how === 'unknown') unknown.push(`${r.unknown.join(',')} :: ${l}`);
      }
      for (const s of p.stops) { const r = checkpointTransfer(s.closing.en, pr); if (r.how === 'unknown') unknown.push(`${r.unknown.join(',')} :: ${s.closing.en}`); }
      const gap = unknown.filter((u) => !u.endsWith(` :: ${DESSERT[lang]}`));
      expect(gap.every((u) => u.startsWith(`${SHOULD[lang]} :: `)), `${lang}: ${gap.join(' | ')}`).toBe(true);
      expect(gap, lang).toHaveLength(2); // the boat tour and the old town lines, each once — in the run only, never in the scan
      expect(unknown.some((u) => u.endsWith(DESSERT[lang])), lang).toBe(true);
    }
  });
  it('the reported gap: "should" only in the local’s two locked lines — never in the scan, a learner line, the mix, a fix check or a repair', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const has = (t: string): boolean => new RegExp(`(^|[^\\p{L}])${SHOULD[lang]}([^\\p{L}]|$)`, 'iu').test(t);
      const where = allTasks(p).flatMap((t) => [...(has(t.cue.en) ? [`${t.id} cue`] : []), ...(t.kind === 'say' ? t.options.filter((o) => has(o.text)).map((o) => `${t.id} ${o.id}`) : [])]);
      expect(where, lang).toEqual(['r.boat cue', 'r.old-town cue']);
      // Nothing explains the word: no card, no meaning, no reminder carries "should" or its Hebrew gloss.
      const copy = JSON.stringify([p.fix.map((f) => f.meaning), p.repair.map((r) => r.reminder), allTasks(p).map((t) => t.kind === 'say' ? [t.hint, t.gloss] : t.options.map((o) => o.label))]);
      expect(copy, lang).not.toMatch(/\bshould\b|כדאי/);
    }
  });
  it('34. "free" is NO COST here — the M23 sense — and the scan’s trap is the other sense (available)', () => {
    const p = planOf('en');
    const frees = allTasks(p).flatMap((t) => [t.cue.en, ...(t.kind === 'say' ? t.options.map((o) => o.text) : [])]).filter((l) => /\bfree\b/i.test(l));
    expect(frees.length).toBeGreaterThanOrEqual(3);
    for (const l of frees) expect(senseOf(l, 'free', 'en'), l).toBe('no-cost');
    expect(prior('en').words.has('free#no-cost')).toBe(true);
    for (const lang of LANGS) {
      const scan = planOf(lang).scan.find((t) => t.capability === 'recommendation')!;
      expect(scan.correct).toBe('no-cost');
      expect(scan.options.find((o) => o.id === 'no-cost')!.label.en).toBe('It costs nothing');
      expect(scan.options.find((o) => o.id === 'available')!.label.en).toBe('The person is available');
    }
  });
  it('35. wrong options are teach-before-test clean: every one a taught line, or a taught line with a verified changed detail', () => {
    for (const lang of LANGS) {
      const pr = prior(lang);
      for (const t of [...planOf(lang).run, ...planOf(lang).mix, ...planOf(lang).repair.map((r) => r.check)]) for (const o of t.options) {
        // A learner line is a taught chunk, or taught chunks said one after the other (`checkpointAudit.ts`) — never a recombination.
        const frame = o.swap ? day(lang).items.find((i) => i.id === o.swap!.frameItemId)!.text : o.text;
        expect(['taught', 'chunks'], `${lang} ${t.id} “${frame}”`).toContain(checkpointTransfer(frame, pr).how);
      }
    }
  });
  it('36. wrong options are fair: distinct, never an answer the same moment accepts, never a natural reply declared wrong', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const tasks = [...p.run, ...p.mix, ...p.repair.map((r) => r.check)];
      for (const t of tasks) {
        expect(new Set(t.options.map((o) => o.text)).size, `${lang} ${t.id}`).toBe(t.options.length);
        expect(t.options, `${lang} ${t.id}`).toHaveLength(3);
      }
      for (const t of [...p.scan, ...p.fix.map((f) => f.check)]) expect(new Set(t.options.map((o) => o.label.en)).size, lang).toBe(3);
    }
    // Natural replies that would ALSO fit are never offered as wrong:
    const en = planOf('en');
    const wrongAt = (id: string): string[] => { const t = [...en.run, ...en.mix, ...en.repair.map((r) => r.check)].find((x) => x.id === id)!; return t.options.filter((o) => o.id !== t.correct).map((o) => o.text); };
    for (const id of ['r.boat', 'r.old-town', 'x.recommend']) expect(wrongAt(id), id).not.toContain("I don't think so."); // disagreeing with a suggestion is natural
    for (const id of ['r.coming', 'x.unsure', 'f.unsure']) expect(wrongAt(id), id).not.toContain("Okay, let's do it."); // accepting an invitation is natural
    for (const id of ['r.steak']) expect(wrongAt(id), id).not.toContain('I ordered the pasta.'); // "I ordered the pasta" also says it is wrong
    for (const id of ['r.old-town', 'r.yesterday']) expect(wrongAt(id), id).not.toContain('I went to the old town.');
    // The free contradiction is the point: "too expensive" is wrong because it costs nothing.
    expect(wrongAt('r.old-town')).toContain("I think it's too expensive.");
    expect(wrongAt('x.recommend')).toContain("I think it's too expensive.");
  });
});

/* ── legacy ─────────────────────────────────────────────────────────────────────────────────── */

describe('legacy Mission 24 content', () => {
  it('37. "You’re going the wrong way." is not cold-tested — it is gone from Mission 24 entirely (no ambush, no item, no line)', () => {
    for (const lang of LANGS) {
      const all = JSON.stringify(day(lang));
      expect(all, lang).not.toMatch(/wrong way|mauvais sens|dirección contraria|reply\.trans\.wrong-way/);
      expect(day(lang).steps.some((s) => s.kind === 'ambush' || s.kind === 'prime'), lang).toBe(false);
    }
    // (Mission 19 keeps it as an untaught sentence of its own — mission19.test.ts.)
    expect(day('en', 19).items.some((i) => strip(i.id) === 'reply.trans.wrong-way')).toBe(true);
  });
});

/* ── 🔧 FINAL FIX ────────────────────────────────────────────────────────────────────────────── */

describe('🔧 FINAL FIX — only what is still unresolved, a reminder and one fresh check', () => {
  it('38. it holds only the unresolved capability', () => {
    const p = planOf('en');
    const { trail, screens } = drive(p, { 'x.problem': 1 });
    expect(trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['problem']);
    expect(screens.filter((x) => 'phase' in x && x.phase === 'repair').map((x) => x.kind)).toEqual(['card', 'say']);
  });
  it('39. a capability resolved on the way is not repeated: a scan miss fixed by the quick fix, then clean in the run and the mix → no final fix', () => {
    const p = planOf('en');
    const r = drive(p, { 's.past-location': 1 });
    expect(r.screens.some((x) => 'phase' in x && x.phase === 'repair')).toBe(false);
    expect(repairAgenda(p, r.trail.find((s) => s.phase === 'mix')!)).toEqual([]);
    // …and a run miss that the mix then answers right is resolved too.
    expect(drive(p, { 'r.what': 1 }).screens.some((x) => 'phase' in x && x.phase === 'repair')).toBe(false);
    // …but a later miss outweighs an earlier success.
    expect(drive(p, { 'x.ticket': 1 }).trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['ticket']);
  });
  it('40. the repair uses a new variation — no line, cue or answer the learner already met in the checkpoint', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const seen = new Set([...p.scan, ...p.fix.map((f) => f.check), ...p.run, ...p.mix].flatMap((t) => [t.cue.en, ...(t.kind === 'say' ? [answerOf(t).text] : [])]));
      for (const r of p.repair) {
        expect(seen.has(answerOf(r.check).text), `${lang} ${r.skill} answer`).toBe(r.skill === 'route' || r.skill === 'recommendation' || r.skill === 'problem' || r.skill === 'ask-back' || r.skill === 'uncertainty');
        if (r.check.cue.en !== planOf(lang).run.find((t) => t.id === 'r.next')!.cue.en) expect(seen.has(r.check.cue.en), `${lang} ${r.skill} cue`).toBe(false);
      }
    }
    // Where the line itself is fixed (Which platform? · Can you recommend a place? · This isn't what I ordered. · the ask-back ·
    // Maybe, I'm not sure), the MOMENT is new — a new cue and a new detail; elsewhere the answer carries a new detail.
    const en = planOf('en').repair;
    expect(en.map((r) => r.check.cue.en)).toEqual(['Hi! Where are you headed?', 'Here you go. It leaves every twenty minutes.', 'Hi! Can I help you?', "Here's your meal — the chicken!", 'And yesterday? Where were you?', 'So, where are you going next?', 'Wow! Great!', "I'm going to the beach tonight. Are you coming?"]);
  });
  it('a final check answered right marks the capability ready (fixed); missed, it shows the line that fits — once, never a loop', () => {
    const p = planOf('en');
    expect(cityReport(drive(p, { 'x.problem': 1 }).state).capabilities.find((c) => c.id === 'problem')!.outcome).toBe('fixed');
    const bad = drive(p, { 'x.problem': 1, 'f.problem': 1 });
    expect(bad.screens.filter((x) => 'phase' in x && x.phase === 'repair').map((x) => x.kind)).toEqual(['card', 'say', 'reveal']);
    expect(cityReport(bad.state).capabilities.find((c) => c.id === 'problem')!.outcome).toBe('practice');
    expect(bad.state.phase).toBe('ready');
  });
  it('the repair cannot explode: one unit per capability at most (six), grouped by capability — a weak run stays short', () => {
    const p = planOf('en');
    const worst = drive(p, Object.fromEntries([...p.scan, ...p.fix.map((f) => f.check), ...p.run, ...p.mix].map((t) => [t.id, 1])));
    expect(worst.trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['ticket', 'recommendation', 'problem', 'past', 'future', 'ask-back']);
    expect(cityInteractions(worst.state).repair).toBeLessThanOrEqual(6);
    // A typical weak run: two gaps → two small units.
    const typical = drive(p, { 's.schedule': 1, 'r.how-long': 2, 'x.future': 1, 'x.problem': 1 });
    expect(typical.trail.find((s) => s.phase === 'repair')!.agenda).toEqual(['problem', 'future']);
  });
});

/* ── ✅ CITY READY ───────────────────────────────────────────────────────────────────────────── */

describe('✅ CITY READY — capability, not a grade', () => {
  it('41. a perfect run has zero repair screens: scan → run → mix → ready, nothing else', () => {
    for (const lang of LANGS) {
      const { screens, state } = drive(planOf(lang));
      expect(screens.filter((x) => x.kind === 'card' || x.kind === 'reveal'), lang).toHaveLength(0);
      expect(phasesSeen(screens), lang).toEqual(['scan', 'run', 'mix', 'ready']);
      expect(cityInteractions(state), lang).toEqual({ scan: 6, fix: 0, run: 16, mix: 6, repair: 0 });
    }
  });
  it('42. the result shows the six capabilities — each ✓; a repaired one "Fixed during the run", never red', () => {
    const p = planOf('en');
    expect(p.capabilities.map((c) => `${c.icon} ${c.label.en}`)).toEqual(['🚉 Get around', '🧭 Talk & get recommendations', '🍝 Fix a problem', '🕘 Talk about what happened', '✈️ Talk about what’s next', '💬 Keep the conversation going']);
    expect(CAPABILITIES).toEqual(p.capabilities.map((c) => c.id));
    expect(cityReport(drive(p).state).capabilities.map((c) => c.outcome)).toEqual(['ready', 'ready', 'ready', 'ready', 'ready', 'ready']);
    expect(p.copy.fixed.en).toBe('Fixed during the run');
    expect(p.copy.readyTitle.en).toBe('🗺️ CITY READY');
  });
  const copy = (lang: Lang): string => JSON.stringify([day(lang).steps[0], planOf(lang).copy, planOf(lang).capabilities, planOf(lang).stops.map((s) => s.label)]);
  it('43. no numeric score: the report holds outcomes only — no number anywhere in it, nothing counted on screen', () => {
    for (const lang of LANGS) {
      const r = cityReport(drive(planOf(lang), { 'x.past': 1 }).state);
      expect(JSON.stringify(r), lang).not.toMatch(/\d/);
      expect(copy(lang), lang).not.toMatch(/\bscore\b|ציון|\d+\s*\/\s*\d+/i);
    }
  });
  it('44. no percentage', () => { for (const lang of LANGS) expect(copy(lang), lang).not.toMatch(/%|percent|אחוז/i); });
  it('45. no XP', () => { for (const lang of LANGS) expect(copy(lang), lang).not.toMatch(/\bxp\b|points|נקודות/i); });
  it('46. no streak', () => { for (const lang of LANGS) expect(copy(lang), lang).not.toMatch(/streak|רצף/i); });
  it('47. no timer: no beat waits on time, nothing counts down', () => {
    for (const lang of LANGS) expect(copy(lang), lang).not.toMatch(/timer|seconds|שניות|countdown/i);
    expect(Object.keys(startCity(planOf('en')))).not.toContain('deadline');
  });
});

/* ── what it is NOT ─────────────────────────────────────────────────────────────────────────── */

describe('a checkpoint, not a lesson', () => {
  it('48. no grammar: nothing names a tense, a verb or a part of speech', () => {
    for (const lang of LANGS) expect(JSON.stringify(planOf(lang)), lang).not.toMatch(/\b(verb|noun|tense|past simple|future tense|conjugat|adjective|adverb|grammar|modal|comparative)\b|פועל|דקדוק|זמן עבר|זמן עתיד|שם תואר/i);
  });
  it('49. no sentence builder: whole lines only', () => {
    for (const lang of LANGS) {
      expect(day(lang).steps.some((s) => s.kind === 'sentenceBuilder'), lang).toBe(false);
      for (const t of allTasks(planOf(lang))) if (t.kind === 'say') for (const o of t.options) expect(o.text.split(' ').length, `${lang} ${t.id}`).toBeGreaterThanOrEqual(2);
    }
  });
  it('50. no vocabulary deck: no word card, no review deck, no key-sentence step — every choice is a line or a meaning', () => {
    for (const lang of LANGS) {
      expect(day(lang).steps.some((s) => ['prime', 'swipe', 'tool', 'replies', 'quiz', 'matchPairs', 'visualMatch'].includes(s.kind)), lang).toBe(false);
      for (const t of allTasks(planOf(lang))) if (t.kind === 'meaning') for (const o of t.options) expect((o.label.en ?? '').split(' ').length, lang).toBeGreaterThanOrEqual(3);
    }
  });
  it('60. no dialogue line is taught as new curriculum on the clean path: Mission 24 adds nothing to what later missions may assume', () => {
    for (const lang of LANGS) {
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
      expect([...learnedBefore(lang, 25).words].sort(), lang).toEqual([...prior(lang).words].sort());
      expect(learnedBefore(lang, 25).words.has(SHOULD[lang]), lang).toBe(false);
    }
  });
});

/* ── audio ───────────────────────────────────────────────────────────────────────────────────── */

describe('audio never blocks', () => {
  afterEach(() => { delete (globalThis as { speechSynthesis?: unknown }).speechSynthesis; delete (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance; });
  it('51. the choices are on screen the moment a line is spoken — every answer screen has its options AND its speech at once', () => {
    for (const lang of LANGS) for (const sc of drive(planOf(lang), { 'r.what': 2, 's.schedule': 1, 'x.past': 1 }).screens) {
      if (sc.kind !== 'meaning' && sc.kind !== 'say') continue;
      expect(sc.options.length, lang).toBeGreaterThanOrEqual(1);
      expect(screenSpeech(sc), lang).not.toBeNull();
    }
    // The state machine has no "listening" beat: an answer is taken on arrival.
    const p = planOf('en');
    expect(respond(p, startCity(p), p.scan[0]!.correct).cursor).toBe(1);
  });
  it('52. answering mid-audio interrupts the speech: a new line supersedes the one still playing', async () => {
    class Utterance { text: string; lang = ''; rate = 1; voice: unknown = null; onend: (() => void) | null = null; onerror: ((e: { error: string }) => void) | null = null; constructor(t: string) { this.text = t; } }
    const synth = {
      speaking: false, pending: false, current: null as Utterance | null,
      getVoices: () => [], addEventListener: () => {}, removeEventListener: () => {},
      speak(u: Utterance) { this.current = u; this.speaking = true; },
      cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); },
      resume() {}, pause() {},
    };
    Object.assign(globalThis, { speechSynthesis: synth, SpeechSynthesisUtterance: Utterance });
    const { speak } = await import('../../shared/audio/tts.js');
    const npc = speak('Single or return?', 'en', 1);
    await new Promise((r) => setTimeout(r, 20));
    void speak('Single, please.', 'en', 0.95);
    await expect(npc).resolves.toBe('interrupted');
  });
});

/* ── state, parity, scope ─────────────────────────────────────────────────────────────────────── */

describe('state, parity, scope', () => {
  it('53. the state is plain, serializable JSON — saved at any moment, restored, and the run goes on identically', () => {
    const p = planOf('fr');
    const miss = { 's.ordered-item': 1, 'r.like': 2, 'x.future': 1 };
    const { trail, state } = drive(p, miss);
    for (const s of trail) {
      const round = JSON.parse(JSON.stringify(s)) as CityState;
      expect(round).toEqual(s);
      expect(isCityRestorable(p, round)).toBe(true);
    }
    const mid = trail[Math.floor(trail.length / 2)]!;
    expect(cityReport(drive(p, {}, JSON.parse(JSON.stringify(mid)) as CityState).state)).toBeDefined();
    expect(isCityRestorable(p, { ...state, plan: 'other' })).toBe(false);
    expect(isCityRestorable(p, { ...state, agenda: ['nope'] })).toBe(false);
    expect(isCityRestorable(p, null)).toBe(false);
  });
  it('54. EN / ES / FR parity: the same checkpoint, step for step — same tasks, skills, answers, options and copy', () => {
    const shape = (p: CityPlan): unknown => ({
      scan: p.scan.map((t) => [t.id, t.capability, t.skill, t.correct, t.options.map((o) => [o.id, o.label])]),
      fix: p.fix.map((f) => [f.capability, f.meaning, f.check.id, f.check.correct, f.check.options.map((o) => o.id)]),
      run: p.run.map((t) => [t.id, t.stop, t.skill, t.correct, t.options.map((o) => o.id), t.hint]),
      mix: p.mix.map((t) => [t.id, t.skill, t.correct, t.options.map((o) => o.id), t.fact, Boolean(t.before)]),
      repair: p.repair.map((r) => [r.skill, r.reminder, r.check.correct, r.check.options.map((o) => o.id), r.check.fact]),
      stops: p.stops.map((s) => [s.id, s.icon, s.label, s.facts]), capabilities: p.capabilities, copy: p.copy,
    });
    for (const lang of ['es', 'fr'] as const) expect(shape(planOf(lang)), lang).toEqual(shape(planOf('en')));
    for (const lang of ['es', 'fr'] as const) for (const t of allTasks(planOf(lang))) expect(t.cue.en, `${lang} ${t.id}`).not.toBe(allTasks(planOf('en')).find((x) => x.id === t.id)!.cue.en);
  });
  it('55. Missions 01–23 are byte-for-byte unchanged (the same value computed on the pre-pass tree)', () => {
    expect(raw(0, 23)).toEqual({ en: 'c29c5880', es: '783d282c', fr: 'a948fb97' });
  });
  it('56. Mission 30 (Missions 26–29 have their own passes since: mission26.test.ts … mission29.test.ts) are byte-for-byte unchanged (the same value computed on the pre-pass tree; Mission 25 has its own pass since: mission25.test.ts)', () => {
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 29 left out: its own pass since (mission29.test.ts). // Mission 28 left out: its own pass since (mission28.test.ts). // Mission 27 left out: its own pass since (mission27.test.ts). // Mission 26 left out: its own pass since (mission26.test.ts). // Mission 30 re-pinned after its own pass (mission30.test.ts).
  });
  it('57. checkpointTransfer stays sense-aware: "It’s free." is not prepared by "free" (available)', () => {
    const base = prior('en');
    const availableOnly: PriorLearning = { ...base, words: new Set([...base.words].filter((w) => w !== 'free#no-cost').concat('free#available')), knowsChunk: () => false };
    expect(checkpointTransfer("Then try the old town. It's free.", availableOnly)).toMatchObject({ how: 'unknown', unknown: ['free#no-cost'] });
    expect(checkpointTransfer("Then try the old town. It's free.", { ...base, knowsChunk: () => false }).how).toBe('recombined');
  });
  it('58. coverage complete: every line of the four scenes is accounted for — a taught learner line, a retrievable line of the other person, or named (the gap, the dessert)', () => {
    for (const lang of LANGS) {
      const pr = prior(lang);
      for (const [who, t] of transcript(lang).flat()) {
        if (who === 'you') { expect(['taught', 'chunks'], `${lang} you “${t}”`).toContain(checkpointTransfer(t, pr).how); continue; }
        const r = checkpointTransfer(t, pr);
        const named = t === DESSERT[lang] || (r.how === 'unknown' && r.unknown.join() === SHOULD[lang]);
        expect(r.how !== 'unknown' || named, `${lang} npc “${t}”`).toBe(true);
      }
      // Every learner sentence is an earlier mission's — same id, same wording.
      const before = new Map(BOOTCAMP_PLAN.slice(0, 23).flatMap((m) => MISSIONS_BY_LANG[lang]![m.day]!.items).map((i) => [i.id, i.text]));
      for (const i of day(lang).items) expect(before.get(i.id), `${lang} ${i.id}`).toBe(i.text);
    }
  });
  it('59. content validation passes — the mission, and the plan itself (every answer offered, every unit present)', () => {
    for (const lang of LANGS) {
      const d = day(lang);
      const ids = new Set(d.items.map((i) => i.id));
      for (const s of d.steps) expect(validatePracticeStep(s, ids, (id) => d.items.find((i) => i.id === id)?.text), `${lang} ${s.kind}`).toEqual([]);
      const p = planOf(lang);
      for (const t of allTasks(p)) if (t.kind === 'say') for (const o of t.options) expect(ids.has(o.itemId), `${lang} ${t.id} ${o.itemId}`).toBe(true);
      for (const t of allTasks(p)) {
        expect(t.options.some((o) => o.id === t.correct), `${lang} ${t.id}`).toBe(true);
        expect(new Set(t.options.map((o) => o.id)).size, `${lang} ${t.id}`).toBe(t.options.length);
      }
      expect(p.fix.map((f) => f.capability), lang).toEqual([...SCAN_CAPABILITIES]);
      expect(p.repair.map((r) => r.skill), lang).toEqual([...SKILLS]);
      expect(new Set(allTasks(p).map((t) => t.id)).size, lang).toBe(allTasks(p).length);
    }
  });
});

/* ── the "should" patch: no cold test, one contextual chip ────────────────────────────────────── */

describe('the "should" patch — the scan tests FREE = NO COST; Scene 2 carries one 💡 Recommendation chip', () => {
  const SAYS_SHOULD = (lang: Lang, t: string): boolean => new RegExp(`(^|[^\\p{L}])${SHOULD[lang]}([^\\p{L}]|$)`, 'iu').test(t);
  const FREE: Record<Lang, string> = { en: "It's free.", es: 'Es gratis.', fr: 'C’est gratuit.' };
  const OLD_TOWN_LINE: Record<Lang, string> = { en: "Really? Then you should try the old town. It's free.", es: '¿De verdad? Entonces debería visitar el casco antiguo. Es gratis.', fr: 'Vraiment ? Alors vous devriez essayer la vieille ville. C’est gratuit.' };
  const glossed = (p: CityPlan) => allTasks(p).filter((t) => t.kind === 'say' && t.gloss);

  it('P1. the scan still has exactly six checks, one per scan capability', () => {
    for (const lang of LANGS) {
      expect(planOf(lang).scan, lang).toHaveLength(6);
      expect(planOf(lang).scan.map((t) => t.capability), lang).toEqual([...SCAN_CAPABILITIES]);
    }
  });
  it('P2. no scan line — cue or option — requires should / debería / devriez', () => {
    for (const lang of LANGS) for (const t of planOf(lang).scan) {
      expect(SAYS_SHOULD(lang, t.cue.en), `${lang} ${t.id}`).toBe(false);
      for (const o of t.options) expect(o.label.en ?? '', `${lang} ${t.id}`).not.toMatch(/\bshould\b/i);
    }
  });
  it('P3. Scan 3 is "It’s free." — the locked old-town line’s own last sentence — and asks what it means', () => {
    for (const lang of LANGS) {
      const s = planOf(lang).scan[2]!;
      expect(s.capability, lang).toBe('recommendation');
      expect(s.cue.en, lang).toBe(FREE[lang]);
      expect(s.cue.he, lang).toBe('זה בחינם.');
      expect(OLD_TOWN_LINE[lang].endsWith(` ${FREE[lang]}`), lang).toBe(true);
      expect(s.options.map((o) => `${o.emoji} ${o.label.en}`), lang).toEqual(['💰 It costs nothing', '🕒 The person is available', '💶 It costs a lot']);
      expect(s.correct, lang).toBe('no-cost');
      // Every word of it is prior (Missions 01–23), in its own sense.
      expect(knownLine(s.cue.en, prior(lang)), lang).toBe(true);
    }
  });
  it('P4. in English free#available does NOT satisfy the scan line; free#no-cost does', () => {
    const base = prior('en');
    expect(senseOf("It's free.", 'free', 'en')).toBe('no-cost');
    const availableOnly: PriorLearning = { ...base, words: new Set([...base.words].filter((w) => w !== 'free#no-cost').concat('free#available')), knowsChunk: () => false };
    expect(checkpointTransfer("It's free.", availableOnly)).toMatchObject({ how: 'unknown', unknown: ['free#no-cost'] });
    expect(checkpointTransfer("It's free.", base).how).not.toBe('unknown');
    expect(base.words.has('free#no-cost')).toBe(true);
    // ES / FR: gratis / gratuit — the no-cost word itself, prior.
    expect(knownLine('Es gratis.', prior('es'))).toBe(true);
    expect(knownLine('C’est gratuit.', prior('fr'))).toBe(true);
  });
  it('P5. Scene 2 is byte-for-byte the canonical one (and the whole transcript keeps its fingerprint)', () => {
    for (const lang of LANGS) {
      const brief = BRIEF[lang][1]!.map((l) => (lang === 'en' ? l.replace(/[’‘]/g, "'") : l));
      expect(transcript(lang)[1]!.map(([, t]) => t), lang).toEqual(brief);
    }
    expect(Object.fromEntries(LANGS.map((l) => [l, fnv(JSON.stringify(Object.values(day(l).dialogues).map((d) => cinematicTranscript(d).map((x) => [x.who, x.en, x.he]))))]))).toEqual(TRANSCRIPT_PRINT);
  });
  it('P6. exactly one cue in the whole checkpoint — on the FIRST recommendation line (the boat tour), not the old town', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect(glossed(p).map((t) => t.id), lang).toEqual(['r.boat']);
      const firstShould = p.run.find((t) => SAYS_SHOULD(lang, t.cue.en))!;
      expect(firstShould.id, lang).toBe('r.boat');
      expect(p.run.find((t) => t.id === 'r.old-town')!.gloss, lang).toBeUndefined();
    }
  });
  it('P7. the cue says the function: 💡 Recommendation / 💡 המלצה', () => {
    for (const lang of LANGS) expect(planOf(lang).run.find((t) => t.id === 'r.boat')!.gloss, lang).toEqual({ he: '💡 המלצה', en: '💡 Recommendation' });
  });
  it('P8–P9. the cue adds no interaction and no tap: the boat turn is the same single answer, and a clean drive has the same screens', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const { screens, state } = drive(p);
      expect(Object.values(cityInteractions(state)).reduce((a, b) => a + b, 0), lang).toBe(28);
      const boat = screens.filter((x) => x.kind === 'say' && x.task.id === 'r.boat');
      expect(boat, lang).toHaveLength(1); // the chip rides on the answer screen — no screen of its own, no Continue
      expect(boat[0]!.kind === 'say' && boat[0]!.task.gloss?.en, lang).toBe('💡 Recommendation');
      // Every screen that needs a Continue tap is the same as without the chip: 4 stop endings + the result.
      expect(screens.filter((x) => x.kind === 'card' || x.kind === 'reveal'), lang).toHaveLength(0);
      expect(screens.filter((x) => x.kind === 'stop-end'), lang).toHaveLength(4);
      // The audio is the line itself — the chip is never spoken, never waited for.
      expect(screenSpeech(boat[0]!), lang).toEqual({ text: p.run.find((t) => t.id === 'r.boat')!.cue.en, rate: 0.95 });
    }
  });
  it('P10–P12. the cue is not a grammar lesson: no word, no modal terminology, no "should" production target', () => {
    const gloss = planOf('en').run.find((t) => t.id === 'r.boat')!.gloss!;
    for (const c of [gloss.he ?? '', gloss.en ?? '']) {
      expect(c.length, c).toBeLessThan(20);
      expect(c, c).not.toMatch(/should|debería|devriez|כדאי|=|modal|verb|conditional|conjug|grammar|פועל|דקדוק|מודאלי|תנאי/i);
    }
    for (const lang of LANGS) {
      const p = planOf(lang);
      // No learner line (run, mix, fix, repair) says it; no item of the mission carries it.
      for (const t of allTasks(p)) if (t.kind === 'say') for (const o of t.options) expect(SAYS_SHOULD(lang, o.text), `${lang} ${t.id} ${o.text}`).toBe(false);
      for (const i of day(lang).items) expect(SAYS_SHOULD(lang, i.text), `${lang} ${i.id}`).toBe(false);
    }
  });
  it('P13. the structure is frozen: scan 6 · quick fix 6 units · run 16 turns · mix 6 rounds · final fix 8 units · six capabilities', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      expect([p.scan.length, p.fix.length, p.run.length, p.mix.length, p.repair.length, p.capabilities.length], lang).toEqual([6, 6, 16, 6, 8, 6]);
      expect(p.mix.map((m) => m.id), lang).toEqual(['x.ticket', 'x.recommend', 'x.problem', 'x.past', 'x.future', 'x.unsure']);
      expect(p.mix[1]!.cue.en, lang).not.toMatch(/should|debería|devriez/);
    }
    expect(planOf('en').mix[1]!.cue.en).toBe("Look — the market. It's very good, and it's free. What do you think?");
    expect(answerOf(planOf('en').mix[1]!).text).toBe("Okay, let's do it.");
  });
  it('P14. a clean run is still 28 interactions, and P16. a perfect scan still skips the quick fix completely', () => {
    for (const lang of LANGS) {
      const { screens, state } = drive(planOf(lang));
      expect(Object.values(cityInteractions(state)).reduce((a, b) => a + b, 0), lang).toBe(28);
      expect(phasesSeen(screens), lang).toEqual(['scan', 'run', 'mix', 'ready']);
    }
  });
  it('P15. a clean run is still 35 measured taps: hub start + opening card + 28 answers + 4 stop endings + the result (the chip is not a button)', () => {
    const { screens } = drive(planOf('en'));
    const answers = screens.filter((x) => x.kind === 'meaning' || x.kind === 'say').length;
    const continues = screens.filter((x) => x.kind === 'stop-end' || x.kind === 'card' || x.kind === 'reveal' || x.kind === 'ready').length;
    expect(1 + answers + continues + 1).toBe(35);
  });
  it('P17. a miss on FREE repairs only the no-cost meaning — one card on "It’s free.", one fresh no-cost check; nothing about "should"', () => {
    for (const lang of LANGS) {
      const p = planOf(lang);
      const { screens, trail } = drive(p, { 's.recommendation': 1 });
      expect(trail.find((s) => s.phase === 'fix')!.agenda, lang).toEqual(['recommendation']);
      const fix = screens.filter((x) => 'phase' in x && x.phase === 'fix');
      expect(fix.map((x) => x.kind), lang).toEqual(['card', 'meaning']);
      const card = fix[0]!;
      expect(card.kind === 'card' && card.line?.en, lang).toBe(FREE[lang]);
      expect(card.kind === 'card' && card.meaning, lang).toEqual({ he: '💰 זה בחינם: זה לא עולה כסף — לא משלמים.', en: '💰 It’s free: it costs nothing — you don’t pay.' });
      const check = fix[1]!;
      expect(check.kind === 'meaning' && check.task.correct, lang).toBe('no-cost');
      if (lang === 'en') expect(check.kind === 'meaning' && senseOf(check.task.cue.en, 'free', 'en')).toBe('no-cost');
      expect(check.kind === 'meaning' && SAYS_SHOULD(lang, check.task.cue.en), lang).toBe(false);
      // What the learner sees in the fix — the card, the line, the meanings — says nothing about "should" or recommending.
      const seen = JSON.stringify(check.kind === 'meaning' && card.kind === 'card' ? [card.line, card.meaning, check.task.cue, check.task.question, check.options.map((o) => o.label)] : null);
      expect(seen, lang).not.toMatch(/should|debería|devriez|כדאי|המלצה|recommend|recomend/i);
      // …and the rest of the run is unchanged: no final fix, the result shows it fixed.
      expect(phasesSeen(screens), lang).toEqual(['scan', 'fix', 'run', 'mix', 'ready']);
    }
  });
  it('P18. learnedBefore(lang, 25) is not expanded by the chip: same words as before Mission 24, still no "should"', () => {
    for (const lang of LANGS) {
      expect([...learnedBefore(lang, 25).words].sort(), lang).toEqual([...prior(lang).words].sort());
      expect(learnedBefore(lang, 25).words.has(SHOULD[lang]), lang).toBe(false);
      expect(teachingEncounters(day(lang)), lang).toEqual([]);
    }
  });
  it('P19. checkpointTransfer stays sense-aware: the market line too needs free#no-cost, free#available does not do', () => {
    const base = prior('en');
    const availableOnly: PriorLearning = { ...base, words: new Set([...base.words].filter((w) => w !== 'free#no-cost').concat('free#available')), knowsChunk: () => false };
    const market = planOf('en').fix.find((f) => f.capability === 'recommendation')!.check.cue.en;
    expect(checkpointTransfer(market, availableOnly).unknown).toContain('free#no-cost');
    expect(checkpointTransfer(market, base).how).not.toBe('unknown');
  });
  it('P20–P21. Missions 01–23 and 30 (Missions 26–29 have their own passes since: mission26.test.ts … mission29.test.ts) are unchanged by the patch (Mission 25 has its own pass since: mission25.test.ts)', () => {
    expect(raw(0, 23)).toEqual({ en: 'c29c5880', es: '783d282c', fr: 'a948fb97' });
    expect(raw(29)).toEqual({ en: 'dd8ed81f', es: 'adb168be', fr: 'df8fe67c' }); // Mission 29 left out: its own pass since (mission29.test.ts). // Mission 28 left out: its own pass since (mission28.test.ts). // Mission 27 left out: its own pass since (mission27.test.ts). // Mission 26 left out: its own pass since (mission26.test.ts). // Mission 30 re-pinned after its own pass (mission30.test.ts).
  });
});

describe('the clean run, measured in the model', () => {
  it('28 interactions on a clean run: 6 scan · 16 conversation turns · 6 mix — plus 4 stop endings and the result', () => {
    const { screens, state } = drive(planOf('en'));
    const answered = Object.values(cityInteractions(state)).reduce((a, b) => a + b, 0);
    expect(answered).toBe(28);
    expect(screens.filter((x) => x.kind === 'stop-end')).toHaveLength(4);
    expect(screens.at(-1)!.kind).toBe('ready');
  });
});


describe('M24 visual assets', () => {
  it('resolves all four slots using three existing neutral assets', () => {
    expect(Object.keys(CITY_STOP_IMAGES)).toEqual(['transport', 'locals', 'problem', 'catch-up']);
    expect(new Set(Object.values(CITY_STOP_IMAGES)).size).toBe(3);
    for (const path of Object.values(CITY_STOP_IMAGES)) {
      expect(existsSync(fileURLToPath(new URL(`../../../public/${path}`, import.meta.url)))).toBe(true);
    }
  });

  it('has identical EN/ES/FR mapping, only on stop openings and closings', () => {
    const mappings = LANGS.map((lang) => {
      const plan = planOf(lang);
      const { screens } = drive(plan);
      const visible = screens.flatMap((screen) => {
        const image = citySceneImage(plan, screen);
        return image ? [image] : [];
      });
      expect(visible).toHaveLength(8);
      expect(visible).toEqual(plan.stops.flatMap((stop) => [CITY_STOP_IMAGES[stop.id], CITY_STOP_IMAGES[stop.id]]));
      return visible;
    });
    expect(mappings[1]).toEqual(mappings[0]);
    expect(mappings[2]).toEqual(mappings[0]);
  });

  it('never adds artwork to scan, quick fix, mix, reveal, final repair or ready', () => {
    for (const lang of LANGS) {
      const plan = planOf(lang);
      const misses = Object.fromEntries(allTasks(plan).map((task) => [task.id, 3]));
      const { screens } = drive(plan, misses);
      for (const screen of screens) {
        if (screen.kind !== 'stop-end' && !(screen.kind === 'say' && screen.phase === 'run')) {
          expect(citySceneImage(plan, screen)).toBeUndefined();
        }
      }
    }
  });
});
