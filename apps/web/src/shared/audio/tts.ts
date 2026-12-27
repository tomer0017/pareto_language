import type { ContentItem } from '@ready/content-schema';
import { resolveVoice, prepareTextForSpeech, isNativeAccent, type VoiceLike, type VoiceMatchQuality } from './voiceResolver.js';
import { speechProfile } from './voiceProfiles.js';
import { isAppleTouchDevice, mediaIsPlaying, routeSpeechAsPlayback } from './audioSession.js';
import { restSfx, sfxRemainingMs } from './sfx.js';

/**
 * Speech — the ONE place READY talks to the browser's speech engine (docs/TTS_RESEARCH.md).
 *
 * The engine fails silently in four different ways; each has one fix, and each fix lives here:
 *
 * 1. NEVER UNLOCKED. Browsers ignore speak() until the learner has really tapped. iOS drops the call
 *    with no error, and does not count `pointerdown`/`touchstart` as a tap. So a silent primer is
 *    spoken on the first `click`/key press, and speech counts as unlocked only once the engine took it.
 * 2. CHROME STOPS LATER. Its ~15 s watchdog, or a backgrounded tab, leaves the engine paused. Fix:
 *    resume() while a line is live, and when the tab returns.
 * 3. SILENT MODE ON iPHONE / iPAD (iOS 27). See audioSession.ts.
 * 4. A WORD TAPPED WHILE ANOTHER IS SPEAKING. In Safari, cancel() and speak() in the same moment can
 *    hand the old line's "finished" to the new one, whose own events are then lost (WebKit bug 238189).
 *    Fix, for WebKit only: a short gap after a cancel that really interrupted something. An idle engine
 *    never waits, so the first line of a session is still spoken inside the tap, as rule 1 needs.
 */

/**
 * How a speak() request ended — so callers can distinguish a natural finish from an interruption.
 * A chained action (dialogue auto-advance, Transcript Play-All) MUST only proceed on `ended`; when a
 * newer utterance supersedes this one (or the learner navigates), the result is `interrupted` and the
 * stale callback is ignored — never advancing the UI after the audio it belonged to was cancelled.
 */
export type SpeakResult = 'ended' | 'interrupted' | 'error' | 'unavailable';

/* ── Diagnostics (dev panel + Test Audio) ───────────────────────────────── */

export interface AudioDiag {
  browser: string;
  synthAvailable: boolean;
  voicesLoaded: number;
  selectedVoice: string | null;
  selectedLang: string | null;
  /** Resolver score of the selected voice (diagnostics; null when engine default / none). */
  selectedScore: number | null;
  /** Explicit accent match quality of the selected voice (honest — never flattens a wrong region). */
  selectedQuality: VoiceMatchQuality;
  /** True ONLY for a native-accent match (exact locale or an explicitly approved fallback). */
  selectedExact: boolean;
  lastRequest: string | null;
  lastError: string | null;
  unlocked: boolean;
}

function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'ssr';
  const ua = navigator.userAgent;
  if (/CriOS/.test(ua)) return 'Chrome (iOS)';
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua) && /Version\//.test(ua)) return 'Safari';
  if (/Firefox\//.test(ua)) return 'Firefox';
  return 'Unknown';
}

const diag: AudioDiag = {
  browser: detectBrowser(),
  synthAvailable: false,
  voicesLoaded: 0,
  selectedVoice: null,
  selectedLang: null,
  selectedScore: null,
  selectedQuality: 'unavailable',
  selectedExact: false,
  lastRequest: null,
  lastError: null,
  unlocked: false,
};

const listeners = new Set<() => void>();
// Cached immutable snapshot: getAudioDiag MUST return a stable reference between changes,
// or useSyncExternalStore loops forever ("getSnapshot should be cached"). Rebuilt only on emit.
let snapshot: AudioDiag = { ...diag };
function emit(): void {
  snapshot = { ...diag };
  for (const l of listeners) l();
}
export function subscribeAudioDiag(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
export function getAudioDiag(): AudioDiag {
  return snapshot;
}

/* ── Global speech rate (single source of truth) ─────────────────────────── */
// One user-controlled speed multiplies EVERY spoken sentence (Bootcamp, transcript, replay,
// future simulator/vocabulary). Per-call rates (fast/slow beats) stay relative to it. Persisted
// so it survives reloads; guarded so it never throws in non-browser (test) environments.
const RATE_KEY = 'ready.speechRate';
const RATE_MIN = 0.8;
const RATE_MAX = 1.05;
const RATE_DEFAULT = 0.95;
const clampUserRate = (r: number): number => Math.min(RATE_MAX, Math.max(RATE_MIN, Number.isFinite(r) ? r : RATE_DEFAULT));

let userRate = RATE_DEFAULT;
try {
  const stored = localStorage.getItem(RATE_KEY);
  if (stored) userRate = clampUserRate(parseFloat(stored));
} catch {
  /* no localStorage (SSR/test) — keep default */
}

export const SPEECH_RATE_RANGE = { min: RATE_MIN, max: RATE_MAX, default: RATE_DEFAULT } as const;

/** Current global speech rate (0.8–1.05). */
export function getSpeechRate(): number {
  return userRate;
}

/** Set the global speech rate; clamped and persisted. Affects all future speak() calls. */
export function setSpeechRate(rate: number): void {
  userRate = clampUserRate(rate);
  try {
    localStorage.setItem(RATE_KEY, String(userRate));
  } catch {
    /* ignore persistence failure */
  }
}

/* ── Voices ─────────────────────────────────────────────────────────────── */

let cachedVoices: SpeechSynthesisVoice[] = [];

/** The one line being spoken, or waiting its turn. Holding it also keeps the engine's utterance from
 *  being garbage-collected mid-word, which loses its events (Chrome and Safari). */
interface Line {
  utterance: SpeechSynthesisUtterance;
  timer: ReturnType<typeof setTimeout> | null;
  settle: (result: SpeakResult, error?: string) => void;
}
let line: Line | null = null;
let primer: SpeechSynthesisUtterance | null = null;

/* ── Keep-alive: defeat Chrome's watchdog + auto-pause (root cause 2) ─────── */
let keepAlive: ReturnType<typeof setInterval> | null = null;

function startKeepAlive(): void {
  if (keepAlive !== null || !ttsAvailable()) return;
  // 5s < Chrome's ~15s watchdog. Each tick nudges the engine so a live utterance keeps
  // flowing and a spontaneously-paused engine un-sticks itself. Stops itself once idle.
  keepAlive = setInterval(() => {
    try {
      if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.resume();
      else stopKeepAlive();
    } catch {
      stopKeepAlive();
    }
  }, 5000);
}

function stopKeepAlive(): void {
  if (keepAlive !== null) {
    clearInterval(keepAlive);
    keepAlive = null;
  }
}

function refreshVoices(): void {
  try {
    cachedVoices = speechSynthesis.getVoices();
    diag.voicesLoaded = cachedVoices.length;
    emit();
  } catch {
    cachedVoices = [];
  }
}

export function ttsAvailable(): boolean {
  return typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
}

/**
 * Bounded wait for the voice list to populate (Chrome/Safari load voices asynchronously). Resolves
 * as soon as voices appear (via `voiceschanged` or a short poll) or after ~1.2s — never an infinite
 * loop. Not awaited on the gesture-critical first speak (that would break the iOS gesture chain);
 * used by Test Voice / diagnostics where a small delay is fine.
 */
function ensureVoices(timeoutMs = 1200): Promise<void> {
  return new Promise((resolve) => {
    if (!ttsAvailable()) return resolve();
    refreshVoices();
    if (cachedVoices.length > 0) return resolve();
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      speechSynthesis.removeEventListener?.('voiceschanged', onChange);
      clearInterval(poll);
      clearTimeout(timer);
      resolve();
    };
    const onChange = (): void => { refreshVoices(); if (cachedVoices.length > 0) finish(); };
    speechSynthesis.addEventListener?.('voiceschanged', onChange);
    const poll = setInterval(() => { refreshVoices(); if (cachedVoices.length > 0) finish(); }, 150);
    const timer = setTimeout(finish, timeoutMs);
  });
}

/** Resolve the best voice for a learning language via the scored resolver (registry locale). */
function voiceFor(lang: string): { voice: SpeechSynthesisVoice; score: number; quality: VoiceMatchQuality } | null {
  if (cachedVoices.length === 0) refreshVoices();
  const profile = speechProfile(lang);
  const scored = resolveVoice(cachedVoices as VoiceLike[], profile);
  if (!scored) return null;
  return { voice: scored.voice as SpeechSynthesisVoice, score: scored.score, quality: scored.quality };
}

/** UI-facing voice info for Test Voice / diagnostics: the target locale + what actually resolved. */
export interface VoiceInfo {
  locale: string;
  voiceName: string | null;
  voiceLocale: string | null;
  /** Explicit accent quality — distinguishes exact / approved / different-region / browser-managed. */
  quality: VoiceMatchQuality;
  /** True only for a genuine native accent (exact or approved). A different region is NOT native. */
  nativeAccent: boolean;
  available: boolean; // any correct-language voice exists on this device
}
export async function resolveVoiceInfo(lang: string): Promise<VoiceInfo> {
  await ensureVoices();
  const profile = speechProfile(lang);
  const hit = voiceFor(lang);
  const quality: VoiceMatchQuality = hit ? hit.quality : ttsAvailable() ? 'browser-managed' : 'unavailable';
  return {
    locale: profile.locale,
    voiceName: hit?.voice.name ?? null,
    voiceLocale: hit?.voice.lang ?? null,
    quality,
    nativeAccent: isNativeAccent(quality),
    available: hit !== null,
  };
}

/* ── Gesture unlock ─────────────────────────────────────────────────────── */

function markUnlocked(): void {
  if (diag.unlocked) return;
  diag.unlocked = true;
  diag.lastError = null;
  emit();
}

/** Prime the engine inside a user gesture. Idempotent; safe to call on every click. */
export function unlockAudio(): void {
  if (diag.unlocked || !ttsAvailable()) return;
  try {
    const synth = speechSynthesis;
    refreshVoices(); // the gesture is also a good moment to (re)load the voice list
    // On iOS 27 any speech pauses a playing video, so a tap that starts one is left to the video.
    const videoFirst = isAppleTouchDevice() && mediaIsPlaying();
    if (line === null && !synth.speaking && !synth.pending && !videoFirst) {
      routeSpeechAsPlayback();
      synth.resume(); // Chrome can get stuck paused
      primer = new SpeechSynthesisUtterance(' ');
      primer.volume = 0; // silent — this call's only job is to satisfy the gesture policy
      synth.speak(primer);
    }
    // iOS drops a speak() it does not accept without an error, so trust only what the engine took.
    if (synth.speaking || synth.pending) markUnlocked();
  } catch (err) {
    diag.lastError = `unlock failed: ${String(err)}`;
    emit();
  }
}

if (ttsAvailable()) {
  diag.synthAvailable = true;
  refreshVoices();
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

// The first real tap or key press anywhere unlocks speech. These listeners run after the screen's own
// handlers, so when that tap already speaks, the line itself is the unlock and no primer is needed.
if (typeof window !== 'undefined' && ttsAvailable()) {
  const gestures = ['click', 'keydown'] as const;
  const onGesture = (): void => {
    unlockAudio();
    if (diag.unlocked) for (const g of gestures) window.removeEventListener(g, onGesture);
  };
  for (const g of gestures) window.addEventListener(g, onGesture);
}

// Tab switching / visibility change is the #1 cause of Chrome speech dying mid-session:
// backgrounding pauses the engine and it often stays stuck paused on return. Resume on
// every return to foreground so the next (and any in-flight) speak() actually plays.
if (typeof document !== 'undefined' && ttsAvailable()) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      try {
        speechSynthesis.resume();
      } catch {
        /* engine may be momentarily unavailable; next speak() re-primes */
      }
    }
  });
}

/* ── Speak ──────────────────────────────────────────────────────────────── */

/** WebKit's gap after an interrupting cancel (root cause 4). The race was seen at 0 ms and never from
 *  5 ms up on a Mac; phones are slower, and 80 ms is still unnoticeable between two taps. */
const CANCEL_GAP_MS = 80;
/** Safari, and every browser on iPhone / iPad. All other engines replace a line at once. */
const isWebKit = (): boolean => typeof navigator !== 'undefined' && /^Apple/.test(navigator.vendor ?? '');
/** A chime longer than this is cut short rather than keeping the learner waiting for the word. */
const CHIME_WAIT_MAX_MS = 700;
let cancelledAt = -Infinity;

/** End the current line, if any, and settle it now: a cancelled engine does not always report back. */
function dropLine(): void {
  const old = line;
  line = null;
  if (old?.timer) clearTimeout(old.timer);
  stopKeepAlive();
  old?.settle('interrupted');
}

/** Call before cancel(): remembers when it is about to cut something off. */
function noteInterruption(): void {
  if (speechSynthesis.speaking || speechSynthesis.pending) cancelledAt = performance.now();
}

/** Stop any in-flight speech immediately. Safe to call on unmount / route change. */
export function cancelSpeech(): void {
  if (!ttsAvailable()) return;
  dropLine();
  try {
    noteInterruption();
    speechSynthesis.cancel();
  } catch {
    /* nothing to cancel */
  }
}

/**
 * Speak text in a LEARNING language via Web Speech. Resolves (never rejects) with a `SpeakResult`:
 * `ended` on natural finish, `interrupted` when superseded/cancelled, `error`/`unavailable` otherwise.
 * The locale comes from the language registry (via the speech profile) and the voice from the scored
 * resolver — a wrong-language voice is never chosen; when no correct voice exists we still set the
 * locale tag so the engine speaks the right language. Effective rate = per-call rate × global speed.
 */
export function speak(text: string, lang = 'en', rate = 1): Promise<SpeakResult> {
  return new Promise((resolve) => {
    const profile = speechProfile(lang);
    const tag = profile.locale;
    diag.lastRequest = `${lang}→${tag} · "${text.slice(0, 42)}" @${rate}`;
    if (!ttsAvailable()) {
      diag.lastError = 'speechSynthesis unavailable';
      emit();
      console.warn('[audio] speechSynthesis unavailable; drill continues text-only');
      resolve('unavailable');
      return;
    }
    const spoken = prepareTextForSpeech(text);
    if (spoken === '') { resolve('ended'); return; } // nothing audible (e.g. an emoji-only line)
    const synth = speechSynthesis;
    try {
      // A new line supersedes any in-flight one, whose promise settles 'interrupted'.
      dropLine();
      noteInterruption();
      if (synth.speaking || synth.pending) synth.cancel();

      const u = new SpeechSynthesisUtterance(spoken);
      const base = profile.defaultRate ?? 1;
      u.rate = Math.min(1.5, Math.max(0.5, rate * base * userRate));
      u.lang = tag; // ALWAYS set — even without an explicit voice, this drives the language
      const hit = voiceFor(lang);
      if (hit) {
        u.voice = hit.voice;
        diag.selectedVoice = `${hit.voice.name} (${hit.voice.lang})`;
        diag.selectedScore = hit.score;
        diag.selectedQuality = hit.quality;
        diag.selectedExact = isNativeAccent(hit.quality);
      } else {
        // No specific voice — the engine picks from the locale tag we set on the utterance.
        diag.selectedVoice = '(engine default for locale)';
        diag.selectedScore = null;
        diag.selectedQuality = 'browser-managed';
        diag.selectedExact = false;
      }
      diag.selectedLang = tag;
      emit();

      let settled = false;
      const mine: Line = {
        utterance: u,
        timer: null,
        settle: (result, error) => {
          if (settled) return;
          settled = true;
          if (error) { diag.lastError = error; emit(); }
          if (mine.timer) clearTimeout(mine.timer);
          if (line === mine) {
            line = null;
            stopKeepAlive(); // no live utterance of ours — let the engine idle
          }
          resolve(result);
        },
      };
      line = mine;

      let started = false;
      let askedAt = 0;
      u.onstart = () => { started = true; };
      u.onend = () => {
        // An "end" this soon, with no start, belongs to the line we just cancelled (root cause 4).
        if (!started && askedAt - cancelledAt < 1000 && performance.now() - askedAt < 50) return;
        mine.settle('ended');
      };
      u.onerror = (e) => {
        // 'interrupted'/'canceled' are our own cancel() — a supersede, not a failure.
        const err = e.error;
        if (err === 'interrupted' || err === 'canceled') mine.settle('interrupted');
        else mine.settle('error', `speak error: ${err}`);
      };

      const speakNow = (): void => {
        try {
          restSfx();
          routeSpeechAsPlayback();
          synth.resume(); // defensive: unstick a paused engine (Chrome)
          askedAt = performance.now();
          synth.speak(u);
          if (synth.speaking || synth.pending) markUnlocked(); // the engine took it: this tap was the unlock
          startKeepAlive(); // keep Chrome's engine alive for the whole utterance
          // Safety net scaled to text length — some engines never fire onend. It still settles 'ended' so
          // a drill never gets stuck, but a line that never even started is recorded, not hidden.
          mine.timer = setTimeout(
            () => mine.settle('ended', started ? undefined : 'no start event from the engine for this line'),
            Math.max(4000, spoken.length * 220),
          );
        } catch (err) {
          console.warn('[audio] TTS threw; drill continues text-only', err);
          mine.settle('error', `speak threw: ${String(err)}`);
        }
      };
      const chimeDeadline = performance.now() + CHIME_WAIT_MAX_MS;
      const speakWhenReady = (): void => {
        if (line !== mine) return; // a newer line, or a cancel, came while this one waited
        const now = performance.now();
        const gap = isWebKit() ? cancelledAt + CANCEL_GAP_MS - now : 0;
        const wait = Math.max(gap, Math.min(sfxRemainingMs(), chimeDeadline - now));
        if (wait > 0) mine.timer = setTimeout(speakWhenReady, wait);
        else speakNow();
      };
      // The line that unlocks speech must be spoken inside the tap. After that, an iPhone first lets a
      // chime from the same tap play, whichever of the two the screen asked for first.
      if (!diag.unlocked) speakNow();
      else if (isAppleTouchDevice()) mine.timer = setTimeout(speakWhenReady, 0);
      else speakWhenReady();
    } catch (err) {
      diag.lastError = `speak threw: ${String(err)}`;
      emit();
      console.warn('[audio] TTS threw; drill continues text-only', err);
      resolve('error');
    }
  });
}

/** Audible self-test for the Test Audio button — the learning language's natural test phrase. */
export function testAudio(lang = 'en'): Promise<SpeakResult> {
  unlockAudio();
  return speak(speechProfile(lang).testPhrase, lang, 1);
}

/** Preview the current global speech speed on a natural sentence in the learning language. */
export function testVoice(lang = 'en'): Promise<SpeakResult> {
  unlockAudio();
  return speak(speechProfile(lang).testPhrase, lang, 1);
}

/* ── Asset-first item playback ──────────────────────────────────────────── */

export async function playItem(item: ContentItem, opts?: { slow?: boolean; lang?: string }): Promise<void> {
  const lang = opts?.lang ?? 'en';
  const path = opts?.slow ? (item.audio.slow ?? item.audio.natural) : item.audio.natural;
  const url = `/${path}`;
  try {
    if (await assetExists(url)) {
      await playUrl(url);
      return;
    }
  } catch (err) {
    console.warn('[audio] asset playback failed, falling back to TTS', err);
  }
  await speak(item.text, lang, opts?.slow ? 0.65 : 1);
}

const assetCache = new Map<string, boolean>();

async function assetExists(url: string): Promise<boolean> {
  const cached = assetCache.get(url);
  if (cached !== undefined) return cached;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const ok = res.ok && (res.headers.get('content-type')?.startsWith('audio') ?? false);
    assetCache.set(url, ok);
    return ok;
  } catch {
    assetCache.set(url, false);
    return false;
  }
}

function playUrl(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error(`audio failed: ${url}`));
    void audio.play().catch(reject);
  });
}
