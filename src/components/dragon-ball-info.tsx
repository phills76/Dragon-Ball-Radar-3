'use client';

import { MapPin, Route } from 'lucide-react';

interface DragonBallInfoProps {
  name: string;
  distance: number | null;
}

function formatDistance(distance: number): string {
  if (distance < 1000) {
    return `${Math.round(distance)} m`;
  }
  return `${(distance / 1000).toFixed(1)} km`;
}

export function DragonBallInfo({ name, distance }: DragonBallInfoProps) {
  return (
    <div className="w-full max-w-sm p-3 mt-[-1rem] bg-black/40 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl animate-in fade-in-50 slide-in-from-bottom-5">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <MapPin className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-grow">
          <p className="text-sm font-bold text-foreground truncate">{name}</p>
          {distance !== null && (
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                {formatDistance(distance)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
