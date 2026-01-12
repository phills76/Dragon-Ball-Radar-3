'use client';
import { cn } from "@/lib/utils";
import { getDistance } from "@/lib/geolocation";

interface RadarProps {
  zoomLevel: number;
  onZoom: () => void;
  isLoading: boolean;
  dragonBalls: any; 
  playerLocation: any;
}

export function Radar({ zoomLevel, onZoom, isLoading, dragonBalls, playerLocation }: RadarProps) {
  
  const radarStyle = {
    '--zoom-scale': 1 + zoomLevel * 0.15,
  } as React.CSSProperties;

  const getBallPosition = (ball: any) => {
    if (!playerLocation) {
      return { top: '50%', left: '50%', display: 'none' };
    }

    const distance = getDistance(playerLocation.lat, playerLocation.lng, ball.latitude, ball.longitude);
    // Bearing is not used in this simplified version, but could be for directional indicators
    const bearing = Math.atan2(ball.longitude - playerLocation.lng, ball.latitude - playerLocation.lat);

    // This is a simplified mapping. A real radar would need a more complex projection.
    // We'll just show them getting closer to the center.
    const maxDistanceOnRadar = 150; // Max pixels from center
    // Let's say 10km is the max range shown on the radar screen.
    const effectiveDistance = Math.min(distance, 10000); 
    const radarDistance = (effectiveDistance / 10000) * maxDistanceOnRadar;

    const x = radarDistance * Math.sin(bearing);
    const y = -radarDistance * Math.cos(bearing);

    return {
      // The balls move from the edge to the center as the player gets closer
      transform: `translate(${x}px, ${y}px)`,
      display: 'block',
    };
  };


  return (
    <div
      className="relative w-64 h-64 sm:w-80 sm:h-80 bg-zinc-900 rounded-full border-4 border-zinc-700/50 flex items-center justify-center transition-all duration-500 shadow-2xl shadow-zinc-950/50 p-2"
      aria-label="Radar"
      onClick={onZoom}
    >
      <div 
        className="relative w-full h-full rounded-full overflow-hidden" 
        style={{ background: 'radial-gradient(circle, rgba(0, 30, 15, 0.9) 0%, black 70%)' }}
      >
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
              {/* 12x12 Grid Lines */}
              {Array.from({ length: 11 }).map((_, i) => {
                const pos = `${((i + 1) / 12) * 100}%`;
                return (
                  <g key={`grid-${i}`}>
                    {/* Vertical Line */}
                    <line x1={pos} y1="0" x2={pos} y2="100%" stroke="#AAFFAA" strokeOpacity="0.2" strokeWidth="0.5" />
                    {/* Horizontal Line */}
                    <line x1="0" y1={pos} x2="100%" y2={pos} stroke="#AAFFAA" strokeOpacity="0.2" strokeWidth="0.5" />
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
        <div className={cn("absolute top-0 left-0 w-full h-full", isLoading ? "animate-[spin_1s_linear_infinite]" : "animate-[spin_4s_linear_infinite]")}>
          <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 via-green-400/20 to-transparent" style={{ transformOrigin: 'bottom left' }} />
        </div>
        
        {/* Dragon Balls Indicators */}
        {dragonBalls && playerLocation && dragonBalls.map((ball: any, index: number) => (
          <div
            key={`ball-indicator-${index}`}
            className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full bg-primary shadow-[0_0_6px_2px_hsl(var(--primary))] transition-transform duration-1000 ease-linear"
            style={getBallPosition(ball)}
          />
        ))}

        {/* Player Position */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))] animate-[ping_1.5s_ease-out_infinite]" />
            <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
        </div>
        
        {/* Inner shadow/glass effect */}
        <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_10px_rgba(0,0,0,0.5)]" />
        <div className="absolute inset-0 rounded-full border-2 border-black/50"/>
      </div>
       <div className="absolute -bottom-2 text-xs font-mono text-zinc-500 hidden sm:block">CAPSULE CORP. OS</div>
       <div className="absolute -top-2 text-xs font-mono text-zinc-500 hidden sm:block">SECTOR SCANNING</div>
    </div>
  );
}
