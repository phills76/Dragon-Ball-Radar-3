
'use client';

import { useState, useTransition, useEffect, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inventory } from './inventory';
import { ShenronSanctuary } from './shenron-sanctuary';
import { ControlPanel } from './control-panel';
import { Radar } from './radar';
import { findDragonBalls } from '@/app/actions';
import type { DragonBallPlacementOutput } from '@/ai/types';
import { DragonBallInfo } from './dragon-ball-info';
import { getDistance } from '@/lib/geolocation';

type PlayerStats = {
  race: string;
  collectRadius: number; // in meters
};

type GeolocationCoords = {
  latitude: number;
  longitude: number;
};

const zoomLevelsConfig: Record<string, number[]> = {
  '1': [1000, 500, 200, 50],
  '10': [10000, 5000, 1000, 200],
  '100': [100000, 50000, 10000, 1000],
  '1000': [1000000, 500000, 100000, 10000],
};

export default function CapsuleOS() {
  const [stats] = useState<PlayerStats>({ race: 'Terrien', collectRadius: 50 });
  const [satelliteRange, setSatelliteRange] = useState<string>('10');
  const [dragonBalls, setDragonBalls] = useState<DragonBallPlacementOutput | null>(null);
  const [collectedBalls, setCollectedBalls] = useState(Array(7).fill(false));
  const [isShenronSanctuaryOpen, setIsShenronSanctuaryOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<GeolocationCoords | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedBallIndex, setSelectedBallIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(0);
  const [mapTheme, setMapTheme] = useState<'light' | 'dark'>('light');

  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const zoomDistances = useMemo(() => zoomLevelsConfig[satelliteRange], [satelliteRange]);
  const isMapView = zoomLevel === zoomDistances.length;
  const currentZoomDistance = zoomDistances[zoomLevel];

  // Set up geolocation tracking
  useEffect(() => {
    let watchId: number | null = null;

    const handleLocationSuccess = (position: GeolocationPosition) => {
      setUserLocation(position.coords);
      setLocationError(null);
    };

    const handleLocationError = (error: GeolocationPositionError) => {
      let message = "Une erreur de géolocalisation est survenue.";
      if (error.code === error.PERMISSION_DENIED) {
        message = "Accès à la localisation refusé.";
        console.log(`Geolocation Info: ${message} (${error.message})`);
      } else if (error.code === error.TIMEOUT) {
        message = "Le service de géolocalisation a mis trop de temps à répondre.";
        console.log(`Geolocation Info: ${message} (${error.message})`);
      } else {
         console.error(`Geolocation error:`, error.message);
      }
      
      setLocationError(message);

      if (!userLocation) {
        setUserLocation({ latitude: 48.8566, longitude: 2.3522 });
        toast({
          variant: "destructive",
          title: "Erreur de localisation",
          description: "Impossible d'obtenir votre position. Le radar utilisera Paris comme point de départ.",
        });
      }
    };
    
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        handleLocationSuccess,
        handleLocationError,
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setLocationError('La géolocalisation n\'est pas supportée.');
       if (!userLocation) {
        setUserLocation({ latitude: 48.8566, longitude: 2.3522 });
        toast({
          variant: "destructive",
          title: "Erreur de compatibilité",
          description: "La géolocalisation n'est pas supportée. Le radar utilisera Paris comme point de départ.",
        });
      }
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [toast, userLocation]);

  // Check for ball collection when user location or dragon balls change
  useEffect(() => {
    if (!userLocation || !dragonBalls) return;

    dragonBalls.forEach((ball, index) => {
      // If the ball is not already collected
      if (!collectedBalls[index]) {
        const distance = getDistance(
          userLocation.latitude,
          userLocation.longitude,
          ball.lat,
          ball.lng
        );

        // Check if the user is within the collection radius
        if (distance <= stats.collectRadius) {
          setCollectedBalls(prev => {
            const newCollected = [...prev];
            newCollected[index] = true;
            return newCollected;
          });
          toast({
            title: "Dragon Ball trouvée !",
            description: `Vous avez collecté la Dragon Ball à ${index + 1} étoile(s) !`,
          });
          // If this was the selected ball, deselect it as it's now collected.
          if(selectedBallIndex === index) {
            setSelectedBallIndex(null);
          }
        }
      }
    });
  }, [userLocation, dragonBalls, collectedBalls, stats.collectRadius, toast, selectedBallIndex]);


  const allBallsCollected = collectedBalls.every(Boolean);

  const handleSearch = () => {
    if (!userLocation) {
      toast({
        variant: 'destructive',
        title: 'Localisation introuvable',
        description: 'Veuillez autoriser la géolocalisation pour lancer un scan.',
      });
      return;
    }

    toast({
      title: 'Scan en cours...',
      description: `Recherche des Dragon Balls dans un rayon de ${satelliteRange} km.`,
    });

    startTransition(async () => {
      try {
        const locations = await findDragonBalls({
          center: { lat: userLocation.latitude, lng: userLocation.longitude },
          radiusKm: parseInt(satelliteRange, 10),
        });

        if (locations && locations.length === 7) {
          setDragonBalls(locations);
          setCollectedBalls(Array(7).fill(false));
          setSelectedBallIndex(null);
          setZoomLevel(0);
          toast({
            title: 'Scan terminé !',
            description: '7 Dragon Balls ont été dispersées. Bonne chance !',
          });
        } else {
          throw new Error('Les données reçues sont incomplètes.');
        }
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Erreur IA',
          description: error instanceof Error ? error.message : "Impossible de placer les Dragon Balls. L'IA est peut-être indisponible.",
        });
      }
    });
  };

  const handleRadarClick = () => {
    if (dragonBalls) {
      setZoomLevel((prev) => (prev + 1) % (zoomDistances.length + 1));
    }
  };

  const handleGoBackToRadar = useCallback(() => {
    setZoomLevel(0);
  }, []);

  const resetGame = () => {
    setIsShenronSanctuaryOpen(false);
    setDragonBalls(null);
    setCollectedBalls(Array(7).fill(false));
    setSelectedBallIndex(null);
    setZoomLevel(0);
    toast({ title: 'Le jeu a été réinitialisé.' });
  };

  const handleRangeChange = (newRange: string) => {
    setSatelliteRange(newRange);
    setZoomLevel(0);
    setDragonBalls(null);
  };

  const handleSelectBall = useCallback((index: number | null) => {
    if (selectedBallIndex === index) {
      setSelectedBallIndex(null);
    } else {
      setSelectedBallIndex(index);
    }
  }, [selectedBallIndex]);

  const handleMapThemeToggle = useCallback(() => {
    setMapTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const selectedBall =
    selectedBallIndex !== null && dragonBalls ? dragonBalls[selectedBallIndex] : null;

  const distanceToBall =
    selectedBall && userLocation
      ? getDistance(
          userLocation.latitude,
          userLocation.longitude,
          selectedBall.lat,
          selectedBall.lng
        )
      : null;
        
  // Filter out collected balls for radar display
  const uncollectedDragonBalls = useMemo(() => {
    return dragonBalls?.map((ball, index) => ({...ball, originalIndex: index}))
                       .filter((_, index) => !collectedBalls[index]) || null;
  }, [dragonBalls, collectedBalls]);

  const uncollectedSelectedBall = useMemo(() => {
    if (selectedBallIndex === null || !dragonBalls) return null;
    if (collectedBalls[selectedBallIndex]) return null; // Don't show info for collected balls
    return dragonBalls[selectedBallIndex];
  }, [selectedBallIndex, dragonBalls, collectedBalls]);
  
  const uncollectedSelectedBallDistance = useMemo(() => {
    if (!uncollectedSelectedBall || !userLocation) return null;
    return getDistance(
      userLocation.latitude,
      userLocation.longitude,
      uncollectedSelectedBall.lat,
      uncollectedSelectedBall.lng
    );
  }, [uncollectedSelectedBall, userLocation]);


  return (
    <>
      <Card className="w-full max-w-4xl bg-background/20 backdrop-blur-sm border-accent/20 text-foreground overflow-hidden shadow-2xl shadow-primary/10 mt-20">
        <CardContent className="flex flex-col items-center gap-8 p-4 sm:p-8 pt-8">
          <Inventory collectedBalls={collectedBalls} />

          <div className="flex flex-col items-center gap-4 w-full">
            <Radar
              isLoading={isPending}
              dragonBalls={dragonBalls}
              collectedBalls={collectedBalls}
              userLocation={userLocation}
              onSelectBall={handleSelectBall}
              selectedBallIndex={selectedBallIndex}
              onRadarClick={handleRadarClick}
              onGoBackToRadar={handleGoBackToRadar}
              zoomDistance={currentZoomDistance}
              isMapView={isMapView}
              mapTheme={mapTheme}
              onMapThemeToggle={handleMapThemeToggle}
            />
            {uncollectedSelectedBall && selectedBallIndex !== null && !isMapView && (
              <DragonBallInfo
                ballNumber={selectedBallIndex + 1}
                locationName={uncollectedSelectedBall.name}
                distance={uncollectedSelectedBallDistance}
              />
            )}
          </div>

          {allBallsCollected && (
            <Button onClick={() => setIsShenronSanctuaryOpen(true)} size="lg" className="mt-4 animate-bounce">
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
          zoomLevel={zoomLevel}
          zoomDistance={currentZoomDistance}
          isMapView={isMapView}
        />
      </div>

      <ShenronSanctuary isOpen={isShenronSanctuaryOpen} onClose={resetGame} />
    </>
  );
}
