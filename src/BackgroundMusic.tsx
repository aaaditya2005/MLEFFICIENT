import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const startPlayback = useCallback((audio: HTMLAudioElement) => {
    void audio.play()
      .then(() => setIsPlaying(true))
      .catch((error: unknown) => {
        if (error instanceof DOMException && ["NotAllowedError", "AbortError"].includes(error.name)) return;
        console.error("Background music playback failed.", error);
      });
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.src = "/audio/doom_bgm-cut_vol15.mp3";
    audioRef.current = audio;

    let resumeOnVisible = false;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        resumeOnVisible = !audio.paused;
        audio.pause();
        setIsPlaying(false);
      } else if (resumeOnVisible) {
        resumeOnVisible = false;
        startPlayback(audio);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    startPlayback(audio);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      audio.pause();
      audioRef.current = null;
    };
  }, [startPlayback]);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
    } else {
      startPlayback(audio);
    }
  };

  return (
    <button
      className="navbar-audio-toggle"
      type="button"
      onClick={togglePlayback}
      aria-label={isPlaying ? "Turn background music off" : "Turn background music on"}
      aria-pressed={isPlaying}
      title={isPlaying ? "Turn background music off" : "Turn background music on"}
    >
      {isPlaying ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
    </button>
  );
}
