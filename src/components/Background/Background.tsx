import React, { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

export const Background: React.FC = () => {
  const { type, imageUrl, blur } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (type !== 'particles' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Array<{ x: number; y: number; radius: number; vx: number; vy: number; color: string }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const count = 50;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 50 + 20,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          color: `hsla(${Math.random() * 360}, 70%, 50%, 0.3)`,
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -p.radius) p.x = canvas.width + p.radius;
        if (p.x > canvas.width + p.radius) p.x = -p.radius;
        if (p.y < -p.radius) p.y = canvas.height + p.radius;
        if (p.y > canvas.height + p.radius) p.y = -p.radius;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [type]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      {type === 'particles' ? (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full filter blur-3xl" />
      ) : (
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-500"
          style={{ 
            backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
            filter: `blur(${blur}px)`
          }}
        />
      )}
      <div className="absolute inset-0 bg-black/30" />
    </div>
  );
};
