import React, { useState, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { DraggableWrapper } from '../LayoutEditor/DraggableWrapper';
import { Disc, Upload } from 'lucide-react';

export const VinylRecord: React.FC = () => {
  const { isPlaying, coverUrl, setCoverUrl } = useStore();
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCoverUrl(url);
    }
  };

  return (
    <DraggableWrapper id="vinyl" lockAspectRatio={1} minWidth={200} minHeight={200}>
      <div 
        className="relative w-full h-full"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div 
          className="relative w-full h-full aspect-square rounded-full shadow-2xl flex items-center justify-center bg-black border-4 border-gray-800 animate-spin-slow" 
          style={{ 
            animationDuration: '10s',
            animationPlayState: isPlaying ? 'running' : 'paused'
          }}
        >
          {/* Vinyl Texture */}
          <div className="absolute inset-0 rounded-full bg-[repeating-radial-gradient(#111_0,#111_2px,#222_3px)] opacity-80" />
          
          {/* Cover Art */}
          <div className="relative w-2/5 aspect-square rounded-full overflow-hidden border-4 border-black z-10">
            {coverUrl ? (
              <img src={coverUrl} alt="Album Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <Disc className="w-8 h-8 text-white/50" />
              </div>
            )}
          </div>
        </div>

        {isHovering && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-black/50 hover:bg-black/70 text-white p-3 rounded-full backdrop-blur-sm transition-all pointer-events-auto"
              title="Change Cover"
            >
              <Upload className="w-6 h-6" />
            </button>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>
    </DraggableWrapper>
  );
};
