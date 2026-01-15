'use server';

import type { DragonBallPlacementOutput, DragonBallPlacementInput } from "@/ai/flows/dragon-ball-placement";
import { dragonBallPlacement } from "@/ai/flows/dragon-ball-placement";

/**
 * Appelle le flow d'IA pour trouver et placer les Dragon Balls.
 * @param input - Les données d'entrée contenant le centre et le rayon de la recherche.
 * @returns Une promesse qui se résout avec les emplacements des Dragon Balls.
 */
export async function findDragonBalls(input: DragonBallPlacementInput): Promise<DragonBallPlacementOutput> {
  console.log(`Recherche de Dragon Balls dans un rayon de ${input.radiusKm}km autour de [${input.center.lat}, ${input.center.lng}]`);
  try {
    const locations = await dragonBallPlacement(input);
    console.log("Emplacements trouvés:", locations);
    return locations;
  } catch (error) {
    console.error("Erreur lors de la recherche des Dragon Balls:", error);
    // Renvoyer une erreur ou un tableau vide pour que le client puisse gérer l'échec.
    // Lancer une erreur permet au client de l'attraper dans le bloc catch.
    if (error instanceof Error) {
        throw new Error(`AI Error: ${error.message}`);
    }
    throw new Error('Une erreur inconnue est survenue lors de l\'appel à l\'IA.');
  }
}
