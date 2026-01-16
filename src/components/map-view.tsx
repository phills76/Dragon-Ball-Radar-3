
'use client';

import type { DragonBallPlacementOutput } from "@/ai/types";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet-v4';

interface MapViewProps {
    userLocation: { latitude: number; longitude: number } | null;
    dragonBalls: DragonBallPlacementOutput | null;
    collectedBalls: boolean[];
    mapTheme: 'light' | 'dark';
    onSelectBall: (index: number | null) => void;
    selectedBallIndex: number | null;
    scanCenter: { latitude: number; longitude: number } | null;
    searchRadius: number;
}

const userIcon = new L.DivIcon({
    html: `<div class="relative flex items-center justify-center"><div class="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_8px_#3b82f6] animate-ping"></div><div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-person-standing"><circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/></svg></div></div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});
  
const dragonBallMapIcon = (starCount: number, isSelected: boolean) => new L.DivIcon({
      html: `<div class="relative aspect-square w-8 h-8 transition-all duration-300 ${isSelected ? 'scale-125' : ''}" style="filter: drop-shadow(0 0 5px ${isSelected ? 'hsl(var(--primary))' : 'transparent'});"><svg viewBox="0 0 100 100" class="w-full h-full filter drop-shadow-lg"><defs><radialGradient id="grad-map" cx="30%" cy="30%" r="70%" fx="30%" fy="30%"><stop offset="0%" style="stop-color:hsl(45, 100%, 75%);stop-opacity:1"></stop><stop offset="100%" style="stop-color:hsl(28, 100%, 50%);stop-opacity:1"></stop></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#grad-map)" stroke="#A04000" stroke-width="4"></circle><text x="50" y="65" font-size="50" text-anchor="middle" fill="#E53935" font-family="Orbitron, sans-serif" font-weight="900">${starCount}</text></svg></div>`,
      className: 'bg-transparent border-0',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
});

export function MapView({ userLocation, dragonBalls, collectedBalls, mapTheme, onSelectBall, selectedBallIndex, scanCenter, searchRadius }: MapViewProps) {
    if (!userLocation) return <div className="text-center w-full h-full flex items-center justify-center bg-black rounded-full">En attente du GPS...</div>;

    const lightTileUrl = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    const darkTileUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    const tileUrl = mapTheme === 'dark' ? darkTileUrl : lightTileUrl;

    const primaryColor = 'hsl(var(--primary))'; // HSL for --primary from globals.css

    const circleOptions = {
        color: primaryColor,
        fillColor: primaryColor,
        fillOpacity: 0.1,
        weight: 2,
    };

    return (
        <MapContainer
            center={[userLocation.latitude, userLocation.longitude]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            className="rounded-full"
            zoomControl={false}
            attributionControl={false}
        >
            <TileLayer url={tileUrl} />
            
            <Marker position={[userLocation.latitude, userLocation.longitude]} icon={userIcon}>
                <Popup>Votre position</Popup>
            </Marker>

            {scanCenter && (
                <Circle 
                    center={[scanCenter.latitude, scanCenter.longitude]} 
                    radius={searchRadius} 
                    pathOptions={circleOptions} 
                />
            )}

            {dragonBalls?.map((ball, index) => {
                if (collectedBalls[index]) return null;
                return (
                    <Marker
                        key={index}
                        position={[ball.lat, ball.lng]}
                        icon={dragonBallMapIcon(index + 1, selectedBallIndex === index)}
                        eventHandlers={{
                            click: (e) => {
                                L.DomEvent.stopPropagation(e);
                                onSelectBall(index);
                            },
                        }}
                    >
                    </Marker>
                )
            })}
        </MapContainer>
    );
};
