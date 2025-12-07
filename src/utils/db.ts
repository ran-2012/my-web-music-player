import { get, set, del } from 'idb-keyval';

export const DB_KEYS = {
  AUDIO_FILE: 'audio-file',
  LYRICS_FILE: 'lyrics-file', // Optional, if we want to store raw file
};

export const saveAudioFile = async (file: File) => {
  await set(DB_KEYS.AUDIO_FILE, file);
};

export const getAudioFile = async (): Promise<File | undefined> => {
  return await get(DB_KEYS.AUDIO_FILE);
};

export const deleteAudioFile = async () => {
  await del(DB_KEYS.AUDIO_FILE);
};

// Helper for progress
const PROGRESS_KEY = 'music-player-progress';

export const saveProgress = (time: number) => {
  localStorage.setItem(PROGRESS_KEY, time.toString());
};

export const getProgress = (): number => {
  const time = localStorage.getItem(PROGRESS_KEY);
  return time ? parseFloat(time) : 0;
};
