'use server';

/**
 * @fileOverview Ce fichier est intentionnellement vidé.
 * La logique de placement des Dragon Balls sera réimplémentée sur une base stable.
 */

import { z } from 'genkit';

// Schemas et types vides pour éviter les erreurs d'importation dans d'autres fichiers.
const DragonBallPlacementInputSchema = z.object({});
export type DragonBallPlacementInput = z.infer<typeof DragonBallPlacementInputSchema>;

const DragonBallPlacementOutputSchema = z.array(z.object({}));
export type DragonBallPlacementOutput = z.infer<typeof DragonBallPlacementOutputSchema>;

// Fonction vide.
export async function dragonBallPlacement(input: DragonBallPlacementInput): Promise<DragonBallPlacementOutput> {
  console.log("dragonBallPlacement est désactivée pour l'instant.");
  return [];
}
