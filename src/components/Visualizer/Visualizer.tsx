import React, { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { DraggableWrapper } from '../LayoutEditor/DraggableWrapper';

export const Visualizer: React.FC = () => {
  const { analyser } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    // fftSize is 256 (set in useAudioEngine), so frequencyBinCount is 128
    const bufferLength = analyser ? analyser.frequencyBinCount : 128;
    const dataArray = new Uint8Array(bufferLength);

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    
    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);
    resize(); // Initial resize

    const draw = () => {
      animationId = requestAnimationFrame(draw);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (analyser) {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Idle state: small random movement or flat
        for (let i = 0; i < bufferLength; i++) {
             dataArray[i] = 5; // minimal height
        }
      }

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      
      // Visualizer settings
      const totalWidth = canvas.width;
      const barWidth = 4;
      const gap = 4;
      const maxBars = Math.floor((totalWidth / 2) / (barWidth + gap));
      const bars = Math.min(maxBars, 64);
      const maxBarHeight = canvas.height * 0.8;
      
      for (let i = 0; i < bars; i++) {
        // Map bar index to frequency index. 
        // We focus on the lower end of the spectrum where most musical energy is.
        const dataIndex = Math.floor(i * (bufferLength / bars) * 0.5); 
        const value = dataArray[dataIndex] || 0;
        
        // Scale height
        let height = (value / 255) * maxBarHeight;
        height = Math.max(height, 4); // Minimum height

        // Left side (mirrored)
        ctx.fillRect(centerX - ((i + 1) * (barWidth + gap)), centerY - height / 2, barWidth, height);
        
        // Right side
        ctx.fillRect(centerX + (i * (barWidth + gap)), centerY - height / 2, barWidth, height);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [analyser]);

  return (
    <DraggableWrapper id="visualizer" minWidth={300} minHeight={100}>
      <div className="w-full h-full flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          className="w-full h-full"
        />
      </div>
    </DraggableWrapper>
  );
};
