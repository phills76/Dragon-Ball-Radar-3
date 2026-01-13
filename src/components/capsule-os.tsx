'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inventory } from './inventory';
import { ShenronSanctuary } from './shenron-sanctuary';
import { ControlPanel } from './control-panel';
import { Radar } from './radar';
import { findDragonBalls } from '@/app/actions';
import { DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';


type PlayerStats = {
  race: string;
  collectRadius: number;
};

export default function CapsuleOS() {
  const [stats] = useState<PlayerStats>({ race: 'Terrien', collectRadius: 50 });
  const [satelliteRange, setSatelliteRange] = useState<string>('10');
  const [isShenronSanctuaryOpen, setIsShenronSanctuaryOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  // State pour stocker les emplacements des Dragon Balls
  const [dragonBalls, setDragonBalls] = useState<DragonBallPlacementOutput | null>(null);

  // Pour l'instant, on suppose qu'aucune n'est collectée
  const collectedBalls = Array(7).fill(false);
  const allBallsCollected = collectedBalls.every(Boolean);

  const handleSearch = () => {
    startTransition(async () => {
      try {
        const range = parseInt(satelliteRange, 10);
        // Coordonnées de Paris par défaut. Plus tard, nous utiliserons la localisation du joueur.
        const locations = await findDragonBalls(range, 48.8566, 2.3522);
        setDragonBalls(locations);
        toast({
          title: "Scan réussi !",
          description: `${locations.length} Dragon Balls ont été dispersées.`,
        });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Erreur IA",
          description: "Impossible de placer les Dragon Balls. L'IA est peut-être indisponible.",
        });
      }
    });
  };

  const handleZoom = () => {
     toast({
      title: "Fonctionnalité désactivée",
      description: "Le zoom est en cours de reconstruction.",
    });
  };

  const resetGame = () => {
    setIsShenronSanctuaryOpen(false);
    toast({ title: "Le jeu a été réinitialisé."});
  }
  
  const handleRangeChange = (newRange: string) => {
    setSatelliteRange(newRange);
  }

  return (
    <>
      <Card className="w-full max-w-4xl bg-background/20 backdrop-blur-sm border-accent/20 text-foreground overflow-hidden shadow-2xl shadow-primary/10 mt-20">
        <CardContent className="flex flex-col items-center gap-8 p-4 sm:p-8 pt-8">
          <Inventory collectedBalls={collectedBalls} />
          
          <div className="flex flex-col items-center gap-4 w-full">
             <Radar 
              isLoading={isPending}
            />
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
          />
      </div>

      <ShenronSanctuary isOpen={isShenronSanctuaryOpen} onClose={resetGame} />
    </>
  );
}
