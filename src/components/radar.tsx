'use client';
import type { DragonBallPlacementOutput } from "@/ai/flows/dragon-ball-placement";
import { cn } from "@/lib/utils";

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
      className="relative w-64 h-64 sm:w-80 sm:h-80 bg-zinc-900 rounded-full border-4 border-zinc-700/50 flex items-center justify-center transition-all duration-500 cursor-pointer shadow-2xl shadow-zinc-950/50 p-2"
      onClick={!isLoading ? onZoom : undefined}
      aria-label="Radar, click to zoom"
    >
      <div className="relative w-full h-full rounded-full bg-black overflow-hidden" style={{ background: 'radial-gradient(circle, #001e0f 0%, black 70%)' }}>
        <div 
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={radarStyle}
        >
          {/* Tactical Grid */}
          <svg className="absolute inset-0 w-full h-full" fill="none">
            <defs>
              <clipPath id="circle-clip">
                <circle cx="50%" cy="50%" r="50%" />
              </clipPath>
            </defs>
            <g clipPath="url(#circle-clip)">
              {Array.from({ length: 11 }).map((_, i) => {
                  const pos = `${((i + 1) / 12) * 100}%`;
                  return (
                    <g key={i}>
                      <line x1={pos} y1="0" x2={pos} y2="100%" stroke="hsl(120 100% 85% / 0.2)" strokeWidth="0.5" />
                      <line x1="0" y1={pos} x2="100%" y2={pos} stroke="hsl(120 100% 85% / 0.2)" strokeWidth="0.5" />
                    </g>
                  );
                })}
            </g>
          </svg>

          {/* Concentric Circles */}
          {[1, 2, 3].map((r) => (
            <div
              key={r}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-green-500/30"
              style={{
                width: `${r * 33}%`,
                height: `${r * 33}%`,
              }}
            />
          ))}
        </div>
        
        {/* Scan Line */}
        <div className="absolute top-0 left-0 w-full h-full animate-[spin_4s_linear_infinite]">
          <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 via-green-400/20 to-transparent" style={{ transformOrigin: 'bottom left' }} />
        </div>

        {/* Player Position */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))] animate-[ping_1.5s_ease-out_infinite]" />
            <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
        </div>

        {/* Dragon Balls */}
        {dragonBalls && dragonBalls.map((ball, index) => (
          <div key={index} className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out" style={getBallPosition(index)}>
            <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
            <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-amber-500 rounded-full border border-amber-300 shadow-[0_0_10px_theme(colors.amber.400)]" />
          </div>
        ))}

        {/* Inner shadow/glass effect */}
        <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_10px_rgba(0,0,0,0.5)]" />
        <div className="absolute inset-0 rounded-full border-2 border-black/50"/>
      </div>
       <div className="absolute -bottom-2 text-xs font-mono text-zinc-500 hidden sm:block">CAPSULE CORP. OS</div>
       <div className="absolute -top-2 text-xs font-mono text-zinc-500 hidden sm:block">SECTOR SCANNING</div>
    </div>
  );
}
