import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/useStore';
import { DraggableWrapper } from '../LayoutEditor/DraggableWrapper';
import Parser from 'srt-parser-2';
import { Upload, Plus, Minus } from 'lucide-react';

export const Lyrics: React.FC = () => {
  const { lyrics, secondaryLyrics, currentTime, setLyrics, offset, setOffset } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [translateY, setTranslateY] = useState(0);

  // Find current lyric index with offset
  const currentIndex = lyrics.findIndex(
    (line) => (currentTime - offset) >= line.startTime && (currentTime - offset) < line.endTime
  );

  useEffect(() => {
    if (currentIndex !== -1 && containerRef.current) {
      const activeElement = containerRef.current.children[currentIndex] as HTMLElement;
      const wrapper = containerRef.current.parentElement;

      if (activeElement && wrapper) {
        const wrapperHeight = wrapper.clientHeight;
        const activeElementTop = activeElement.offsetTop;
        const activeElementHeight = activeElement.clientHeight;
        
        const newTranslateY = (wrapperHeight / 2) - (activeElementTop + activeElementHeight / 2);
        setTranslateY(newTranslateY);
      }
    }
  }, [currentIndex]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const text = await file.text();
      const parser = new Parser();
      const srtArray = parser.fromSrt(text);
      
      const formattedLyrics = srtArray.map(item => ({
        id: item.id,
        startTime: parseTime(item.startTime),
        endTime: parseTime(item.endTime),
        text: item.text
      }));
      
      setLyrics(formattedLyrics);
    }
  };

  const parseTime = (timeStr: string) => {
    // Format: 00:00:00,000
    const [time, ms] = timeStr.split(',');
    const [hours, minutes, seconds] = time.split(':');
    return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds) + parseInt(ms) / 1000;
  };

  return (
    <DraggableWrapper id="lyrics" minWidth={300} minHeight={200}>
      <div className="relative group w-full h-full">
        {/* Controls Overlay */}
        <div className="absolute top-0 right-0 z-10 flex flex-col gap-2 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-bl-lg backdrop-blur-sm">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 hover:bg-white/20 rounded-full text-white/70 hover:text-white transition-colors"
            title="Upload Lyrics (.srt)"
          >
            <Upload className="w-4 h-4" />
          </button>
          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={() => setOffset(offset + 0.5)}
              className="p-1 hover:bg-white/20 rounded-full text-white/70 hover:text-white"
              title="Delay Lyrics (+0.5s)"
            >
              <Plus className="w-3 h-3" />
            </button>
            <span className="text-[10px] text-white/70 font-mono">{offset > 0 ? '+' : ''}{offset.toFixed(1)}s</span>
            <button 
              onClick={() => setOffset(offset - 0.5)}
              className="p-1 hover:bg-white/20 rounded-full text-white/70 hover:text-white"
              title="Advance Lyrics (-0.5s)"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".srt"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="w-full h-full overflow-hidden mask-image-gradient">
          <div 
            ref={containerRef}
            className="flex flex-col items-center gap-6 py-20 transition-all duration-1000 ease-out"
            style={{ transform: `translateY(${translateY}px)` }}
          >
            {lyrics.length > 0 ? (
              lyrics.map((line, index) => {
                const isActive = index === currentIndex;
                const secondaryLine = secondaryLyrics?.[index];

                return (
                  <div 
                    key={line.id} 
                    className={`text-center transition-all duration-500 px-4 ${
                      isActive 
                        ? 'scale-110 opacity-100 blur-0' 
                        : 'scale-95 opacity-40 blur-[1px]'
                    }`}
                  >
                    <p className="text-2xl font-bold text-white drop-shadow-lg">
                      {line.text}
                    </p>
                    {secondaryLine && (
                      <p className="text-lg text-white/80 mt-1">
                        {secondaryLine.text}
                      </p>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-white/50 text-lg flex flex-col items-center justify-center h-full">
                <p>No Lyrics</p>
                <p className="text-sm opacity-50 mt-2">Hover to upload .srt</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DraggableWrapper>
  );
};
