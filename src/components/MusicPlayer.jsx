import { useEffect, useRef, useState } from 'react';
import './MusicPlayer.css';

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const startedRef = useRef(false);
  const stoppedRef = useRef(false);
  const removeInteractionListenersRef = useRef(() => {});
  const [stopped, setStopped] = useState(false);
  const audioSrc = `${import.meta.env.BASE_URL}christmas.mp3`;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return undefined;
    }

    let active = true;
    audio.volume = 0.35;

    function removeInteractionListeners() {
      document.removeEventListener('pointerdown', handleFirstInteraction, true);
      document.removeEventListener('keydown', handleFirstInteraction, true);
    }
    removeInteractionListenersRef.current = removeInteractionListeners;

    async function playAudio() {
      if (!active || stoppedRef.current || document.hidden) {
        return;
      }

      try {
        await audio.play();
        if (!active || stoppedRef.current || document.hidden) {
          audio.pause();
          return;
        }

        startedRef.current = true;
        removeInteractionListeners();
      } catch {
        // Audible autoplay may be blocked until the visitor interacts with the page.
      }
    }

    function handleFirstInteraction(event) {
      if (event.target instanceof Element && event.target.closest('.music-toggle')) {
        return;
      }
      playAudio();
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        audio.pause();
      } else if (startedRef.current && !stoppedRef.current) {
        playAudio();
      }
    }

    document.addEventListener('pointerdown', handleFirstInteraction, true);
    document.addEventListener('keydown', handleFirstInteraction, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    playAudio();

    return () => {
      active = false;
      removeInteractionListeners();
      removeInteractionListenersRef.current = () => {};
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audio.pause();
    };
  }, []);

  function handleStop() {
    stoppedRef.current = true;
    setStopped(true);
    removeInteractionListenersRef.current();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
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
        aria-label={stopped ? 'Music stopped' : 'Stop music'}
        title={stopped ? 'Music stopped' : 'Stop music'}
        onClick={handleStop}
        disabled={stopped}
      >
        {stopped ? (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
            <path d="m3 3 18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </button>
    </>
  );
}
