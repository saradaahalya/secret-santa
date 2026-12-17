import { useEffect, useRef, useState } from 'react';
import './MusicPlayer.css';

const mutedStorageKey = 'santa-music-muted';

function readMutedPreference() {
  try {
    return window.localStorage.getItem(mutedStorageKey) === 'true';
  } catch {
    return false;
  }
}

function handlePlayPromise(playPromise, onSuccess) {
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(onSuccess).catch(() => {});
  }
}

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const mutedRef = useRef(false);
  const resumeAfterVisibilityRef = useRef(false);
  const removeInteractionListenersRef = useRef(() => {});
  const [isMuted, setIsMuted] = useState(readMutedPreference);
  const [isPlaying, setIsPlaying] = useState(false);
  mutedRef.current = isMuted;
  const audioSrc = `${import.meta.env.BASE_URL}christmas.mp3`;
  const isAudible = isPlaying && !isMuted;

  function saveMutePreference(audio, muted) {
    audio.muted = muted;
    mutedRef.current = muted;
    setIsMuted(muted);

    try {
      window.localStorage.setItem(mutedStorageKey, String(muted));
    } catch {
      return;
    }
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return undefined;
    }

    audio.volume = 0.6;
    audio.muted = mutedRef.current;

    function removeInteractionListeners() {
      document.removeEventListener('click', handleFirstInteraction, true);
      document.removeEventListener('touchend', handleFirstInteraction, true);
      document.removeEventListener('keydown', handleFirstInteraction, true);
    }
    removeInteractionListenersRef.current = removeInteractionListeners;

    function handleFirstInteraction(event) {
      if (event.target instanceof Element && event.target.closest('.music-toggle')) {
        return;
      }
      if (mutedRef.current || !audio.paused) {
        return;
      }

      handlePlayPromise(audio.play(), removeInteractionListeners);
    }

    function handleAudioPlay() {
      setIsPlaying(true);
    }

    function handleAudioPause() {
      setIsPlaying(false);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        if (!audio.paused && !audio.muted) {
          resumeAfterVisibilityRef.current = true;
        }
        audio.pause();
      } else if (resumeAfterVisibilityRef.current && !audio.muted) {
        handlePlayPromise(audio.play(), () => {
          resumeAfterVisibilityRef.current = false;
          removeInteractionListeners();
        });
      }
    }

    audio.addEventListener('play', handleAudioPlay);
    audio.addEventListener('pause', handleAudioPause);
    document.addEventListener('click', handleFirstInteraction, true);
    document.addEventListener('touchend', handleFirstInteraction, true);
    document.addEventListener('keydown', handleFirstInteraction, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!mutedRef.current) {
      handlePlayPromise(audio.play(), removeInteractionListeners);
    }

    return () => {
      removeInteractionListeners();
      removeInteractionListenersRef.current = () => {};
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audio.removeEventListener('play', handleAudioPlay);
      audio.removeEventListener('pause', handleAudioPause);
      audio.pause();
    };
  }, []);

  function handleToggle() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (audio.paused) {
      saveMutePreference(audio, false);
      handlePlayPromise(audio.play(), removeInteractionListenersRef.current);
      return;
    }

    saveMutePreference(audio, !audio.muted);
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={audioSrc}
        loop
        preload="auto"
      />
      <button
        type="button"
        className="music-toggle"
        aria-label={isAudible ? 'Mute music' : 'Play music'}
        title={isAudible ? 'Mute music' : 'Play music'}
        aria-pressed={isAudible}
        onClick={handleToggle}
      >
        {isAudible ? (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
            <path d="m3 3 18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </button>
    </>
  );
}
