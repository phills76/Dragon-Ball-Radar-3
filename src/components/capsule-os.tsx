'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { findDragonBalls } from '@/app/actions';
import type { DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';
import { useToast } from '@/hooks/use-toast';
import { getDistance } from '@/lib/geolocation';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inventory } from './inventory';
import { Stats } from './stats';
import { Radar } from './radar';
import { TacticalMap } from './tactical-map';
import { ShenronSanctuary } from './shenron-sanctuary';
import { MainMenu } from './main-menu';

type PlayerStats = {
  race: string;
  collectRadius: number;
};

export default function CapsuleOS() {
  const [stats] = useState<PlayerStats>({ race: 'Terrien', collectRadius: 50 });
  const [satelliteRange, setSatelliteRange] = useState<string>('10');
  const [zoomLevel, setZoomLevel] = useState(0);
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
        console.error("Geolocation error:", error);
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
      setZoomLevel(0);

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
            description: "Please perform a scan first to find Dragon Balls.",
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

  return (
    <>
      <Card className="w-full max-w-4xl bg-background/70 backdrop-blur-sm border-accent/20 text-foreground overflow-hidden shadow-2xl shadow-primary/10">
        <CardHeader className="relative text-center border-b border-accent/20 pb-4">
          <div className="absolute top-2 right-2">
            <MainMenu />
          </div>
          <CardTitle className="text-4xl font-headline text-primary">Capsule OS</CardTitle>
          <CardDescription className="text-accent">Dragon Ball Radar - Bulma Classic</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8 p-4 sm:p-8">
          <Inventory collectedBalls={collectedBalls} />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full items-start">
            <div className="flex flex-col items-center gap-4 order-2 md:order-1 pt-4">
              <h3 className="font-headline text-lg text-accent">Satellite Range</h3>
              <Select value={satelliteRange} onValueChange={setSatelliteRange} disabled={isPending}>
                <SelectTrigger className="w-[180px] bg-secondary">
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 km</SelectItem>
                  <SelectItem value="10">10 km</SelectItem>
                  <SelectItem value="100">100 km</SelectItem>
                  <SelectItem value="1000">1000 km</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="order-1 md:order-2">
                <Radar 
                  zoomLevel={zoomLevel} 
                  onZoom={handleZoom} 
                  onSearch={handleSearch}
                  isLoading={isPending}
                  dragonBalls={dragonBalls}
                  playerLocation={playerLocation}
                />
            </div>
            
            <div className="flex justify-center order-3 pt-4">
                <Stats race={stats.race} collectRadius={stats.collectRadius} />
            </div>
          </div>

          {allBallsCollected && (
             <Button onClick={handleSummonShenron} size="lg" className="mt-4 animate-bounce">
                Appeler Shenron
             </Button>
          )}
        </CardContent>
      </Card>
      
      {zoomLevel === 5 && dragonBalls && (
         <TacticalMap 
            dragonBalls={dragonBalls}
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
