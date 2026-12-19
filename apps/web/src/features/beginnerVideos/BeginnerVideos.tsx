import { useMemo, useRef, useState } from 'react';
import { useAppStore } from '../../shared/stores/appStore.js';
import { L, t } from '../../shared/i18n/strings.js';
import { tap } from '../../shared/ui/haptics.js';
import { BackButton, PageHeader } from '../../shared/ui/PageHeader.js';
import { Icon } from '../../shared/ui/Icon.js';
import { VideoPlayer } from '../bootcamp/Bootcamp.js';
import { BEGINNER_PLAYLISTS } from './beginnerPlaylists.js';
import { beginnerVideoItems, playableVideos, type BeginnerVideoItem } from './beginnerVideoSources.js';
import { useBeginnerWatchedStore, watchedFor } from './watchedStore.js';

/**
 * 🎬 Beginner Videos — short visual videos for the very first words, opened from Basic words.
 *
 *   list    six playlists in order; one with a file for the learning language is playable, one
 *           without shows a quiet "coming soon" and is not a button (no player is ever mounted for
 *           a missing file). "Play all" plays only the playable ones, in order.
 *   player  the shared VideoPlayer. Play all advances by itself when a clip ends; a single video
 *           ends on "watched ✓" with replay and (if there is one) the next video. Previous / next /
 *           play-pause / exit in the fixed bar.
 *
 * Watching marks the playlist watched (the "3 / 6 watched" line) — exposure only: nothing here
 * touches word learning, review, mission coverage or the prior (see watchedStore.ts).
 */
export type Run = { mode: 'all' | 'one'; index: number; ended: boolean };

const TONES = ['brand', 'accent', 'good', 'warn'] as const;

/** The next index in `dir` within a queue of `length`, or null past either end. */
export const stepIndex = (length: number, from: number, dir: 1 | -1): number | null => {
  const to = from + dir;
  return to >= 0 && to < length ? to : null;
};

/** Open one playlist — only if its video exists (`playable` holds only videos with a file). */
export function openRun(playable: readonly BeginnerVideoItem[], id: string): Run | null {
  const index = playable.findIndex((p) => p.playlist.id === id);
  return index >= 0 ? { mode: 'one', index, ended: false } : null;
}

/** Play all: from the first playable video; null when there is none (the button is disabled). */
export const playAllRun = (playable: readonly BeginnerVideoItem[]): Run | null => (playable.length ? { mode: 'all', index: 0, ended: false } : null);

/** A clip ended: Play all moves on to the next available video; otherwise (or after the last) it is the end. */
export function afterClipEnds(run: Run, length: number): Run {
  const next = stepIndex(length, run.index, 1);
  return run.mode === 'all' && next !== null ? { ...run, index: next, ended: false } : { ...run, ended: true };
}

/** A listed clip failed to load: Play all skips it as if it had ended; a single video stays (the player says so calmly). */
export const afterClipFails = (run: Run, length: number): Run => (run.mode === 'all' ? afterClipEnds(run, length) : run);

export function BeginnerVideos() {
  const learningLang = useAppStore((s) => s.learningLang);
  const navigate = useAppStore((s) => s.navigate);
  const byLang = useBeginnerWatchedStore((s) => s.byLang);
  const markWatched = useBeginnerWatchedStore((s) => s.markWatched);
  const items = useMemo(() => beginnerVideoItems(learningLang), [learningLang]);
  const playable = useMemo(() => playableVideos(items), [items]);
  const watched = watchedFor(byLang, learningLang);
  const [run, setRun] = useState<Run | null>(null);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const current = run ? playable[run.index] : undefined;
  if (!run || !current) {
    const open = (item: BeginnerVideoItem): void => { const opened = openRun(playable, item.playlist.id); if (opened) setRun(opened); }; // a missing file never opens a player
    const watchedCount = BEGINNER_PLAYLISTS.filter((p) => watched.includes(p.id)).length;
    return (
      <div className="screen screen-wide">
        <PageHeader icon="🎬" title={t('beginnerVideosTitle')} sub={t('beginnerVideosSub')} onBack={() => navigate('basics')} />
        <div className="screen-scroll">
          <div className="bv-top">
            <button type="button" className="btn-primary btn-icon bv-play-all" data-bv="play-all" disabled={playable.length === 0} onClick={() => { tap(); setRun(playAllRun(playable)); }}>
              <Icon name="play" size={20} />{t('beginnerVideosPlayAll')}
            </button>
            <p className="bv-progress" data-bv="progress">{t('beginnerVideosProgress', { n: watchedCount, total: BEGINNER_PLAYLISTS.length })}</p>
            {playable.length === 0 && <p className="bv-hint">{t('beginnerVideosNoneHint')}</p>}
          </div>
          <div className="choice-list bv-list">
            {items.map((item, i) => <PlaylistCard key={item.playlist.id} item={item} tone={TONES[i % TONES.length]!} watched={watched.includes(item.playlist.id)} onOpen={() => open(item)} />)}
          </div>
        </div>
      </div>
    );
  }

  const exit = (): void => { videoRef.current?.pause(); setRun(null); };
  const goTo = (index: number | null): void => { if (index !== null) setRun({ ...run, index, ended: false }); };
  const prev = stepIndex(playable.length, run.index, -1);
  const next = stepIndex(playable.length, run.index, 1);
  const onEnded = (): void => {
    markWatched(learningLang, current.playlist.id);
    setRun(afterClipEnds(run, playable.length));
  };
  const onFailed = (): void => setRun(afterClipFails(run, playable.length));
  const replay = (): void => {
    tap();
    if (run.mode === 'all' && run.ended) { setRun({ ...run, index: 0, ended: false }); if (run.index !== 0) return; }
    else setRun({ ...run, ended: false });
    const v = videoRef.current;
    if (v) { v.currentTime = 0; void v.play().catch(() => undefined); }
  };
  const toggle = (): void => {
    const v = videoRef.current;
    if (!v) return;
    tap();
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };
  const isWatched = watched.includes(current.playlist.id);

  return (
    <div className="screen">
      <div className="topbar">
        <BackButton onBack={exit} />
        <span className={`chip${run.mode === 'all' ? ' bv-mode-all' : ''}`} data-bv="mode">{run.mode === 'all' ? <><Icon name="play" size={14} />{t('beginnerVideosPlayingAll', { i: run.index + 1, n: playable.length })}</> : `🎬 ${t('beginnerVideosTitle')}`}</span>
        <span style={{ width: 44 }} />
      </div>
      <div className="screen-scroll no-nav videos-stage">
        <p className="videos-now">{current.playlist.icon} {L(current.playlist.title)}{isWatched ? ' ✓' : ''}</p>
        <VideoPlayer
          video={{ src: current.src, title: current.playlist.title }}
          icon={current.playlist.icon}
          autoPlay
          videoRef={videoRef}
          onPlayingChange={setPlaying}
          onEnded={onEnded}
          onFailed={onFailed}
        />
      </div>
      <div className="action-zone">
        {run.ended ? (
          <>
            <p className="bv-ended">{run.mode === 'all' ? t('beginnerVideosAllDone') : t('beginnerVideosWatchedDone')}</p>
            <div className="btn-row">
              <button type="button" className={run.mode === 'one' && next !== null ? 'btn-ghost' : 'btn-primary'} onClick={replay}>{run.mode === 'all' ? t('beginnerVideosReplayAll') : t('beginnerVideosReplay')}</button>
              {run.mode === 'one' && next !== null
                ? <button type="button" className="btn-primary" onClick={() => { tap(); goTo(next); }}>{t('beginnerVideosNextTitle', { title: L(playable[next]!.playlist.title) })}</button>
                : <button type="button" className="btn-ghost" onClick={() => { tap(); exit(); }}>{t('beginnerVideosBackToList')}</button>}
            </div>
          </>
        ) : (
          <>
            <div className="videos-controls" dir="ltr">
              <button type="button" className="parrot-step" disabled={prev === null} onClick={() => { tap(); goTo(prev); }} aria-label={t('videosPrev')}><Icon name="skip" size={24} className="icon-prev" /></button>
              <button type="button" className="parrot-step bv-toggle" onClick={toggle} aria-label={playing ? t('beginnerVideosPause') : t('beginnerVideosPlay')}><Icon name={playing ? 'pause' : 'play'} size={26} /></button>
              <button type="button" className="parrot-step" disabled={next === null} onClick={() => { tap(); goTo(next); }} aria-label={t('videosNext')}><Icon name="skip" size={24} /></button>
            </div>
            <button type="button" className="btn-ghost" onClick={() => { tap(); exit(); }}>{t('beginnerVideosExit')}</button>
          </>
        )}
      </div>
    </div>
  );
}

/** A playlist card: the choice-card shape. Playable → a button; no file yet → a quiet, non-interactive "coming soon". */
function PlaylistCard({ item, tone, watched, onOpen }: { item: BeginnerVideoItem; tone: (typeof TONES)[number]; watched: boolean; onOpen: () => void }) {
  const { playlist } = item;
  const body = (
    <span className="choice-body">
      <span className="choice-title">{L(playlist.title)}</span>
      {watched && <span className="choice-sub bv-watched">✓ {t('beginnerVideosWatched')}</span>}
    </span>
  );
  if (!item.src) {
    return (
      <div className={`choice-card bv-card is-soon tone-${tone}`} data-playlist={playlist.id} data-state="soon" aria-disabled="true">
        <span className="choice-icon" aria-hidden>{playlist.icon}</span>
        {body}
        <span className="bv-soon">{t('beginnerVideosSoon')}</span>
      </div>
    );
  }
  return (
    <button type="button" className={`choice-card card-press bv-card tone-${tone}`} data-playlist={playlist.id} data-state={watched ? 'watched' : 'ready'} onClick={() => { tap(); onOpen(); }}>
      <span className="choice-icon" aria-hidden>{playlist.icon}</span>
      {body}
      <Icon name="play" size={20} />
    </button>
  );
}
