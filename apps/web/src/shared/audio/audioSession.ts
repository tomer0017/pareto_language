/**
 * iPhone / iPad audio session — keeps narration audible when the phone is on silent.
 *
 * ROOT CAUSE of "words are silent but videos play" (Dec 2026): since iOS 27 the system speech engine
 * plays on the browser's own audio session, whose category Silent Mode mutes. Up to iOS 26 it had a
 * separate session that Silent Mode left alone. The engine still reports start and end, so the page
 * cannot tell that nothing was heard; a <video> is media playback, which is never muted. WebKit fixed
 * it on 7 Nov 2026 (bug 218815, commit 561aa74083) but no released iOS has the fix yet.
 *
 * Until it does, each line asks for the "playback" category in the tap, before speaking, in two ways:
 * the Audio Session API, and a 50 ms silent clip made in memory. The clip must never loop: audio that
 * keeps playing holds the session and silences the speech itself. Chimes ask for "ambient" instead, so
 * they still respect Silent Mode and never interrupt a word (see sfx.ts).
 *
 * Desktop and Android never reach this code. Remove it, and its callers, once iOS ships the fix or
 * narration stops using the browser's speech engine.
 */
type AudioSessionType = 'auto' | 'ambient' | 'playback';
type SessionNavigator = Navigator & { audioSession?: { type: string } };

/** An iPhone or iPad, including an iPad that introduces itself as a Mac. */
export function isAppleTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent ?? '';
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** Say what this page's sound is for. Does nothing off iPhone/iPad or where the API is missing. */
export function setAudioSession(type: AudioSessionType): void {
  if (!isAppleTouchDevice()) return;
  try {
    const session = (navigator as SessionNavigator).audioSession;
    if (session && session.type !== type) session.type = type;
  } catch {
    /* A Safari that refuses this type keeps the one it has. */
  }
}

/** A chime is over: hand the session back, unless narration has claimed it since. */
export function releaseAmbientSession(): void {
  if (isAppleTouchDevice() && (navigator as SessionNavigator).audioSession?.type === 'ambient') setAudioSession('auto');
}

/** 400 samples of 8-bit silence at 8 kHz, as a WAV file in memory. */
function silentClip(): Blob {
  const samples = 400;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const ascii = (at: number, s: string): void => { for (let i = 0; i < s.length; i++) bytes[at + i] = s.charCodeAt(i); };
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  ascii(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(0x80, 44); // 8-bit silence
  return new Blob([bytes], { type: 'audio/wav' });
}

let clip: HTMLAudioElement | null = null;

/** Something in the page (a mission video) is playing out loud: it holds playback by itself. */
export function mediaIsPlaying(): boolean {
  if (typeof document === 'undefined') return false;
  return [...document.querySelectorAll<HTMLMediaElement>('video, audio')].some((m) => !m.paused && !m.ended && !m.muted);
}

/** Call right before `speechSynthesis.speak`, inside the tap the first time. Never throws. */
export function routeSpeechAsPlayback(): void {
  if (!isAppleTouchDevice()) return;
  setAudioSession('playback');
  try {
    if (mediaIsPlaying()) return;
    if (!clip) {
      clip = new Audio(URL.createObjectURL(silentClip()));
      clip.setAttribute('playsinline', '');
      clip.preload = 'auto';
    }
    clip.currentTime = 0;
    void clip.play()?.catch(() => undefined);
  } catch {
    /* No media playback here: speech simply keeps the session it has. */
  }
}
