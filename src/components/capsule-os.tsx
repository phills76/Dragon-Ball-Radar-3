'use client';

import { useState, useTransition, useEffect, useMemo } from 'react';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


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
  const [scanCenter, setScanCenter] = useState<GeolocationCoords | null>(null);
  const [currentUserLocation, setCurrentUserLocation] = useState<GeolocationCoords | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedBallIndex, setSelectedBallIndex] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(0);
  const [mapTheme, setMapTheme] = useState<'light' | 'dark'>('light');

  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const [isRangeChangeConfirmOpen, setRangeChangeConfirmOpen] = useState(false);
  const [pendingRange, setPendingRange] = useState<string | null>(null);

  const zoomDistances = useMemo(() => zoomLevelsConfig[satelliteRange], [satelliteRange]);
  const isMapView = zoomLevel === zoomDistances.length;
  const currentZoomDistance = zoomDistances[zoomLevel] ?? zoomDistances[zoomDistances.length - 1];

  useEffect(() => {
    let watchId: number | null = null;
    let isMounted = true;

    const handleLocationSuccess = (position: GeolocationPosition) => {
      if(isMounted) {
        setCurrentUserLocation(position.coords);
        setLocationError(null);
      }
    };

    const handleLocationError = (error: GeolocationPositionError) => {
      if(!isMounted) return;
      
      let message = 'Une erreur de géolocalisation est survenue.';
      if (error.code === error.PERMISSION_DENIED) {
        message = 'Accès à la localisation refusé.';
      } else if (error.code === error.TIMEOUT) {
        message = 'Le service de géolocalisation a mis trop de temps à répondre.';
      }
      setLocationError(message);

      if (currentUserLocation === null) {
        setCurrentUserLocation({ latitude: 48.8566, longitude: 2.3522 });
         startTransition(() => {
            toast({
              variant: 'destructive',
              title: 'Erreur de localisation',
              description:
                "Impossible d'obtenir votre position. Le radar utilisera Paris comme point de départ.",
            });
        });
      }
    };

    if (!navigator.geolocation) {
       if (currentUserLocation === null) {
        setLocationError("La géolocalisation n'est pas supportée.");
        setCurrentUserLocation({ latitude: 48.8566, longitude: 2.3522 });
        startTransition(() => {
            toast({
              variant: 'destructive',
              title: 'Erreur de compatibilité',
              description:
                "La géolocalisation n'est pas supportée. Le radar utilisera Paris comme point de départ.",
            });
        });
      }
      return;
    }

    watchId = navigator.geolocation.watchPosition(
      handleLocationSuccess,
      handleLocationError,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => {
      isMounted = false;
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [toast, currentUserLocation]);


  useEffect(() => {
    if (!currentUserLocation || !dragonBalls) return;

    const newCollected = [...collectedBalls];
    let ballCollectedThisCheck = false;

    dragonBalls.forEach((ball, index) => {
      if (!newCollected[index]) {
        const distance = getDistance(
          currentUserLocation.latitude,
          currentUserLocation.longitude,
          ball.lat,
          ball.lng
        );

        if (distance <= stats.collectRadius) {
          newCollected[index] = true;
          ballCollectedThisCheck = true;
          toast({
            title: "Dragon Ball trouvée !",
            description: `Vous avez collecté la Dragon Ball à ${index + 1} étoile(s) !`,
          });
          if(selectedBallIndex === index) {
            setSelectedBallIndex(null);
          }
        }
      }
    });

    if (ballCollectedThisCheck) {
        setCollectedBalls(newCollected);
    }
  }, [currentUserLocation, dragonBalls, collectedBalls, stats.collectRadius, toast, selectedBallIndex]);


  const allBallsCollected = collectedBalls.every(Boolean);

  const handleSearch = () => {
    if (!currentUserLocation) {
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
      setScanCenter(currentUserLocation);
      try {
        const locations = await findDragonBalls({
          center: { lat: currentUserLocation.latitude, lng: currentUserLocation.longitude },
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

  const handleGoBackToRadar = () => {
    setZoomLevel(0);
  };

  const resetGame = () => {
    setIsShenronSanctuaryOpen(false);
    setDragonBalls(null);
    setCollectedBalls(Array(7).fill(false));
    setSelectedBallIndex(null);
    setZoomLevel(0);
    setScanCenter(null);
    toast({ title: 'Le jeu a été réinitialisé.' });
  };
  
  const performRangeChange = (newRange: string) => {
    setSatelliteRange(newRange);
    setZoomLevel(0);
    setDragonBalls(null);
    setCollectedBalls(Array(7).fill(false));
    setSelectedBallIndex(null);
    setScanCenter(null);
  };

  const handleRangeChange = (newRange: string) => {
    if (dragonBalls && newRange !== satelliteRange) {
        setPendingRange(newRange);
        setRangeChangeConfirmOpen(true);
    } else if (!dragonBalls) {
        performRangeChange(newRange);
    }
  };


  const handleSelectBall = (index: number | null) => {
    if (selectedBallIndex === index) {
      setSelectedBallIndex(null);
    } else {
      setSelectedBallIndex(index);
    }
  };

  const handleMapThemeToggle = () => {
    setMapTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const distanceToSelectedBall =
    selectedBallIndex !== null && dragonBalls && currentUserLocation && !collectedBalls[selectedBallIndex]
      ? getDistance(
          currentUserLocation.latitude,
          currentUserLocation.longitude,
          dragonBalls[selectedBallIndex].lat,
          dragonBalls[selectedBallIndex].lng
        )
      : null;
      
  const satelliteRangeInMeters = parseInt(satelliteRange, 10) * 1000;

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
              scanCenter={scanCenter}
              currentUserLocation={currentUserLocation}
              onSelectBall={handleSelectBall}
              selectedBallIndex={selectedBallIndex}
              onRadarClick={handleRadarClick}
              onGoBackToRadar={handleGoBackToRadar}
              zoomDistance={currentZoomDistance}
              satelliteRangeInMeters={satelliteRangeInMeters}
              isMapView={isMapView}
              mapTheme={mapTheme}
              onMapThemeToggle={handleMapThemeToggle}
              distanceToSelectedBall={distanceToSelectedBall}
            />
            {selectedBallIndex !== null && dragonBalls && !collectedBalls[selectedBallIndex] && !isMapView && (
              <DragonBallInfo
                ballNumber={selectedBallIndex + 1}
                locationName={dragonBalls[selectedBallIndex].name}
                distance={distanceToSelectedBall}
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

      <AlertDialog open={isRangeChangeConfirmOpen} onOpenChange={setRangeChangeConfirmOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Changer de portée ?</AlertDialogTitle>
                  <AlertDialogDescription>
                      Si vous changez la portée du satellite, les Dragon Balls actuelles seront perdues et un nouveau balayage sera nécessaire. Êtes-vous sûr de vouloir continuer ?
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => {
                      if (pendingRange) {
                          performRangeChange(pendingRange);
                      }
                  }}>Confirmer</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
