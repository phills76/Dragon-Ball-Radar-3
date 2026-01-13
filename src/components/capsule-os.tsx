'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { findDragonBalls } from '@/app/actions';
import type { DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';
import { useToast } from '@/hooks/use-toast';
import { getDistance } from '@/lib/geolocation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inventory } from './inventory';
import { Radar } from './radar';
import { ShenronSanctuary } from './shenron-sanctuary';
import { ControlPanel } from './control-panel';
import dynamic from 'next/dynamic';

const TacticalMap = dynamic(() => import('./tactical-map').then(mod => mod.TacticalMap), {
  ssr: false,
  loading: () => <p>Loading Map...</p>
});


type PlayerStats = {
  race: string;
  collectRadius: number;
};

const rangeToZoomMap: { [key: string]: number } = {
  "1000": 0,
  "100": 1,
  "10": 2,
  "1": 3,
};

export default function CapsuleOS() {
  const [stats] = useState<PlayerStats>({ race: 'Terrien', collectRadius: 50 });
  const [satelliteRange, setSatelliteRange] = useState<string>('10');
  const [zoomLevel, setZoomLevel] = useState(2);
  const [dragonBalls, setDragonBalls] = useState<DragonBallPlacementOutput | null>(null);
  const [collectedBalls, setCollectedBalls] = useState<boolean[]>(Array(7).fill(false));
  const [playerLocation, setPlayerLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isShenronSanctuaryOpen, setIsShenronSanctuaryOpen] = useState(false);
  
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const allBallsCollected = collectedBalls.every(Boolean);

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setPlayerLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error(`Geolocation error: ${error.message} (code: ${error.code})`);
        if (playerLocation === null) {
          toast({
            variant: 'destructive',
            title: 'Geolocation Error',
            description: 'Could not get your location. Please enable location services.',
          });
        }
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [toast, playerLocation]);

  useEffect(() => {
    if (!playerLocation || !dragonBalls) return;

    const checkCollection = () => {
      const newCollectedStatus = [...collectedBalls];
      let changed = false;
      dragonBalls.forEach((ball, index) => {
        if (!newCollectedStatus[index]) {
          const distance = getDistance(
            playerLocation.lat,
            playerLocation.lng,
            ball.latitude,
            ball.longitude
          );

          if (distance < stats.collectRadius) {
            newCollectedStatus[index] = true;
            changed = true;
            toast({
              title: `Dragon Ball #${index + 1} Found!`,
              description: `You've collected the ${index+1}-star ball!`,
            });
          }
        }
      });
      if (changed) {
        setCollectedBalls(newCollectedStatus);
      }
    };

    const intervalId = setInterval(checkCollection, 3000);
    return () => clearInterval(intervalId);
  }, [playerLocation, dragonBalls, collectedBalls, stats.collectRadius, toast]);
  
  const handleSearch = useCallback(() => {
    startTransition(async () => {
      setDragonBalls(null);
      setCollectedBalls(Array(7).fill(false));
      const newZoomLevel = rangeToZoomMap[satelliteRange] ?? 0;
      setZoomLevel(newZoomLevel);

      const result = await findDragonBalls({ satelliteRangeKm: parseInt(satelliteRange, 10) });
      if (result.success && result.data) {
        setDragonBalls(result.data);
        toast({
          title: "Scan Complete!",
          description: `7 Dragon Balls have been scattered within ${satelliteRange}km.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "AI Error",
          description: result.error,
        });
      }
    });
  }, [satelliteRange, toast]);

  const handleZoom = () => {
    if (!dragonBalls) {
        toast({
            variant: "destructive",
            title: "No Scan Data",
            description: "Please perform a sector scan first to place Dragon Balls.",
        });
        return;
    }
    setZoomLevel((prev) => (prev < 5 ? prev + 1 : 5));
  };

  const handleSummonShenron = () => {
    setIsShenronSanctuaryOpen(true);
  };
  
  const resetGame = () => {
    setIsShenronSanctuaryOpen(false);
    setDragonBalls(null);
    setCollectedBalls(Array(7).fill(false));
    setZoomLevel(0);
    toast({ title: "The hunt begins anew!"});
  }
  
  const handleRangeChange = (newRange: string) => {
    setSatelliteRange(newRange);
    const newZoomLevel = rangeToZoomMap[newRange] ?? 0;
    setZoomLevel(newZoomLevel);
  }

  return (
    <>
      <Card className="w-full max-w-4xl bg-background/20 backdrop-blur-sm border-accent/20 text-foreground overflow-hidden shadow-2xl shadow-primary/10 mt-20">
        <CardContent className="flex flex-col items-center gap-8 p-4 sm:p-8 pt-8">
          <Inventory collectedBalls={collectedBalls} />
          
          <div className="flex flex-col items-center gap-4 w-full">
            <Radar 
              zoomLevel={zoomLevel} 
              onZoom={handleZoom} 
              isLoading={isPending}
              dragonBalls={dragonBalls}
              playerLocation={playerLocation}
            />
          </div>
          
          {allBallsCollected && (
             <Button onClick={handleSummonShenron} size="lg" className="mt-4 animate-bounce">
                Appeler Shenron
             </Button>
          )}
        </CardContent>
      </Card>
      <div className="w-full max-w-4xl mt-4">
        <ControlPanel
            satelliteRange={satelliteRange}
            onRangeChange={handleRangeChange}
            onScan={handleSearch}
            isScanning={isPending}
            collectRadius={stats.collectRadius}
          />
      </div>
      
      {zoomLevel === 5 && dragonBalls && (
         <TacticalMap 
            dragonBalls={dragonBalls ?? []}
            playerLocation={playerLocation}
            collectionRadius={stats.collectRadius}
            collectedBalls={collectedBalls}
            onClose={() => setZoomLevel(0)}
         />
      )}

      <ShenronSanctuary isOpen={isShenronSanctuaryOpen} onClose={resetGame} />
    </>
  );
}
