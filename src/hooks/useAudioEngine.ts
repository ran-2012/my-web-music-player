import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { getAudioFile, getProgress, saveProgress } from '../utils/db';

export const useAudioEngine = () => {
  const { 
    isPlaying, 
    volume, 
    audioUrl, 
    seekTime,
    setIsPlaying, 
    setCurrentTime, 
    setDuration,
    setAnalyser,
    setSeekTime,
    setAudioUrl
  } = useStore();
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const progressIntervalRef = useRef<number | null>(null);

  // Restore audio from IDB on mount
  useEffect(() => {
    const restoreAudio = async () => {
      try {
        const file = await getAudioFile();
        if (file) {
          const url = URL.createObjectURL(file);
          setAudioUrl(url);
          
          // Restore progress
          const savedTime = getProgress();
          if (savedTime > 0) {
            setSeekTime(savedTime);
            setCurrentTime(savedTime);
          }
        }
      } catch (error) {
        console.error("Failed to restore audio:", error);
      }
    };
    
    restoreAudio();
  }, [setAudioUrl, setSeekTime, setCurrentTime]);

  // Initialize Audio Context and Analyser
  useEffect(() => {
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      setAnalyser(analyser);
    }
  }, [setAnalyser]);

  // Initialize Audio Element and connections
  useEffect(() => {
    if (!audioRef.current && audioContextRef.current && analyserRef.current) {
      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;

      const source = audioContextRef.current.createMediaElementSource(audio);
      source.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
      sourceRef.current = source;

      // Event listeners
      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
        // Save progress periodically (throttled by timeupdate frequency, but we can debounce if needed)
        // For simplicity, we save here. localStorage is fast enough for 4-10Hz updates usually.
        // But to be safe, let's use a separate interval or check time diff.
      });
      
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        saveProgress(0); // Reset progress on end
      });
    }
  }, [setCurrentTime, setDuration, setIsPlaying]);

  // Save progress periodically
  useEffect(() => {
    if (isPlaying) {
      progressIntervalRef.current = window.setInterval(() => {
        if (audioRef.current) {
          saveProgress(audioRef.current.currentTime);
        }
      }, 1000);
    } else {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        if (audioRef.current) {
          saveProgress(audioRef.current.currentTime);
        }
      }
    }
    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isPlaying]);

  // Handle Audio URL changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && audioUrl) {
      if (audio.src !== audioUrl) {
        audio.src = audioUrl;
        // Don't auto play on restore if it was paused, but here we don't know if it was restore or user action easily.
        // However, isPlaying is persisted. If isPlaying was true, it will try to play.
        // Browser might block it if no interaction.
        if (isPlaying) {
            audio.play().catch(e => {
              console.error("Play error:", e);
              setIsPlaying(false); // Fallback to paused if blocked
            });
        }
      }
    }
  }, [audioUrl]);

  // Handle Play/Pause
  useEffect(() => {
    const audio = audioRef.current;
    const ctx = audioContextRef.current;
    
    if (audio && ctx) {
      if (isPlaying) {
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        audio.play().catch(e => {
            console.error("Play failed", e);
            setIsPlaying(false);
        });
      } else {
        audio.pause();
      }
    }
  }, [isPlaying, setIsPlaying]);

  // Handle Volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Handle Seek
  useEffect(() => {
    if (seekTime !== null && audioRef.current) {
      audioRef.current.currentTime = seekTime;
      setSeekTime(null);
    }
  }, [seekTime, setSeekTime]);
};
