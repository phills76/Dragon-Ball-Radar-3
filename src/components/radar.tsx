
'use client';

import { cn } from "@/lib/utils";
import { DragonBallIcon } from "./dragon-ball-icon";
import type { DragonBallPlacementOutput } from "@/ai/types";
import { getDistance } from "@/lib/geolocation";
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import React from 'react';
import { Sun, Moon, Radar as RadarIcon } from "lucide-react";
import L from 'leaflet';

const MapView = dynamic(
  () => import('./map-view').then(mod => mod.MapView), 
  { 
    ssr: false,
    loading: () => <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-white"><RadarIcon className="w-8 h-8 animate-spin" /></div>
  }
);

interface RadarProps {
  isLoading: boolean;
  dragonBalls: DragonBallPlacementOutput | null;
  collectedBalls: boolean[];
  scanCenter: { latitude: number; longitude: number } | null;
  currentUserLocation: { latitude: number; longitude: number } | null;
  onSelectBall: (index: number | null) => void;
  selectedBallIndex: number | null;
  onRadarClick: () => void;
  onGoBackToRadar: () => void;
  zoomDistance: number;
  satelliteRangeInMeters: number;
  isMapView: boolean;
  mapTheme: 'light' | 'dark';
  onMapThemeToggle: () => void;
}

function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRadians = (deg: number) => deg * (Math.PI / 180);
  const lat1Rad = toRadians(lat1);
  const lon1Rad = toRadians(lon1);
  const lat2Rad = toRadians(lat2);
  const lon2Rad = toRadians(lon2);
  const deltaLon = lon2Rad - lon1Rad;
  const y = Math.sin(deltaLon) * Math.cos(lat2Rad);
  const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLon);
  let brng = Math.atan2(y, x);
  brng = (brng * 180) / Math.PI;
  return (brng + 360) % 360;
}

type RadarViewProps = Pick<RadarProps, 'isLoading' | 'dragonBalls' | 'collectedBalls' | 'scanCenter' | 'currentUserLocation' | 'onSelectBall' | 'selectedBallIndex' | 'zoomDistance'>;

const RadarView = ({ isLoading, dragonBalls, collectedBalls, scanCenter, currentUserLocation, onSelectBall, selectedBallIndex, zoomDistance }: RadarViewProps) => {
  const PlayerDot = () => {
    if (!currentUserLocation || !scanCenter) return null;

    const bearing = calculateBearing(scanCenter.latitude, scanCenter.longitude, currentUserLocation.latitude, currentUserLocation.longitude);
    const distance = getDistance(scanCenter.latitude, scanCenter.longitude, currentUserLocation.latitude, currentUserLocation.longitude);
    const radarDisplayDistance = Math.min(95, (distance / zoomDistance) * 90);
    const x = 50 + radarDisplayDistance * 0.5 * Math.sin(bearing * Math.PI / 180);
    const y = 50 - radarDisplayDistance * 0.5 * Math.cos(bearing * Math.PI / 180);

    if (distance > zoomDistance) return null;

    return (
       <div
        className="absolute w-3 h-3 z-20"
        style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
        aria-label="Votre position"
      >
        <div className="relative flex items-center justify-center w-full h-full">
            <div className="absolute w-full h-full bg-blue-500 rounded-full animate-ping opacity-75 shadow-[0_0_8px_#3b82f6]"></div>
            <div className="w-2/3 h-2/3 bg-blue-400 rounded-full border-2 border-white"></div>
        </div>
      </div>
    );
  };
  
  return (
    <>
      <div 
        className="relative w-full h-full rounded-full overflow-hidden" 
        style={{ background: '#185826' }}
      >
        <svg className="absolute inset-0 w-full h-full" fill="none">
            <defs><clipPath id="circle-clip"><circle cx="50%" cy="50%" r="50%" /></clipPath></defs>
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
            style={{ width: `${r * 33}%`, height: `${r * 33}%` }}
            />
        ))}
        
        <div className={cn("absolute top-0 left-0 w-full h-full", isLoading ? "animate-[spin_1s_linear_infinite]" : "animate-[spin_4s_linear_infinite]")}>
           <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 via-green-400/20 to-transparent" style={{ transformOrigin: 'bottom left' }} />
        </div>
        
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))] animate-[ping_1.5s_ease-out_infinite]" />
            <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
        </div>
        
        <PlayerDot />

        {dragonBalls && scanCenter && dragonBalls.map((ball, index) => {
          if (collectedBalls[index]) return null;

          const bearing = calculateBearing(scanCenter.latitude, scanCenter.longitude, ball.lat, ball.lng);
          const distance = getDistance(scanCenter.latitude, scanCenter.longitude, ball.lat, ball.lng);
          const radarDisplayDistance = Math.min(95, (distance / zoomDistance) * 90);
          const x = 50 + radarDisplayDistance * 0.5 * Math.sin(bearing * Math.PI / 180);
          const y = 50 - radarDisplayDistance * 0.5 * Math.cos(bearing * Math.PI / 180);
          const isSelected = selectedBallIndex === index;

          if (distance > zoomDistance) return null;

          return (
             <button
              key={index}
              className="absolute w-6 h-6 z-10"
              style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)' }}
              onClick={(e) => { e.stopPropagation(); onSelectBall(index); }}
              aria-label={`Sélectionner Dragon Ball ${index + 1}`}
            >
              <div className={cn("relative flex items-center justify-center w-full h-full transition-all duration-200", isSelected && "scale-125")}>
                <div className={cn("absolute w-4 h-4 bg-primary rounded-full animate-ping opacity-75", isSelected && "w-6 h-6")}></div>
                <DragonBallIcon starCount={index + 1} isCollected={true} className={cn("w-5 h-5 absolute transition-all duration-200", isSelected && "shadow-lg shadow-primary/50")} />
              </div>
            </button>
          );
        })}
        
        <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_10px_rgba(0,0,0,0.5)] pointer-events-none" />
        <div className="absolute inset-0 rounded-full border-2 border-black/50 pointer-events-none"/>
      </div>
       <div className="absolute -bottom-2 text-xs font-mono text-zinc-500 hidden sm:block">CAPSULE CORP. OS</div>
       <div className="absolute -top-2 text-xs font-mono text-zinc-500 hidden sm:block">
         PORTÉE: {zoomDistance < 1000 ? `${zoomDistance}m` : `${zoomDistance/1000}km`}
       </div>
    </>
  )
}

export function Radar({ isLoading, dragonBalls, collectedBalls, scanCenter, currentUserLocation, onSelectBall, selectedBallIndex, onRadarClick, onGoBackToRadar, zoomDistance, satelliteRangeInMeters, isMapView, mapTheme, onMapThemeToggle }: RadarProps) {
  return (
    <div
      className={cn(
        "relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center transition-all duration-500",
        "bg-zinc-900 rounded-full border-4 border-zinc-700/50 shadow-2xl shadow-zinc-950/50 p-2",
        !isMapView && dragonBalls && "cursor-pointer"
      )}
      aria-label="Radar"
      onClick={!isMapView ? onRadarClick : undefined}
    >
      {isMapView ? (
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-primary">
            <MapView 
              userLocation={currentUserLocation} 
              dragonBalls={dragonBalls} 
              collectedBalls={collectedBalls} 
              mapTheme={mapTheme}
              onSelectBall={onSelectBall}
              selectedBallIndex={selectedBallIndex}
              scanCenter={scanCenter}
              searchRadius={satelliteRangeInMeters}
            />
        </div>
      ) : (
        <RadarView 
          isLoading={isLoading}
          dragonBalls={dragonBalls}
          collectedBalls={collectedBalls}
          scanCenter={scanCenter}
          currentUserLocation={currentUserLocation}
          onSelectBall={onSelectBall}
          selectedBallIndex={selectedBallIndex}
          zoomDistance={zoomDistance}
        />
      )}
       {isMapView && (
        <>
          <button
            onClick={(e) => {
                e.stopPropagation();
                onGoBackToRadar();
            }}
            className="absolute top-4 left-4 z-[1000] w-8 h-8 rounded-full bg-background/50 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center transition-colors hover:bg-background/80"
            aria-label="Retour au radar"
          >
            <RadarIcon className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
                e.stopPropagation();
                onMapThemeToggle();
            }}
            className="absolute top-4 right-4 z-[1000] w-8 h-8 rounded-full bg-background/50 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center transition-colors hover:bg-background/80"
            aria-label="Changer le thème de la carte"
          >
            {mapTheme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </>
      )}
    </div>
  );
}
