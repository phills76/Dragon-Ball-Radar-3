'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { Skeleton } from './ui/skeleton';

const TacticalMapContent = dynamic(
  () => import('./tactical-map-content'),
  { 
    ssr: false,
    loading: () => <div className="w-full h-full bg-gray-700 animate-pulse" />
  }
);

interface TacticalMapProps {
    playerLocation: { lat: number, lng: number } | null;
    dragonBalls: any[] | null;
    collectedBalls: boolean[];
    onResetZoom: () => void;
}

export default function TacticalMap(props: TacticalMapProps) {
    const center = useMemo(() => {
        return (props.playerLocation 
            ? [props.playerLocation.lat, props.playerLocation.lng] 
            : (props.dragonBalls && props.dragonBalls.length > 0 ? [props.dragonBalls[0].latitude, props.dragonBalls[0].longitude] : [48.85, 2.35])) as [number, number];
    }, [props.playerLocation, props.dragonBalls]);

    return <TacticalMapContent {...props} center={center} />;
}
