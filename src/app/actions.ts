'use server';

import { DragonBallPlacementOutput, dragonBallPlacement } from "@/ai/flows/dragon-ball-placement";

export async function findDragonBalls(satelliteRangeKm: number, lat: number, lng: number): Promise<DragonBallPlacementOutput> {
  console.log("Fonction findDragonBalls appelée, mais désactivée pour l'instant.");
  // Retourne un tableau vide pour éviter les erreurs
  return [];
}
