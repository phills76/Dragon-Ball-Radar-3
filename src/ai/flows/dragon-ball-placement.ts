/**
 * @fileOverview Ce flow utilise l'IA pour placer les 7 Dragon Balls dans des lieux publics et accessibles.
 */
'use server';

import { ai } from '@/ai/genkit';
import {
  DragonBallPlacementInputSchema,
  DragonBallPlacementResultSchema, // Nous utilisons le schéma d'objet pour le prompt
  type DragonBallPlacementInput,
  type DragonBallPlacementOutput, // Le type de sortie final reste un tableau
} from '@/ai/types';

// Le prompt pour l'IA
const placementPrompt = ai.definePrompt({
  name: 'dragonBallPlacementPrompt',
  input: { schema: DragonBallPlacementInputSchema },
  // La sortie attendue est un objet avec une clé "locations"
  output: { schema: DragonBallPlacementResultSchema },
  prompt: `
    Tu es un organisateur de jeu divin pour l'univers Dragon Ball.
    Ta mission est de cacher 7 Dragon Balls pour une chasse au trésor dans le monde réel.

    Règles IMPÉRATIVES :
    1.  Cache exactement 7 Dragon Balls.
    2.  Les emplacements doivent se trouver dans un rayon de {{radiusKm}} km autour du point central (latitude: {{center.lat}}, longitude: {{center.lng}}).
    3.  CHOISIS UNIQUEMENT DES LIEUX PUBLICS ET FACILEMENT ACCESSIBLES. Exemples: parcs, places, monuments, musées, gares, etc.
    4.  ÉVITE ABSOLUMENT : les propriétés privées, les zones dangereuses (autoroutes, voies ferrées), et toute étendue d'eau (rivières, lacs, mers, océans).
    5.  Varie les emplacements, ne les mets pas tous au même endroit.
    6.  Fournis une réponse structurée en JSON. La réponse DOIT être un objet avec une clé "locations" qui est une liste de 7 objets, chacun avec "name", "lat" et "lng".
  `,
});

// Le flow Genkit
const dragonBallPlacementFlow = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementResultSchema,
  },
  async (input) => {
    const { output } = await placementPrompt(input);
    if (!output || !output.locations || output.locations.length !== 7) {
      throw new Error('Génération des emplacements de Dragon Ball a échoué car la réponse de l\'IA était mal formée.');
    }
    return output;
  }
);

// Fonction exportée pour être appelée par les actions serveur
// Elle appelle le flow et retourne uniquement le tableau des emplacements.
export async function dragonBallPlacement(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  const result = await dragonBallPlacementFlow(input);
  return result.locations;
}
