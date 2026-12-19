import { create } from 'zustand';
import { BEGINNER_PLAYLISTS } from './beginnerPlaylists.js';

/**
 * Beginner Videos — which playlists were watched to the end, per LEARNING language, in localStorage
 * (`ready.beginnerVideos.v1`), like READY's other local-first progress.
 *
 * EXPOSURE ONLY. This record is read by the Beginner Videos screen and nothing else: it never feeds
 * learnedBefore(), the guaranteed prior, FSRS / the review log, mission coverage, Core30 or any
 * word-learning progress — and this module imports none of them (a test pins that).
 */
export const BEGINNER_WATCHED_KEY = 'ready.beginnerVideos.v1';
type ByLang = Record<string, string[]>;
const KNOWN = new Set(BEGINNER_PLAYLISTS.map((p) => p.id));

function load(): ByLang {
  try {
    const parsed = JSON.parse(localStorage.getItem(BEGINNER_WATCHED_KEY) ?? '{}') as unknown;
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const out: ByLang = {};
    for (const [lang, ids] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(ids)) out[lang] = [...new Set(ids.filter((id): id is string => typeof id === 'string' && KNOWN.has(id)))];
    }
    return out;
  } catch {
    return {}; // unreadable or no storage: start fresh, never crash
  }
}

function persist(byLang: ByLang): void {
  try { localStorage.setItem(BEGINNER_WATCHED_KEY, JSON.stringify(byLang)); } catch { /* storage disabled: progress lives for this session */ }
}

interface WatchedState {
  byLang: ByLang;
  markWatched(lang: string, id: string): void;
}

export const useBeginnerWatchedStore = create<WatchedState>((set, get) => ({
  byLang: load(),
  markWatched(lang, id) {
    if (!KNOWN.has(id)) return;
    const current = get().byLang[lang] ?? [];
    if (current.includes(id)) return;
    const byLang = { ...get().byLang, [lang]: [...current, id] };
    persist(byLang);
    set({ byLang });
  },
}));

const NONE: readonly string[] = [];
/** The watched playlist ids for a learning language. */
export const watchedFor = (byLang: ByLang, lang: string): readonly string[] => byLang[lang] ?? NONE;
