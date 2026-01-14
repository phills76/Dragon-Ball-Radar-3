'use client';

import { cn } from "@/lib/utils";
import { DragonBallIcon } from "./dragon-ball-icon";
import { DragonBallPlacementOutput } from "@/ai/flows/dragon-ball-placement";
import { getDistance } from "@/lib/geolocation";
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import { Circle, MapPin, PersonStanding } from 'lucide-react';
import React from 'react';

// Dynamically import the map components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet-v4').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet-v4').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet-v4').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet-v4').then(mod => mod.Popup), { ssr: false });
const CircleMarker = dynamic(() => import('react-leaflet-v4').then(mod => mod.CircleMarker), { ssr: false });


interface RadarProps {
  isLoading: boolean;
  dragonBalls: DragonBallPlacementOutput | null;
  userLocation: { latitude: number; longitude: number } | null;
  onSelectBall: (index: number) => void;
  selectedBallIndex: number | null;
  onRadarClick: () => void;
  zoomDistance: number; // in meters
  isMapView: boolean;
}

// Calcule l'angle (azimut) entre deux points GPS en degrés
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
  brng = (brng * 180) / Math.PI; // Convertir en degrés
  return (brng + 360) % 360; // Normaliser entre 0 et 360
}

const RadarView = ({ isLoading, dragonBalls, userLocation, onSelectBall, selectedBallIndex, zoomDistance }: Omit<RadarProps, 'onRadarClick' | 'isMapView'> & {zoomDistance: number}) => {
  return (
    <>
      <div 
        className="relative w-full h-full rounded-full overflow-hidden" 
        style={{ background: '#185826' }}
      >
        {/* Grille statique */}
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

        {/* Cercles concentriques */}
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
        
        {/* Scanner rotatif */}
        <div className={cn("absolute top-0 left-0 w-full h-full", isLoading ? "animate-[spin_1s_linear_infinite]" : "animate-[spin_4s_linear_infinite]")}>
           <div className="absolute top-0 left-1/2 w-1/2 h-1/2 bg-gradient-to-bl from-green-400/50 via-green-400/20 to-transparent" style={{ transformOrigin: 'bottom left' }} />
        </div>
        
        {/* Point central (votre position) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))] animate-[ping_1.5s_ease-out_infinite]" />
            <div className="absolute top-0 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
        </div>

        {/* Points des Dragon Balls */}
        {dragonBalls && userLocation && dragonBalls.map((ball, index) => {
          const bearing = calculateBearing(userLocation.latitude, userLocation.longitude, ball.lat, ball.lng);
          const distance = getDistance(userLocation.latitude, userLocation.longitude, ball.lat, ball.lng);
          
          // La distance sur le radar est proportionnelle à la distance réelle / zoom actuel
          const radarDisplayDistance = Math.min(95, (distance / zoomDistance) * 90);
          
          const x = 50 + radarDisplayDistance * 0.5 * Math.sin(bearing * Math.PI / 180);
          const y = 50 - radarDisplayDistance * 0.5 * Math.cos(bearing * Math.PI / 180);
          const isSelected = selectedBallIndex === index;

          // Ne pas afficher si en dehors de la portée du zoom
          if (distance > zoomDistance) {
              return null;
          }

          return (
             <button
              key={index}
              className="absolute w-6 h-6 z-10"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              onClick={(e) => { e.stopPropagation(); onSelectBall(index); }}
              aria-label={`Sélectionner Dragon Ball ${index + 1}`}
            >
              <div className={cn(
                  "relative flex items-center justify-center w-full h-full transition-all duration-200",
                  isSelected && "scale-125"
                )}>
                <div className={cn(
                  "absolute w-4 h-4 bg-primary rounded-full animate-ping opacity-75",
                   isSelected && "w-6 h-6"
                )}></div>
                <DragonBallIcon 
                  starCount={index + 1} 
                  isCollected={true} 
                  className={cn(
                    "w-5 h-5 absolute transition-all duration-200",
                    isSelected && "shadow-lg shadow-primary/50"
                  )}
                />
              </div>
            </button>
          );
        })}
        
        {/* Ombres et bordures finales */}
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

const MapView = ({ userLocation, dragonBalls }: Pick<RadarProps, 'userLocation' | 'dragonBalls'>) => {
  if (!userLocation) return <div className="text-center">En attente des coordonnées GPS...</div>;
  
  // Need to import L here to avoid SSR issues
  const L = require('leaflet');
  
  // Custom user icon
  const userIcon = new L.DivIcon({
      html: `
        <div class="relative flex items-center justify-center">
            <div class="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_8px_#3b82f6] animate-ping"></div>
            <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-person-standing"><circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/></svg>
            </div>
        </div>
      `,
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    
  // Custom dragon ball icon
  const dragonBallMapIcon = (starCount: number) => new L.DivIcon({
        html: `
            <div class="relative aspect-square w-8 h-8 transition-all duration-500">
                <svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-lg">
                    <defs>
                    <radialGradient id="grad-map" cx="30%" cy="30%" r="70%" fx="30%" fy="30%">
                        <stop offset="0%" style="stop-color:hsl(45, 100%, 75%);stop-opacity:1"></stop>
                        <stop offset="100%" style="stop-color:hsl(28, 100%, 50%);stop-opacity:1"></stop>
                    </radialGradient>
                    </defs>
                    <circle cx="50" cy="50" r="48" fill="url(#grad-map)" stroke="#A04000" stroke-width="4"></circle>
                    <text x="50" y="65" font-size="50" text-anchor="middle" fill="#E53935" font-family="Orbitron, sans-serif" font-weight="900">${starCount}</text>
                </svg>
            </div>
        `,
        className: 'bg-transparent border-0',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });


  return (
    <MapContainer center={[userLocation.latitude, userLocation.longitude]} zoom={15} style={{ height: '100%', width: '100%', borderRadius: '1rem', border: '2px solid hsl(var(--primary))' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      
      <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
        <Popup>Votre position</Popup>
      </Marker>

      {dragonBalls?.map((ball, index) => (
        <Marker key={index} position={[ball.lat, ball.lng]} icon={dragonBallMapIcon(index + 1)}>
          <Popup>
            <b>Dragon Ball {index + 1} étoiles</b>
            <br />
            {ball.name}
          </Popup>
        </Marker>
      ))}

    </MapContainer>
  );
};


export function Radar({ isLoading, dragonBalls, userLocation, onSelectBall, selectedBallIndex, onRadarClick, zoomDistance, isMapView }: RadarProps) {
  return (
    <div
      className={cn(
        "relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center transition-all duration-500",
        !isMapView && "bg-zinc-900 rounded-full border-4 border-zinc-700/50 shadow-2xl shadow-zinc-950/50 p-2 cursor-pointer",
        isMapView && "w-full max-w-2xl h-96"
        )}
      aria-label="Radar"
      onClick={!isMapView ? onRadarClick : undefined}
    >
      {isMapView ? (
        <MapView userLocation={userLocation} dragonBalls={dragonBalls} />
      ) : (
        <RadarView 
          isLoading={isLoading}
          dragonBalls={dragonBalls}
          userLocation={userLocation}
          onSelectBall={onSelectBall}
          selectedBallIndex={selectedBallIndex}
          zoomDistance={zoomDistance}
        />
      )}
    </div>
  );
}
