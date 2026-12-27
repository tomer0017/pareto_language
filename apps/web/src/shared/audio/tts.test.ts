import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { getAudioDiag } from './tts.js';

describe('audio diagnostics snapshot', () => {
  // Regression: getAudioDiag is the getSnapshot for useSyncExternalStore. It MUST return a
  // stable reference between changes, or React loops ("getSnapshot should be cached") and,
  // because AudioDebug renders in dev, white-screens the whole app.
  it('returns a stable reference on consecutive calls', () => {
    expect(getAudioDiag()).toBe(getAudioDiag());
  });
  it('exposes the diagnostic shape', () => {
    const d = getAudioDiag();
    expect(d).toHaveProperty('unlocked');
    expect(d).toHaveProperty('synthAvailable');
    expect(d).toHaveProperty('lastError');
    expect(d).toHaveProperty('selectedExact');
  });
});

/**
 * speak() lifecycle contract — the outcome model that lets callers ignore stale callbacks. Uses a
 * minimal controllable speechSynthesis mock installed BEFORE importing the module (tts.ts reads the
 * globals at load), so these run via dynamic import after vi.resetModules().
 */
class FakeUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: unknown = null;
  volume = 1;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(text: string) { this.text = text; }
}

class FakeSynth {
  speaking = false;
  pending = false;
  private current: FakeUtterance | null = null;
  getVoices() { return [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }]; }
  addEventListener() {}
  removeEventListener() {}
  resume() {}
  cancel() { const u = this.current; this.speaking = false; this.current = null; u?.onerror?.({ error: 'canceled' }); }
  speak(u: FakeUtterance) { this.current = u; this.speaking = true; }
  finish() { const u = this.current; this.speaking = false; this.current = null; u?.onend?.(); }
}

describe('speak() outcome contract', () => {
  let synth: FakeSynth;
  beforeEach(() => {
    synth = new FakeSynth();
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.resetModules();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('resolves "ended" when the utterance finishes naturally', async () => {
    const { speak } = await import('./tts.js');
    const p = speak('Hello there.', 'en', 1);
    synth.finish();
    await expect(p).resolves.toBe('ended');
  });

  it('resolves "interrupted" for an utterance superseded by a newer speak()', async () => {
    const { speak } = await import('./tts.js');
    const first = speak('First line.', 'en', 1);
    void speak('Second line.', 'en', 1); // cancels the first → first.onerror('canceled')
    await expect(first).resolves.toBe('interrupted');
  });

  it('resolves "unavailable" when speechSynthesis is absent', async () => {
    vi.stubGlobal('speechSynthesis', undefined);
    vi.stubGlobal('SpeechSynthesisUtterance', undefined);
    vi.resetModules();
    const { speak } = await import('./tts.js');
    await expect(speak('x', 'en', 1)).resolves.toBe('unavailable');
  });

  it('targets the registry locale (en → en-US) and resolves an exact voice', async () => {
    const { speak, getAudioDiag: diag } = await import('./tts.js');
    const p = speak('Testing.', 'en', 1);
    synth.finish();
    await p;
    expect(diag().selectedLang).toBe('en-US');
    expect(diag().selectedExact).toBe(true);
  });
});

/* ── The silent-narration regressions (Dec 2026) ─────────────────────────────────────────────── */

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15';
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';

/** An engine that behaves like the real ones: it reports starts, and iOS drops what no tap allowed. */
class RealisticSynth {
  speaking = false;
  pending = false;
  needsTap = false;
  inTap = false;
  spoken: FakeUtterance[] = [];
  private current: (FakeUtterance & { onstart?: (() => void) | null }) | null = null;
  constructor(readonly log: string[] = []) {}
  getVoices() { return [{ name: 'Samantha', lang: 'en-US', localService: true, default: true }]; }
  addEventListener() {}
  resume() {}
  cancel() { this.log.push('cancel'); this.speaking = false; this.current = null; } // like WebKit: may report nothing
  speak(u: FakeUtterance) {
    if (this.needsTap && !this.inTap) return; // iOS: no error, no event
    this.needsTap = false;
    this.log.push(`speak:${u.text.trim() || 'primer'}`);
    this.spoken.push(u);
    this.current = u;
    this.speaking = true;
  }
  begin() { this.current?.onstart?.(); }
  finish() { const u = this.current; this.speaking = false; this.current = null; u?.onend?.(); }
}

describe('narration that used to go silent', () => {
  let synth: RealisticSynth;
  let log: string[];
  let session: { type: string };
  let page: EventTarget;

  function device(userAgent: string, maxTouchPoints: number): void {
    log = [];
    synth = new RealisticSynth(log);
    let type = 'auto';
    session = { get type() { return type; }, set type(t: string) { type = t; log.push(`session:${t}`); } };
    page = new EventTarget();
    const node = () => ({ connect: (n: unknown) => n, start() {}, stop() {}, onended: null as (() => void) | null, frequency: { value: 0 }, type: '', gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} } });
    class FakeAudioContext {
      state = 'running'; currentTime = 0; destination = {};
      createOscillator() { log.push('chime'); return node(); }
      createGain() { return node(); }
      resume() { this.state = 'running'; return Promise.resolve(); }
      suspend() { this.state = 'suspended'; log.push('chimes asleep'); return Promise.resolve(); }
    }
    vi.stubGlobal('window', Object.assign(page, { AudioContext: FakeAudioContext }));
    vi.stubGlobal('document', { addEventListener() {}, querySelectorAll: () => [] });
    vi.stubGlobal('navigator', { userAgent, maxTouchPoints, audioSession: session, vendor: /Chrome/.test(userAgent) ? 'Google Inc.' : 'Apple Computer, Inc.' });
    vi.stubGlobal('Audio', class { currentTime = 0; preload = ''; setAttribute() {} play() { log.push('silent clip'); return Promise.resolve(); } });
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.resetModules();
  }
  const tap = (type = 'click', handler?: () => void): void => { synth.inTap = type === 'click'; handler?.(); page.dispatchEvent(new Event(type)); synth.inTap = false; };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'] });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:silence');
    device(MAC, 0);
  });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('is not "unlocked" by a touch iOS does not count as a tap, and is by the real tap that follows', async () => {
    const { getAudioDiag: diag, speak } = await import('./tts.js');
    synth.needsTap = true;
    tap('pointerdown'); tap('touchstart');
    expect(diag().unlocked).toBe(false);
    tap('click');
    expect(diag().unlocked).toBe(true);
    vi.advanceTimersByTime(1000);
    synth.finish();
    void speak('Played later, from an effect.', 'en');
    expect(synth.spoken.at(-1)?.text).toBe('Played later, from an effect.');
  });

  it('never claims to be unlocked when the engine did not take the primer', async () => {
    const { getAudioDiag: diag, unlockAudio } = await import('./tts.js');
    synth.needsTap = true;
    unlockAudio(); // outside a tap: iOS drops it without an error
    expect(diag().unlocked).toBe(false);
  });

  it('speaks the first word inside the tap itself, with no primer in its way', async () => {
    const { speak } = await import('./tts.js');
    synth.needsTap = true;
    tap('click', () => void speak('dog', 'en'));
    expect(log).toEqual(['speak:dog']);
  });

  it('leaves Safari a gap between an interrupted word and the next one', async () => {
    const { speak } = await import('./tts.js');
    const green = speak('green', 'en');
    synth.begin();
    const black = speak('black', 'en');
    await expect(green).resolves.toBe('interrupted'); // settled by us: the engine reported nothing
    expect(log).toEqual(['speak:green', 'cancel']);
    vi.advanceTimersByTime(80);
    expect(log).toEqual(['speak:green', 'cancel', 'speak:black']);
    synth.begin(); synth.finish();
    await expect(black).resolves.toBe('ended');
  });

  it('every other browser still replaces the line at once', async () => {
    device(CHROME, 0);
    const { speak } = await import('./tts.js');
    const green = speak('green', 'en');
    void speak('black', 'en');
    expect(log).toEqual(['speak:green', 'cancel', 'speak:black']);
    await expect(green).resolves.toBe('interrupted');
  });

  it('gives the same gap to a screen that cancels first and then speaks', async () => {
    const { speak, cancelSpeech } = await import('./tts.js');
    void speak('green', 'en');
    cancelSpeech();
    void speak('black', 'en');
    expect(log).not.toContain('speak:black');
    vi.advanceTimersByTime(80);
    expect(log.at(-1)).toBe('speak:black');
  });

  it('only the last of several quick taps is spoken, and leaving the screen drops a waiting word', async () => {
    const { speak, cancelSpeech } = await import('./tts.js');
    void speak('one', 'en');
    const two = speak('two', 'en');
    const three = speak('three', 'en');
    vi.advanceTimersByTime(200);
    await expect(two).resolves.toBe('interrupted');
    expect(synth.spoken.map((u) => u.text)).toEqual(['one', 'three']);
    void speak('four', 'en');
    cancelSpeech();
    vi.advanceTimersByTime(200);
    await expect(three).resolves.toBe('interrupted');
    expect(synth.spoken.map((u) => u.text)).toEqual(['one', 'three']);
  });

  it('ignores an "end" that belongs to the word it interrupted', async () => {
    const { speak } = await import('./tts.js');
    void speak('green', 'en');
    let result = '';
    void speak('black', 'en').then((r) => { result = r; });
    vi.advanceTimersByTime(81);
    synth.spoken.at(-1)!.onend!(); // the stale one: 1 ms after speaking, and never started
    await Promise.resolve();
    expect(result).toBe('');
    synth.begin(); vi.advanceTimersByTime(600); synth.finish();
    await Promise.resolve();
    expect(result).toBe('ended');
  });

  it('a line the engine never starts still releases the drill, but is recorded instead of hidden', async () => {
    const { speak, getAudioDiag: diag } = await import('./tts.js');
    synth.needsTap = true;
    const p = speak('dropped', 'en');
    vi.advanceTimersByTime(4000);
    await expect(p).resolves.toBe('ended');
    expect(diag().lastError).toMatch(/no start event/);
  });

  it.each([['iPhone', IPHONE, 5], ['iPad that says it is a Mac', MAC, 5]])('%s: asks for playback sound before the word', async (_name, ua, touch) => {
    device(ua, touch);
    const { speak } = await import('./tts.js');
    void speak('dog', 'en');
    expect(log).toEqual(['session:playback', 'silent clip', 'speak:dog']);
  });

  it('iPhone: a first tap that starts a video is left to the video; the next one unlocks speech', async () => {
    device(IPHONE, 5);
    const video = { paused: false, ended: false, muted: false };
    vi.stubGlobal('document', { addEventListener() {}, querySelectorAll: () => [video] });
    const { getAudioDiag: diag } = await import('./tts.js');
    tap('click');
    expect(log).toEqual([]); // on iOS 27 any speech, even a silent primer, would pause the video
    expect(diag().unlocked).toBe(false);
    video.paused = true;
    tap('click');
    expect(diag().unlocked).toBe(true);
  });

  it('a throw from the engine ends the line instead of leaving the drill waiting', async () => {
    const { speak } = await import('./tts.js');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    void speak('green', 'en');
    const p = speak('black', 'en'); // waits for the gap, so the throw happens in a timer
    synth.speak = () => { throw new Error('engine gone'); };
    vi.advanceTimersByTime(80);
    await expect(p).resolves.toBe('error');
  });

  it('iPhone: a playing video keeps its own sound; no silent clip is started next to it', async () => {
    device(IPHONE, 5);
    vi.stubGlobal('document', { addEventListener() {}, querySelectorAll: () => [{ paused: false, ended: false, muted: false }] });
    const { speak } = await import('./tts.js');
    void speak('dog', 'en');
    expect(log).toEqual(['session:playback', 'speak:dog']);
  });

  it.each([['before', true], ['after', false]])('iPhone: a chime asked for just %s a line, in the same tap, plays first and then sleeps', async (_when, chimeFirst) => {
    device(IPHONE, 5);
    const { speak } = await import('./tts.js');
    const { softChime } = await import('./sfx.js');
    tap('click'); // opened the screen: primed
    synth.finish();
    log.length = 0;
    tap('click', () => {
      if (chimeFirst) softChime(); // 0.23 s
      void speak('right answer', 'en');
      if (!chimeFirst) softChime(); // how a dialogue does it
    });
    vi.advanceTimersByTime(1);
    expect(log).toEqual(['session:ambient', 'chime', 'chime']);
    vi.advanceTimersByTime(240);
    expect(log.slice(3)).toEqual(['chimes asleep', 'session:playback', 'silent clip', 'speak:right answer']);
    softChime();
    expect(session.type).toBe('ambient'); // chimes still respect Silent Mode afterwards
  });

  it('iPhone: a long or repeated chime cannot hold a word back for more than 0.7 s', async () => {
    device(IPHONE, 5);
    const { speak } = await import('./tts.js');
    const { evolveChime, placeTick } = await import('./sfx.js');
    tap('click');
    synth.finish();
    evolveChime(); // 1 s
    void speak('word', 'en');
    for (let i = 0; i < 7; i++) { vi.advanceTimersByTime(100); placeTick(); }
    vi.advanceTimersByTime(2);
    expect(synth.spoken.at(-1)?.text).toBe('word');
  });

  it('desktop: no session, no clip, and a chime and a word still sound together', async () => {
    const { speak } = await import('./tts.js');
    const { softChime } = await import('./sfx.js');
    softChime();
    void speak('right answer', 'en');
    expect(log).toEqual(['chime', 'chime', 'speak:right answer']);
  });
});
