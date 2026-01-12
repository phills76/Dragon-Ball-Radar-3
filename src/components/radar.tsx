'use client';
import type { DragonBallPlacementOutput } from "@/ai/flows/dragon-ball-placement";

interface RadarProps {
  zoomLevel: number;
  onZoom: () => void;
  isLoading: boolean;
  dragonBalls: DragonBallPlacementOutput | null;
  playerLocation: { lat: number, lng: number } | null;
}

const MAX_RADAR_RADIUS_PERCENT = 45;

export function Radar({ zoomLevel, onZoom, isLoading, dragonBalls }: RadarProps) {
  
  const getBallPosition = (index: number) => {
    // This is a simplified visual representation, not geographically accurate.
    // It places balls in a circle for visual feedback.
    const angle = (index / (dragonBalls?.length || 7)) * 2 * Math.PI;
    const zoomFactor = 1 / (zoomLevel + 1);
    const radius = MAX_RADAR_RADIUS_PERCENT * (1 - zoomFactor) + 10;
    
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    
    return { top: `${y}%`, left: `${x}%` };
  };

  const radarStyle = {
    '--zoom-scale': 1 + zoomLevel * 0.15,
  } as React.CSSProperties;

  return (
    <div
      className="relative w-64 h-64 sm:w-80 sm:h-80 bg-green-900/10 rounded-full border-4 border-green-500/50 flex items-center justify-center transition-all duration-500 cursor-pointer shadow-2xl shadow-green-500/10"
      onClick={!isLoading ? onZoom : undefined}
      aria-label="Radar, click to zoom"
      style={radarStyle}
    >
      {[1, 2, 3].map((r) => (
        <div
          key={r}
          className="absolute rounded-full border border-dashed border-green-500/30 transform-gpu"
          style={{
            width: `${r * 33}%`,
            height: `${r * 33}%`,
            transform: `scale(var(--zoom-scale))`,
            transition: 'all 0.5s ease-out'
          }}
        />
      ))}
      <div className="absolute top-1/2 left-[5%] w-[90%] h-px bg-green-500/30 transform-gpu" style={{transform: `scale(var(--zoom-scale))`}} />
      <div className="absolute top-[5%] left-1/2 w-px h-[90%] bg-green-500/30 transform-gpu" style={{transform: `scale(var(--zoom-scale))`}} />
      
      <div className="absolute w-full h-full bg-gradient-to-t from-transparent to-green-900/50 rounded-full" />
      
      <div className="absolute top-0 left-0 w-full h-full animate-[spin_4s_linear_infinite]">
        <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 to-transparent" style={{ transformOrigin: 'bottom left' }} />
      </div>

      {dragonBalls && dragonBalls.map((ball, index) => (
        <div key={index} className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out" style={getBallPosition(index)}>
          <div className="w-2.5 h-2.5 bg-primary rounded-full animate-ping" />
          <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-primary rounded-full border border-orange-300" />
        </div>
      ))}
    </div>
  );
}
