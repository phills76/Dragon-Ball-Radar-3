'use server';

/**
 * @fileOverview Ce fichier est temporairement désactivé pour stabiliser l'application.
 */

import { z } from 'genkit';

// Schemas vides pour maintenir la compatibilité des types
const DragonBallPlacementInputSchema = z.object({});
export type DragonBallPlacementInput = z.infer<typeof DragonBallPlacementInputSchema>;

const DragonBallPlacementOutputSchema = z.array(z.object({}));
export type DragonBallPlacementOutput = z.infer<typeof DragonBallPlacementOutputSchema>;

// Fonction vide pour éviter les erreurs d'importation
export async function dragonBallPlacement(input: DragonBallPlacementInput): Promise<DragonBallPlacementOutput> {
  return [];
}
