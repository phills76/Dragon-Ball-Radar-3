'use client';
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import type { DragonBallPlacementOutput } from "@/ai/flows/dragon-ball-placement";

interface RadarProps {
  zoomLevel: number;
  onZoom: () => void;
  onSearch: () => void;
  isLoading: boolean;
  dragonBalls: DragonBallPlacementOutput | null;
  playerLocation: { lat: number, lng: number } | null;
}

const MAX_RADAR_RADIUS_PERCENT = 45;

export function Radar({ zoomLevel, onZoom, onSearch, isLoading, dragonBalls }: RadarProps) {
  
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
    <div className="relative flex flex-col items-center justify-center">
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
        <div className="absolute w-full h-full bg-gradient-to-t from-transparent to-green-900/50 rounded-full" />
        <div className="absolute top-1/2 left-[5%] w-[90%] h-px bg-green-500/30 transform-gpu" style={{transform: `scale(var(--zoom-scale))`}} />
        <div className="absolute top-[5%] left-1/2 w-px h-[90%] bg-green-500/30 transform-gpu" style={{transform: `scale(var(--zoom-scale))`}} />
        
        <div className="absolute top-0 left-0 w-full h-full animate-[spin_4s_linear_infinite]">
          <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 to-transparent" style={{ transformOrigin: 'bottom left' }} />
        </div>

        {dragonBalls && dragonBalls.map((ball, index) => (
          <div key={index} className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out" style={getBallPosition(index)}>
            <div className="w-2.5 h-2.5 bg-primary rounded-full animate-ping" />
            <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-primary rounded-full border border-orange-300" />
          </div>
        ))}
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSearch();
          }}
          disabled={isLoading}
          className={cn(
            "z-10 w-24 h-24 rounded-full bg-primary text-primary-foreground flex flex-col items-center justify-center transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/50 active:scale-95 disabled:bg-gray-500 disabled:scale-100 disabled:cursor-not-allowed",
            "ring-4 ring-orange-300/70",
            isLoading && "animate-pulse"
          )}
        >
          {isLoading ? (
            <Loader2 className="w-10 h-10 animate-spin" />
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-2.1 2.1-2.1 5.6 0 7.7 2.1 2.1 5.6 2.1 7.7 0l1.4-1.4c.5-.5.5-1.2 0-1.7l-5.3-5.3c-.5-.5-1.2-.5-1.7 0l-2.1 2.1z"/><path d="m19.5 2.5 2 2"/><path d="m16.5 5.5 2 2"/><path d="m13.5 8.5 2 2"/><path d="m22 2-7.5 7.5"/><path d="M10.8 12.2 2 22"/></svg>
              <span className="text-xs font-bold font-headline">SCAN</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
