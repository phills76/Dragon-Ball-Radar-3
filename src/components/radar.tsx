'use client';
import { cn } from "@/lib/utils";
import { getDistance } from "@/lib/geolocation";
import dynamic from 'next/dynamic';
import { renderToStaticMarkup } from 'react-dom/server';
import { DivIcon } from 'leaflet';
import { User } from "lucide-react";
import { DragonBallIcon } from './dragon-ball-icon';
import { useEffect } from 'react';

interface RadarProps {
  zoomLevel: number;
  onZoom: () => void;
  isLoading: boolean;
  dragonBalls: any[] | null;
  collectedBalls: boolean[];
  playerLocation: { lat: number, lng: number } | null;
  satelliteRange: number; // in meters
}

const TacticalMapContent = dynamic(() => import('./tactical-map-content'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-green-900 animate-pulse" />,
});


export function Radar({ zoomLevel, onZoom, isLoading, dragonBalls, playerLocation, satelliteRange, collectedBalls }: RadarProps) {
  
  const getZoomConfig = () => {
    if (zoomLevel >= 5) {
        return { scale: 1.8, range: 0, label: "Tactical" };
    }
    const rangeInMeters = satelliteRange / (2 ** zoomLevel);
    
    let label;
    if (rangeInMeters >= 1000) {
        label = `${(rangeInMeters / 1000).toFixed(0)}km`;
    } else {
        label = `${Math.round(rangeInMeters)}m`;
    }
    
    return {
        scale: 1 + (zoomLevel * 0.2),
        range: rangeInMeters,
        label: label,
    };
  };

  const currentZoom = getZoomConfig();
  const displayZoomLevel = zoomLevel < 5 ? zoomLevel + 1 : 5;
  const isTacticalView = zoomLevel === 5;
  
  const radarStyle = {
    '--zoom-scale': currentZoom.scale,
  } as React.CSSProperties;

  const getBallPosition = (ball: any) => {
    if (!playerLocation || currentZoom.range === 0) {
      return { top: '50%', left: '50%', display: 'none' };
    }

    const distance = getDistance(playerLocation.lat, playerLocation.lng, ball.latitude, ball.longitude);
    const bearing = Math.atan2(ball.longitude - playerLocation.lng, ball.latitude - playerLocation.lat);

    const maxDistanceOnRadar = 150; // Max pixels from center
    
    if (distance > currentZoom.range) {
      return { display: 'none' };
    }
    
    const radarDistance = (distance / currentZoom.range) * maxDistanceOnRadar;
    
    const x = radarDistance * Math.sin(bearing);
    const y = -radarDistance * Math.cos(bearing);

    return {
      transform: `translate(${x}px, ${y}px)`,
      display: 'block',
    };
  };

  const center = playerLocation 
    ? [playerLocation.lat, playerLocation.lng] as [number, number]
    : (dragonBalls && dragonBalls.length > 0 ? [dragonBalls[0].latitude, dragonBalls[0].longitude] : [0,0]) as [number, number];


  return (
    <div
      className="relative w-64 h-64 sm:w-80 sm:h-80 bg-zinc-900 rounded-full border-4 border-zinc-700/50 flex items-center justify-center transition-all duration-500 shadow-2xl shadow-zinc-950/50 p-2 cursor-pointer"
      aria-label="Radar, cliquez pour zoomer"
      onClick={!isTacticalView ? onZoom : undefined}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full bg-black/50 backdrop-blur-sm text-white font-mono text-xs px-3 py-1 rounded-full border border-white/20">
        ZOOM: {displayZoomLevel}/5 ({currentZoom.label})
      </div>
      <div 
        className="relative w-full h-full rounded-full overflow-hidden" 
        style={{ background: '#185826' }}
      >
        {isTacticalView && dragonBalls ? (
             <TacticalMapContent 
                 playerLocation={playerLocation}
                 dragonBalls={dragonBalls}
                 collectedBalls={collectedBalls}
                 center={center}
                 onZoom={onZoom}
             />
        ) : (
        <>
            <div 
            className="absolute inset-0 transition-transform duration-500 ease-out"
            style={radarStyle}
            >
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
                    <g key={`grid-${i}`}>
                        <line x1={pos} y1="0" x2={pos} y2="100%" stroke="#AAFFAA" strokeOpacity="0.2" strokeWidth="1" />
                        <line x1="0" y1={pos} x2="100%" y2={pos} stroke="#AAFFAA" strokeOpacity="0.2" strokeWidth="1" />
                    </g>
                    );
                })}
                </g>
            </svg>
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
            
            <div className={cn("absolute top-0 left-0 w-full h-full", isLoading ? "animate-[spin_1s_linear_infinite]" : "animate-[spin_4s_linear_infinite]")}>
            <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 via-green-400/20 to-transparent" style={{ transformOrigin: 'bottom left' }} />
            </div>
            
            {dragonBalls && playerLocation && dragonBalls.map((ball: any, index: number) => (
            !collectedBalls[index] &&
            <div
                key={`ball-indicator-${index}`}
                className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full bg-primary shadow-[0_0_6px_2px_hsl(var(--primary))] transition-transform duration-1000 ease-linear"
                style={getBallPosition(ball)}
            />
            ))}

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))] animate-[ping_1.5s_ease-out_infinite]" />
                <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
            </div>
        </>
        )}
        
        <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_10px_rgba(0,0,0,0.5)] pointer-events-none" />
        <div className="absolute inset-0 rounded-full border-2 border-black/50 pointer-events-none"/>
      </div>
       <div className="absolute -bottom-2 text-xs font-mono text-zinc-500 hidden sm:block">CAPSULE CORP. OS</div>
       <div className="absolute -top-2 text-xs font-mono text-zinc-500 hidden sm:block">SECTOR SCANNING</div>
    </div>
  );
}
