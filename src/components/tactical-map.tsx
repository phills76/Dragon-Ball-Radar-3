'use client';

import { useEffect, useState } from 'react';
import { MapContainer, useMap } from '@react-leaflet/core';
import { TileLayer, Marker } from 'react-leaflet/map';
import { DivIcon } from 'leaflet';
import type { DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';
import { Button } from './ui/button';
import { Sun, Moon, X, User } from 'lucide-react';
import { DragonBallIcon } from './dragon-ball-icon';
import { renderToStaticMarkup } from 'react-dom/server';


interface TacticalMapProps {
  dragonBalls: DragonBallPlacementOutput;
  playerLocation: { lat: number; lng: number } | null;
  collectionRadius: number;
  collectedBalls: boolean[];
  onClose: () => void;
}

const tileLayers = {
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  light: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
};
const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';


const PlayerMarker = ({ position }: { position: L.LatLngExpression }) => {
    const map = useMap();
    
    useEffect(() => {
        map.setView(position, map.getZoom());
    }, [position, map]);

    const iconMarkup = renderToStaticMarkup(
      <div className="relative flex items-center justify-center w-8 h-8">
        <div className="relative flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg">
            <User className="w-5 h-5 text-white" />
            <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping"></div>
        </div>
      </div>
    );
    const customIcon = new DivIcon({
        html: iconMarkup,
        className: 'bg-transparent border-none',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });

    return <Marker position={position} icon={customIcon}></Marker>;
};


const DragonBallMarker = ({ starCount, position }: { starCount: number; position: L.LatLngExpression }) => {
    const iconMarkup = renderToStaticMarkup(
        <DragonBallIcon starCount={starCount} isCollected={true} className="w-10 h-10 drop-shadow-lg" />
    );
    const customIcon = new DivIcon({
        html: iconMarkup,
        className: 'bg-transparent border-none',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
    });

    return <Marker position={position} icon={customIcon} />;
}


export function TacticalMap({ dragonBalls, playerLocation, collectedBalls, onClose }: TacticalMapProps) {
  const [isNightMode, setIsNightMode] = useState(true);
  const [tileUrl, setTileUrl] = useState(tileLayers.dark);

  useEffect(() => {
    setTileUrl(isNightMode ? tileLayers.dark : tileLayers.light);
  }, [isNightMode]);

  // Handle client-side only rendering
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // or a loader
  }
  
  const center = playerLocation 
    ? [playerLocation.lat, playerLocation.lng] as L.LatLngExpression
    : (dragonBalls && dragonBalls.length > 0 ? [dragonBalls[0].latitude, dragonBalls[0].longitude] : [0,0]) as L.LatLngExpression;
    

  return (
    <div className="fixed inset-0 bg-black z-50">
        <MapContainer center={center} zoom={15} scrollWheelZoom={true} style={{ height: "100%", width: "100%", backgroundColor: '#1a1a1a' }} attributionControl={false} zoomControl={false}>
            <TileLayer
                attribution={attribution}
                url={tileUrl}
            />
            
            {playerLocation && <PlayerMarker position={[playerLocation.lat, playerLocation.lng]} />}
            
            {dragonBalls && dragonBalls.map((ball, index) => (
                !collectedBalls[index] && (
                <DragonBallMarker
                    key={index}
                    position={[ball.latitude, ball.longitude]}
                    starCount={index + 1}
                />
                )
            ))}
        </MapContainer>
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-[1000]">
            <Button onClick={onClose} variant="secondary" className="w-full">
            <X className="mr-2 h-4 w-4" /> Close Map
            </Button>
            <Button onClick={() => setIsNightMode(!isNightMode)} variant="secondary" size="icon" aria-label="Toggle Theme">
            {isNightMode ? <Sun /> : <Moon />}
            </Button>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/70 p-2 rounded-lg text-xs text-center z-[1000]">
            Vision Tactique | CARTO & OpenStreetMap
        </div>
    </div>
  );
}
