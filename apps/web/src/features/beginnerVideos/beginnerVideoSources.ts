import manifest from 'virtual:ready-beginner-videos';
import { resolveBeginnerVideoUrl, type BeginnerVideoManifest } from '../videos/videoConvention.js';
import { BEGINNER_PLAYLISTS, type BeginnerPlaylist } from './beginnerPlaylists.js';

/**
 * Beginner Videos — "which playlist has a video for this learning language, and where?".
 *
 * Availability is the build-time scan of `public/videos/beginner/{lang}/` (videoManifest.ts), so the
 * app never probes a URL and never mounts a player for a file that is not there: a playlist with no
 * file has `src: null` and is shown as "coming soon".
 */
export const BEGINNER_VIDEO_MANIFEST: BeginnerVideoManifest = manifest;

export interface BeginnerVideoItem { playlist: BeginnerPlaylist; src: string | null }

/** Every playlist, in order, with its video URL for this learning language (null = no file yet). */
export function beginnerVideoItems(learningLanguage: string, from: BeginnerVideoManifest = BEGINNER_VIDEO_MANIFEST, base: string | undefined = import.meta.env.BASE_URL): BeginnerVideoItem[] {
  return BEGINNER_PLAYLISTS.map((playlist) => ({ playlist, src: resolveBeginnerVideoUrl(from, base, learningLanguage, playlist.slug) }));
}

/** The playable ones only, in playlist order — what "Play all" plays. */
export const playableVideos = (items: readonly BeginnerVideoItem[]): (BeginnerVideoItem & { src: string })[] =>
  items.filter((i): i is BeginnerVideoItem & { src: string } => i.src !== null);
