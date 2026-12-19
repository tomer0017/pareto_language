/**
 * THE Beginner Videos playlists — the one list the screen, the build-time scan and the docs read.
 *
 * Each playlist is ONE video per learning language, found at
 *   public/videos/beginner/{en|es|fr}/{slug}.mp4
 * A playlist without its file shows "coming soon"; dropping the file in and rebuilding makes it
 * playable — no code change. Adding a playlist = one entry here (see docs/BEGINNER_VIDEOS.md).
 *
 * PURE (no React, no Vite, no Node): the build plugin imports it too.
 *
 * Exposure only: watching never counts as learning. `vocabularyIds` is an optional, future link to
 * existing vocabulary — nothing reads it for progress, mastery or review.
 */
import { beginnerVideoFileName } from '../videos/videoConvention.js';

export interface BeginnerPlaylist {
  /** Stable key — used for the watched-progress record. */
  id: string;
  /** The file name stem: `{slug}.mp4`. Lowercase letters, digits and hyphens. */
  slug: string;
  icon: string;
  order: number;
  title: { he: string; en: string };
  /** Optional ids of existing vocabulary items this video shows (future linkage; unused for progress). */
  vocabularyIds?: readonly string[];
}

const PLAYLISTS: readonly BeginnerPlaylist[] = [
  { id: 'animals', slug: 'animals', icon: '🦁', order: 1, title: { he: 'חיות', en: 'Animals' } },
  { id: 'colors', slug: 'colors', icon: '🎨', order: 2, title: { he: 'צבעים', en: 'Colors' } },
  { id: 'pronouns', slug: 'pronouns', icon: '👥', order: 3, title: { he: 'כינויי גוף', en: 'Pronouns' } },
  { id: 'positions', slug: 'positions', icon: '📦', order: 4, title: { he: 'מיקום ויחסים', en: 'Positions & relations' } },
  { id: 'fruit-vegetables', slug: 'fruit-vegetables', icon: '🍎', order: 5, title: { he: 'פירות וירקות', en: 'Fruit & vegetables' } },
  { id: 'home-kitchen', slug: 'home-kitchen', icon: '🏠', order: 6, title: { he: 'בית ומטבח', en: 'Home & kitchen' } },
];

/** The playlists in display order. */
export const BEGINNER_PLAYLISTS: readonly BeginnerPlaylist[] = [...PLAYLISTS].sort((a, b) => a.order - b.order);

/** The accepted file names, in playlist order: `animals.mp4`, `colors.mp4`, … */
export const BEGINNER_VIDEO_FILES: readonly string[] = BEGINNER_PLAYLISTS.map((p) => beginnerVideoFileName(p.slug));
