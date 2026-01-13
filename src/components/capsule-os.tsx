'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Inventory } from './inventory';
import { ShenronSanctuary } from './shenron-sanctuary';
import { ControlPanel } from './control-panel';
import { Radar } from './radar';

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

  const allBallsCollected = false; // Désactivé
  const collectedBalls = Array(7).fill(false); // Valeur par défaut
  
  const handleSearch = () => {
    toast({
      title: "Fonctionnalité désactivée",
      description: "Le scan est en cours de reconstruction.",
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
              zoomLevel={0} 
              onZoom={handleZoom} 
              onResetZoom={() => {}}
              isLoading={isPending}
              dragonBalls={null}
              collectedBalls={collectedBalls}
              playerLocation={null}
              satelliteRange={parseInt(satelliteRange, 10) * 1000}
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
