'use client';

import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';
import type { DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';
import { Button } from './ui/button';
import { Sun, Moon, X, User } from 'lucide-react';
import { DragonBallIcon } from './dragon-ball-icon';

interface TacticalMapProps {
  dragonBalls: DragonBallPlacementOutput;
  playerLocation: { lat: number; lng: number } | null;
  collectionRadius: number;
  collectedBalls: boolean[];
  onClose: () => void;
}

const mapStyles = {
  default: '1d1e2a8f349f50e9',
  night: '24b3b55a8f014b23',
};

export function TacticalMap({ dragonBalls, playerLocation, collectedBalls, onClose }: TacticalMapProps) {
  const [isNightMode, setIsNightMode] = useState(true);
  const [mapId, setMapId] = useState(mapStyles.night);

  useEffect(() => {
    setMapId(isNightMode ? mapStyles.night : mapStyles.default);
  }, [isNightMode]);

  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
      <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center text-white p-8">
        <h2 className="text-2xl font-bold text-destructive mb-4">Google Maps API Key Missing</h2>
        <p className="text-center">
          Please provide a Google Maps API key in your environment variables to use Tactical Vision.
          Create a `.env.local` file and add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_KEY_HERE"`.
        </p>
        <Button onClick={onClose} variant="secondary" className="mt-8">
          Close
        </Button>
      </div>
    );
  }

  const center = playerLocation || { lat: dragonBalls[0].latitude, lng: dragonBalls[0].longitude };

  return (
    <div className="fixed inset-0 bg-black z-50">
      <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
        <Map
          defaultZoom={15}
          center={center}
          mapId={mapId}
          gestureHandling={'greedy'}
          disableDefaultUI={true}
        >
          {playerLocation && (
            <AdvancedMarker position={playerLocation}>
              <div className="relative flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full border-2 border-white shadow-lg">
                <User className="w-5 h-5 text-white" />
                <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping"></div>
              </div>
            </AdvancedMarker>
          )}
          {dragonBalls.map((ball, index) => (
            !collectedBalls[index] && (
              <AdvancedMarker
                key={index}
                position={{ lat: ball.latitude, lng: ball.longitude }}
              >
                <DragonBallIcon starCount={index + 1} isCollected={false} className="w-10 h-10" />
              </AdvancedMarker>
            )
          ))}
        </Map>
      </APIProvider>
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Button onClick={onClose} variant="secondary" className="w-full">
          <X className="mr-2 h-4 w-4" /> Close Map
        </Button>
        <Button onClick={() => setIsNightMode(!isNightMode)} variant="secondary" size="icon" aria-label="Toggle Theme">
          {isNightMode ? <Sun /> : <Moon />}
        </Button>
      </div>
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/70 p-2 rounded-lg text-xs text-center">
            Tactical Vision Activated. Map data &copy; Google.
      </div>
    </div>
  );
}
