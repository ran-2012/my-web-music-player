import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Position {
  x: number;
  y: number;
  width?: number | string;
  height?: number | string;
}

export interface LayoutState {
  positions: Record<string, Position>;
  isLayoutMode: boolean;
  updatePosition: (id: string, position: Position) => void;
  toggleLayoutMode: () => void;
}

export interface PlayerState {
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  audioUrl: string | null;
  coverUrl: string | null;
  title: string;
  analyser: AnalyserNode | null;
  seekTime: number | null;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setAudioUrl: (url: string) => void;
  setCoverUrl: (url: string) => void;
  setTitle: (title: string) => void;
  setAnalyser: (analyser: AnalyserNode | null) => void;
  setSeekTime: (time: number | null) => void;
}

export interface BackgroundState {
  type: 'particles' | 'image';
  imageUrl: string | null;
  blur: number;
  setBackgroundType: (type: 'particles' | 'image') => void;
  setBackgroundImage: (url: string) => void;
  setBlur: (blur: number) => void;
}

export interface LyricsState {
  lyrics: Array<{ id: string; startTime: number; endTime: number; text: string }>;
  secondaryLyrics: Array<{ id: string; startTime: number; endTime: number; text: string }> | null;
  offset: number;
  setLyrics: (lyrics: Array<{ id: string; startTime: number; endTime: number; text: string }>) => void;
  setSecondaryLyrics: (lyrics: Array<{ id: string; startTime: number; endTime: number; text: string }> | null) => void;
  setOffset: (offset: number) => void;
}

interface StoreState extends LayoutState, PlayerState, BackgroundState, LyricsState {}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      // Layout
      positions: {
        vinyl: { x: 0, y: 0, width: 320, height: 320 },
        controls: { x: 0, y: 200, width: 320, height: 'auto' },
        lyrics: { x: 0, y: -200, width: 400, height: 200 },
        visualizer: { x: 0, y: 100, width: 500, height: 150 },
      },
      isLayoutMode: false,
      updatePosition: (id, position) =>
        set((state) => ({
          positions: { ...state.positions, [id]: position },
        })),
      toggleLayoutMode: () => set((state) => ({ isLayoutMode: !state.isLayoutMode })),

      // Player
      isPlaying: false,
      volume: 1,
      currentTime: 0,
      duration: 0,
      audioUrl: null,
      coverUrl: null,
      title: 'No Audio',
      analyser: null,
      seekTime: null,
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setVolume: (volume) => set({ volume }),
      setCurrentTime: (currentTime) => set({ currentTime }),
      setDuration: (duration) => set({ duration }),
      setAudioUrl: (audioUrl) => set({ audioUrl }),
      setCoverUrl: (coverUrl) => set({ coverUrl }),
      setTitle: (title) => set({ title }),
      setAnalyser: (analyser) => set({ analyser }),
      setSeekTime: (seekTime) => set({ seekTime }),

      // Background
      type: 'particles',
      imageUrl: null,
      blur: 20,
      setBackgroundType: (type) => set({ type }),
      setBackgroundImage: (imageUrl) => set({ imageUrl }),
      setBlur: (blur) => set({ blur }),

      // Lyrics
      lyrics: [],
      secondaryLyrics: null,
      offset: 0,
      setLyrics: (lyrics) => set({ lyrics }),
      setSecondaryLyrics: (secondaryLyrics) => set({ secondaryLyrics }),
      setOffset: (offset) => set({ offset }),
    }),
    {
      name: 'music-player-storage',
      partialize: (state) => ({
        positions: state.positions,
        type: state.type,
        imageUrl: state.imageUrl,
        blur: state.blur,
        volume: state.volume,
        lyrics: state.lyrics,
        secondaryLyrics: state.secondaryLyrics,
        offset: state.offset,
        title: state.title,
        duration: state.duration,
      }),
    }
  )
);
