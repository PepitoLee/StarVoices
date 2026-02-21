'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Howl } from 'howler';
import { usePlayerStore } from '@/stores/player-store';

export function useAudioPlayer() {
  const howlRef = useRef<Howl | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    currentAudioId,
    currentAudioUrl,
    isPlaying,
    progress,
    duration,
    currentTime,
    _seekTarget,
    play: storePlay,
    pause: storePause,
    resume: storeResume,
    setProgress,
    setDuration,
    stop: storeStop,
  } = usePlayerStore();

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (howlRef.current) {
      howlRef.current.unload();
      howlRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!currentAudioUrl) {
      cleanup();
      return;
    }

    cleanup();

    const howl = new Howl({
      src: [currentAudioUrl],
      html5: true,
      preload: true,
      onload: () => {
        setDuration(howl.duration());
      },
      onplay: () => {
        intervalRef.current = setInterval(() => {
          const seek = howl.seek() as number;
          const dur = howl.duration();
          if (dur > 0) {
            setProgress((seek / dur) * 100, seek);
          }
        }, 250);
      },
      onpause: () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      },
      onend: () => {
        setProgress(100, howl.duration());
        storePause();
      },
      onloaderror: () => {
        console.error('Audio load error');
        storeStop();
      },
    });

    howlRef.current = howl;
    howl.play();

    return () => {
      cleanup();
    };
  }, [currentAudioUrl, cleanup, setDuration, setProgress, storePause, storeStop]);

  useEffect(() => {
    if (!howlRef.current) return;
    if (isPlaying && !howlRef.current.playing()) {
      howlRef.current.play();
    } else if (!isPlaying && howlRef.current.playing()) {
      howlRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (_seekTarget !== null && howlRef.current) {
      howlRef.current.seek(_seekTarget);
      usePlayerStore.setState({ _seekTarget: null });
    }
  }, [_seekTarget]);

  const playAudio = useCallback((audioId: string, audioUrl: string) => {
    storePlay(audioId, audioUrl);
  }, [storePlay]);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      storePause();
    } else {
      storeResume();
    }
  }, [isPlaying, storePause, storeResume]);

  const seek = useCallback((time: number) => {
    usePlayerStore.getState().seekTo(time);
  }, []);

  return {
    currentAudioId,
    isPlaying,
    progress,
    duration,
    currentTime,
    playAudio,
    togglePlayPause,
    pause: storePause,
    resume: storeResume,
    stop: storeStop,
    seek,
  };
}
