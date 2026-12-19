import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBeginnerVideoManifest, readVideoManifest, scanBeginnerVideos, scanMissionVideos } from '../../../videoManifest.js';
import { EMPTY_BEGINNER_VIDEO_MANIFEST, beginnerVideoPublicPath, resolveBeginnerVideoUrl, type BeginnerVideoManifest } from '../videos/videoConvention.js';
import { BEGINNER_PLAYLISTS, BEGINNER_VIDEO_FILES } from './beginnerPlaylists.js';
import type * as SourcesModule from './beginnerVideoSources.js';
import type * as ScreenModule from './BeginnerVideos.js';
import type * as StoreModule from './watchedStore.js';
import type * as AppModule from '../../shared/stores/appStore.js';
import type * as StringsModule from '../../shared/i18n/strings.js';
import type * as PriorModule from '../bootcamp/priorLearning.js';

/**
 * 🎬 Beginner Videos — infrastructure only, no video files yet:
 *
 *   public/videos/beginner/{en|es|fr}/{animals|colors|pronouns|positions|fruit-vegetables|home-kitchen}.mp4
 *
 * A file that exists at build time is playable; one that does not is "coming soon" and never mounts a
 * player. Watching is exposure only — it never changes learned / prior / review state.
 */
const PUBLIC = fileURLToPath(new URL('../../../public', import.meta.url));
const SRC = fileURLToPath(new URL('../..', import.meta.url));
const BASE = '/pareto_language/';

/** The manifest the SCREEN reads, switchable per test (the real one is the scan of public/). */
const fake = vi.hoisted(() => ({ manifest: null as null | Record<'en' | 'es' | 'fr', string[]> }));
vi.mock('./beginnerVideoSources.js', async (importOriginal) => {
  const real = await importOriginal<typeof SourcesModule>();
  return { ...real, beginnerVideoItems: (lang: string, from?: BeginnerVideoManifest, base?: string) => real.beginnerVideoItems(lang, from ?? fake.manifest ?? real.BEGINNER_VIDEO_MANIFEST, base ?? BASE) };
});

function folder(tree: Record<string, string[]>, top: string[] = []): string {
  const pub = mkdtempSync(join(tmpdir(), 'ready-beginner-'));
  const root = join(pub, 'videos', 'beginner');
  mkdirSync(root, { recursive: true });
  for (const f of top) writeFileSync(join(root, f), '');
  for (const [lang, files] of Object.entries(tree)) {
    mkdirSync(join(root, lang), { recursive: true });
    for (const f of files) writeFileSync(join(root, lang, f), '');
  }
  return pub;
}

const disk = new Map<string, string>();
let sources: typeof SourcesModule;
let screen: typeof ScreenModule;
let store: typeof StoreModule;
let app: typeof AppModule;
let strings: typeof StringsModule;
let prior: typeof PriorModule;
const render = (): string => renderToStaticMarkup(createElement(screen.BeginnerVideos));
const text = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const cards = (html: string): { id: string; state: string; tag: string }[] =>
  [...html.matchAll(/<(button|div)[^>]*data-playlist="([a-z-]+)" data-state="([a-z]+)"/g)].map((m) => ({ tag: m[1]!, id: m[2]!, state: m[3]! }));
function put<T extends object>(s: { setState: (patch: Partial<T>) => void; getInitialState: () => T }, patch: Partial<T>): void {
  s.setState(patch);
  Object.assign(s.getInitialState(), patch);
}

beforeAll(async () => {
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => disk.get(k) ?? null,
    setItem: (k: string, v: string) => void disk.set(k, v),
    removeItem: (k: string) => void disk.delete(k),
    key: (i: number) => [...disk.keys()][i] ?? null,
    get length() { return disk.size; },
  });
  app = await import('../../shared/stores/appStore.js');
  strings = await import('../../shared/i18n/strings.js');
  sources = await import('./beginnerVideoSources.js');
  store = await import('./watchedStore.js');
  screen = await import('./BeginnerVideos.js');
  prior = await import('../bootcamp/priorLearning.js');
});
beforeEach(() => {
  fake.manifest = null;
  strings.setUiLangDict('he');
  put(app.useAppStore, { learningLang: 'es', uiLang: 'he', view: 'beginnerVideos' });
  put(store.useBeginnerWatchedStore, { byLang: {} });
  disk.delete(store.BEGINNER_WATCHED_KEY);
});

describe('the playlists: one central list, six in order', () => {
  it('the six playlists, their icons and the exact accepted file names', () => {
    expect(BEGINNER_PLAYLISTS.map((p) => `${p.icon} ${p.title.he}`)).toEqual(['🦁 חיות', '🎨 צבעים', '👥 כינויי גוף', '📦 מיקום ויחסים', '🍎 פירות וירקות', '🏠 בית ומטבח']);
    expect(BEGINNER_VIDEO_FILES).toEqual(['animals.mp4', 'colors.mp4', 'pronouns.mp4', 'positions.mp4', 'fruit-vegetables.mp4', 'home-kitchen.mp4']);
    expect(BEGINNER_PLAYLISTS.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(new Set(BEGINNER_PLAYLISTS.map((p) => p.id)).size).toBe(6);
    for (const p of BEGINNER_PLAYLISTS) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('the docs list the same folders and file names', () => {
    const doc = readFileSync(join(SRC, '../../../docs/BEGINNER_VIDEOS.md'), 'utf8');
    for (const lang of ['en', 'es', 'fr']) expect(doc).toContain(`public/videos/beginner/${lang}/`);
    for (const f of BEGINNER_VIDEO_FILES) expect(doc).toContain(f);
    expect(doc).toContain('public/videos/beginner/es/animals.mp4');
  });
});

describe('availability follows the files that actually exist (build-time scan)', () => {
  it('no folder, or empty folders: every playlist is unavailable — not an error', () => {
    expect(readBeginnerVideoManifest(mkdtempSync(join(tmpdir(), 'ready-none-')))).toEqual(EMPTY_BEGINNER_VIDEO_MANIFEST);
    expect(readBeginnerVideoManifest(folder({ en: [], es: [], fr: [] }))).toEqual(EMPTY_BEGINNER_VIDEO_MANIFEST);
  });
  it('dropping es/animals.mp4 in makes Spanish Animals available — and only it', () => {
    const pub = folder({ es: ['animals.mp4', '.DS_Store'], fr: ['home-kitchen.mp4', 'colors.mp4'] });
    expect(readBeginnerVideoManifest(pub)).toEqual({ en: [], es: ['animals'], fr: ['colors', 'home-kitchen'] }); // playlist order
  });
  it('a misnamed file fails the build with the accepted names — a typo never silently hides a video', () => {
    const pub = folder({ es: ['Animals.mp4', 'animals.mov', 'colors.mp4'], de: ['animals.mp4'] }, ['animals.mp4']);
    expect(scanBeginnerVideos(pub).errors).toEqual([
      'videos/beginner/animals.mp4 is not inside a language folder',
      'videos/beginner/de/ is not a language folder',
      `videos/beginner/es/Animals.mp4 is not a valid name (expected one of ${BEGINNER_VIDEO_FILES.join(', ')})`,
      `videos/beginner/es/animals.mov is not a valid name (expected one of ${BEGINNER_VIDEO_FILES.join(', ')})`,
    ]);
    expect(() => readBeginnerVideoManifest(pub)).toThrow(/docs\/BEGINNER_VIDEOS\.md/);
  });
  it('the mission-video scan accepts the beginner folder and never counts its files as missions', () => {
    const pub = folder({ es: ['animals.mp4'] });
    mkdirSync(join(pub, 'videos', 'es'));
    writeFileSync(join(pub, 'videos', 'es', 'es_3.mp4'), '');
    expect(scanMissionVideos(pub).errors).toEqual([]);
    expect(readVideoManifest(pub)).toEqual({ en: [], es: [3], fr: [] });
  });
  it('the app is built with the scan of the real public/videos/beginner/', () => {
    expect(sources.BEGINNER_VIDEO_MANIFEST).toEqual(readBeginnerVideoManifest(PUBLIC));
  });
});

describe('the learning language picks the folder', () => {
  const ALL: BeginnerVideoManifest = { en: ['animals'], es: ['animals'], fr: ['animals'] };
  it('English → /en/, Spanish → /es/, French → /fr/ (with the site base)', () => {
    expect(resolveBeginnerVideoUrl(ALL, BASE, 'en', 'animals')).toBe('/pareto_language/videos/beginner/en/animals.mp4');
    expect(resolveBeginnerVideoUrl(ALL, BASE, 'es', 'animals')).toBe('/pareto_language/videos/beginner/es/animals.mp4');
    expect(resolveBeginnerVideoUrl(ALL, BASE, 'fr-FR', 'animals')).toBe('/pareto_language/videos/beginner/fr/animals.mp4');
    expect(beginnerVideoPublicPath('es', 'fruit-vegetables')).toBe('videos/beginner/es/fruit-vegetables.mp4');
  });
  it('another language, or a file only in another language, is unavailable', () => {
    expect(resolveBeginnerVideoUrl(ALL, BASE, 'it', 'animals')).toBeNull();
    expect(resolveBeginnerVideoUrl({ en: [], es: ['animals'], fr: [] }, BASE, 'en', 'animals')).toBeNull();
    expect(resolveBeginnerVideoUrl(ALL, BASE, 'es', 'colors')).toBeNull();
  });
});

describe('the screen', () => {
  it('title, subtitle, all six playlists in order', () => {
    const html = render();
    const words = text(html);
    expect(words).toContain('סרטוני מתחילים');
    expect(words).toContain('רואים, שומעים וזוכרים את המילים החשובות להתחלה.');
    expect(cards(html).map((c) => c.id)).toEqual(['animals', 'colors', 'pronouns', 'positions', 'fruit-vegetables', 'home-kitchen']);
    const order = ['חיות', 'צבעים', 'כינויי גוף', 'מיקום ויחסים', 'פירות וירקות', 'בית ומטבח'].map((w) => words.indexOf(w));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
  it('zero videos: every card is a quiet "בקרוב", not a button; Play all is disabled; no player', () => {
    fake.manifest = { en: [], es: [], fr: [] };
    const html = render();
    expect(cards(html)).toEqual(BEGINNER_PLAYLISTS.map((p) => ({ tag: 'div', id: p.id, state: 'soon' })));
    expect(text(html).match(/בקרוב/g)).toHaveLength(6 + 1); // six badges + the hint line
    expect(html).toMatch(/<button[^>]*data-bv="play-all" disabled=""/);
    expect(text(html)).toContain('0 / 6 נצפו');
    expect(html).not.toContain('<video');
    expect(screen.playAllRun([])).toBeNull();
  });
  it('a missing video never opens a player; an existing one does', () => {
    fake.manifest = { en: [], es: ['colors'], fr: [] };
    const html = render();
    expect(cards(html).filter((c) => c.tag === 'button').map((c) => c.id)).toEqual(['colors']);
    expect(html).not.toMatch(/<button[^>]*data-bv="play-all" disabled/);
    const playable = sources.playableVideos(sources.beginnerVideoItems('es', fake.manifest, BASE));
    expect(screen.openRun(playable, 'animals')).toBeNull();
    expect(screen.openRun(playable, 'colors')).toEqual({ mode: 'one', index: 0, ended: false });
    expect(playable[0]!.src).toBe('/pareto_language/videos/beginner/es/colors.mp4');
  });
  it('the folder follows the learning language: the same files, another language → coming soon', () => {
    fake.manifest = { en: [], es: ['animals', 'colors'], fr: [] };
    put(app.useAppStore, { learningLang: 'fr' });
    expect(cards(render()).every((c) => c.state === 'soon')).toBe(true);
    put(app.useAppStore, { learningLang: 'es' });
    expect(cards(render()).filter((c) => c.state !== 'soon').map((c) => c.id)).toEqual(['animals', 'colors']);
  });
  it('Play all plays only the available videos, in order, advancing by itself — and skips one that fails', () => {
    const items = sources.beginnerVideoItems('es', { en: [], es: ['colors', 'positions', 'home-kitchen'], fr: [] }, BASE);
    const playable = sources.playableVideos(items);
    expect(playable.map((p) => p.playlist.id)).toEqual(['colors', 'positions', 'home-kitchen']);
    let run = screen.playAllRun(playable)!;
    const seen = [playable[run.index]!.playlist.id];
    run = screen.afterClipEnds(run, playable.length); seen.push(playable[run.index]!.playlist.id);
    run = screen.afterClipFails(run, playable.length); seen.push(playable[run.index]!.playlist.id); // positions failed → on
    expect(seen).toEqual(['colors', 'positions', 'home-kitchen']);
    expect(screen.afterClipEnds(run, playable.length)).toEqual({ mode: 'all', index: 2, ended: true });
    // One video: it plays normally and ends.
    expect(screen.afterClipEnds(screen.playAllRun(playable.slice(0, 1))!, 1)).toEqual({ mode: 'all', index: 0, ended: true });
    // A single video ends on "watched" — it does not run on into the next.
    expect(screen.afterClipEnds({ mode: 'one', index: 0, ended: false }, 3)).toEqual({ mode: 'one', index: 0, ended: true });
  });
});

describe('watched progress — exposure only', () => {
  it('marking watched persists per learning language and shows ✓ and "n / 6"', () => {
    fake.manifest = { en: [], es: ['animals', 'colors'], fr: [] };
    store.useBeginnerWatchedStore.getState().markWatched('es', 'animals');
    store.useBeginnerWatchedStore.getState().markWatched('es', 'animals'); // idempotent
    store.useBeginnerWatchedStore.getState().markWatched('es', 'nope'); // unknown ids are ignored
    expect(JSON.parse(disk.get(store.BEGINNER_WATCHED_KEY)!)).toEqual({ es: ['animals'] });
    put(store.useBeginnerWatchedStore, { byLang: store.useBeginnerWatchedStore.getState().byLang });
    const html = render();
    expect(text(html)).toContain('1 / 6 נצפו');
    expect(cards(html).find((c) => c.id === 'animals')!.state).toBe('watched');
    put(app.useAppStore, { learningLang: 'fr' });
    expect(text(render())).toContain('0 / 6 נצפו');
  });
  it('a corrupt record never crashes — it starts fresh', async () => {
    disk.set(store.BEGINNER_WATCHED_KEY, '{not json');
    vi.resetModules();
    const fresh = await import('./watchedStore.js');
    expect(fresh.useBeginnerWatchedStore.getState().byLang).toEqual({});
  });
  it('watching changes NO learned / prior / review state', () => {
    const before = prior.learnedBefore('es', 5);
    const snapshot = [...disk.entries()].filter(([k]) => k !== store.BEGINNER_WATCHED_KEY);
    for (const p of BEGINNER_PLAYLISTS) store.useBeginnerWatchedStore.getState().markWatched('es', p.id);
    const after = prior.learnedBefore('es', 5);
    expect([...after.words].sort()).toEqual([...before.words].sort());
    expect(after.concepts).toEqual(before.concepts);
    expect([...disk.entries()].filter(([k]) => k !== store.BEGINNER_WATCHED_KEY)).toEqual(snapshot); // only its own key was written
  });
  it('structurally: the feature imports no learning, review, mastery or mission-progress module', () => {
    const dir = join(SRC, 'features/beginnerVideos');
    for (const f of readdirSync(dir).filter((n) => /\.tsx?$/.test(n) && !n.endsWith('.test.ts'))) {
      const imports = [...readFileSync(join(dir, f), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]!);
      for (const i of imports) expect(i, `${f} imports ${i}`).not.toMatch(/priorLearning|coverage|bootcampStore|progress|review|fsrs|core30|engine|zerostart|foundationStore|companion/i);
    }
    // …and nothing outside the feature reads its record.
    const all = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(join(d, e.name)) : /\.tsx?$/.test(e.name) && !e.name.endsWith('.test.ts') ? [join(d, e.name)] : []));
    const readers = all(SRC).filter((f) => /watchedStore|ready\.beginnerVideos/.test(readFileSync(f, 'utf8')));
    expect(readers.map((f) => relative(SRC, f)).sort()).toEqual(['features/beginnerVideos/BeginnerVideos.tsx', 'features/beginnerVideos/watchedStore.ts']);
  });
});
