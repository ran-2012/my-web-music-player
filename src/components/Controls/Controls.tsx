import React, { useRef } from 'react';
import { useStore } from '../../store/useStore';
import { DraggableWrapper } from '../LayoutEditor/DraggableWrapper';
import { Play, Pause, SkipBack, SkipForward, Volume2, Upload } from 'lucide-react';
import { saveAudioFile } from '../../utils/db';

export const Controls: React.FC = () => {
  const { isPlaying, setIsPlaying, currentTime, duration, volume, setVolume, title, setAudioUrl, setTitle, setDuration, setSeekTime } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      setTitle(file.name.replace(/\.[^/.]+$/, "")); // Remove extension
      setIsPlaying(true);
      
      // Save to IndexedDB
      saveAudioFile(file).catch(console.error);
      
      // Create a temporary audio element to get duration
      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        setDuration(audio.duration);
      };
    }
  };

  return (
    <DraggableWrapper id="controls" minWidth={300} minHeight={200}>
      <div className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/10 w-full h-full flex flex-col gap-4 text-white">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-medium truncate flex-1 text-center">{title}</h3>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
            title="Select Music File"
          >
            <Upload className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="flex flex-col gap-2">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => setSeekTime(parseFloat(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
          />
          <div className="flex justify-between text-xs text-white/50">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <SkipBack className="w-6 h-6" />
          </button>
          <button 
            className="w-14 h-14 flex items-center justify-center bg-white text-black rounded-full hover:scale-105 transition-transform"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
          </button>
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-white/50" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
      </div>
    </DraggableWrapper>
  );
};
