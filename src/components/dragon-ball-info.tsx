'use client';

import { MapPin, Route } from 'lucide-react';
import { DragonBallIcon } from './dragon-ball-icon';

interface DragonBallInfoProps {
  ballNumber: number;
  locationName: string;
  distance: number | null;
}

function formatDistance(distance: number): string {
  if (distance < 1000) {
    return `${Math.round(distance)} m`;
  }
  return `${(distance / 1000).toFixed(1)} km`;
}

export function DragonBallInfo({ ballNumber, locationName, distance }: DragonBallInfoProps) {
  return (
    <div className="relative z-[1100] w-full max-w-sm p-3 mt-[-1rem] bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl animate-in fade-in-50 slide-in-from-bottom-5">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          <DragonBallIcon starCount={ballNumber} isCollected={true} className="w-8 h-8" />
        </div>
        <div className="flex-grow min-w-0">
            <p className="text-sm font-bold text-primary truncate">
                Dragon Ball {ballNumber} étoiles
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{locationName}</span>
            </div>
        </div>
        {distance !== null && (
         <div className="flex-shrink-0 flex flex-col items-end text-right">
            <p className="font-bold text-sm text-foreground">
              {formatDistance(distance)}
            </p>
            <p className="text-xs text-muted-foreground">distance</p>
          </div>
        )}
      </div>
    </div>
  );
}
