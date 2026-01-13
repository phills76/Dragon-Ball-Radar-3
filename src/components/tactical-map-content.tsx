'use client';

import { useEffect, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet-v4';
import { DivIcon } from 'leaflet';
import { User, Undo2, Sun, Moon } from 'lucide-react';
import { DragonBallIcon } from './dragon-ball-icon';
import { Button } from './ui/button';

interface TacticalMapContentProps {
  playerLocation: { lat: number, lng: number } | null;
  dragonBalls: any[] | null;
  collectedBalls: boolean[];
  center: [number, number];
  onResetZoom: () => void;
}

const MapController = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    const isInitialized = useRef(false);

    useEffect(() => {
        // Only set the view when the map is first initialized
        if (!isInitialized.current && map) {
            map.setView(center, 15);
            isInitialized.current = true;
        }
    }, [center, map]);
    
    return null;
}

export default function TacticalMapContent({ playerLocation, dragonBalls, collectedBalls, center, onResetZoom }: TacticalMapContentProps) {
    const [theme, setTheme] = useState<'dark' | 'light'>('light');

    const playerIconMarkup = renderToStaticMarkup(
      <div className="relative flex items-center justify-center w-8 h-8">
        <div className="relative flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg">
            <User className="w-5 h-5 text-white" />
            <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping"></div>
        </div>
      </div>
    );
    const playerIcon = new DivIcon({
        html: playerIconMarkup,
        className: 'bg-transparent border-none',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
    });

    const createDragonBallIcon = (starCount: number) => {
        const iconMarkup = renderToStaticMarkup(
            <DragonBallIcon starCount={starCount} isCollected={true} className="w-10 h-10 drop-shadow-lg" />
        );
        return new DivIcon({
            html: iconMarkup,
            className: 'bg-transparent border-none',
            iconSize: [40, 40],
            iconAnchor: [20, 20],
        });
    };
    
    const tileLayers = {
        dark: {
            url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        },
        light: {
            url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    }

    const toggleTheme = () => {
        setTheme(current => current === 'dark' ? 'light' : 'dark');
    }

    return (
        <div className="relative w-full h-full">
            <MapContainer center={center} zoom={15} scrollWheelZoom={true} className="w-full h-full" zoomControl={false} attributionControl={false}>
                <MapController center={center} />
                <TileLayer
                    url={tileLayers[theme].url}
                    attribution={tileLayers[theme].attribution}
                />
                {playerLocation && <Marker position={[playerLocation.lat, playerLocation.lng]} icon={playerIcon} />}
                {dragonBalls && dragonBalls.map((ball: any, index: number) => (
                    !collectedBalls[index] && (
                    <Marker
                        key={index}
                        position={[ball.latitude, ball.longitude]}
                        icon={createDragonBallIcon(index + 1)}
                    />
                    )
                ))}
            </MapContainer>
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                <Button onClick={onResetZoom} variant="ghost" size="icon" className="bg-background/50 hover:bg-background/80 rounded-full">
                    <Undo2 className="w-5 h-5" />
                </Button>
                <Button onClick={toggleTheme} variant="ghost" size="icon" className="bg-background/50 hover:bg-background/80 rounded-full">
                    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
            </div>
        </div>
    )
}
