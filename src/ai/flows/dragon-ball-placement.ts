/**
 * @fileOverview Ce flow utilise l'IA pour placer les 7 Dragon Balls dans des lieux publics et accessibles.
 */
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schéma pour les coordonnées géographiques
const PointSchema = z.object({
  lat: z.number().describe('La latitude du point.'),
  lng: z.number().describe('La longitude du point.'),
});

// Schéma d'entrée pour le placement des Dragon Balls
const DragonBallPlacementInputSchema = z.object({
  center: PointSchema.describe('Le centre de la zone de recherche.'),
  radiusKm: z
    .number()
    .positive()
    .describe('Le rayon de la zone de recherche en kilomètres.'),
});
export type DragonBallPlacementInput = z.infer<
  typeof DragonBallPlacementInputSchema
>;

// Schéma de sortie pour une seule Dragon Ball
const DragonBallLocationSchema = z.object({
  name: z
    .string()
    .describe(
      'Le nom du lieu public où la Dragon Ball est cachée (ex: "Parc Monceau", "Place de la Concorde").'
    ),
  lat: z.number().describe('La latitude exacte du lieu.'),
  lng: z.number().describe('La longitude exacte du lieu.'),
});

// Schéma de sortie pour l'ensemble des Dragon Balls
const DragonBallPlacementOutputSchema = z.array(DragonBallLocationSchema);
export type DragonBallPlacementOutput = z.infer<
  typeof DragonBallPlacementOutputSchema
>;

// Le prompt pour l'IA
const placementPrompt = ai.definePrompt({
  name: 'dragonBallPlacementPrompt',
  input: { schema: DragonBallPlacementInputSchema },
  output: { schema: DragonBallPlacementOutputSchema },
  prompt: `
    Tu es un organisateur de jeu divin pour l'univers Dragon Ball.
    Ta mission est de cacher 7 Dragon Balls pour une chasse au trésor dans le monde réel.

    Règles IMPÉRATIVES :
    1.  Cache exactement 7 Dragon Balls.
    2.  Les emplacements doivent se trouver dans un rayon de {{radiusKm}} km autour du point central (latitude: {{center.lat}}, longitude: {{center.lng}}).
    3.  CHOISIS UNIQUEMENT DES LIEUX PUBLICS ET FACILEMENT ACCESSIBLES. Exemples: parcs, places, monuments, musées, gares, etc.
    4.  ÉVITE ABSOLUMENT : les propriétés privées, les zones dangereuses (autoroutes, voies ferrées), et toute étendue d'eau (rivières, lacs, mers, océans).
    5.  Varie les emplacements, ne les mets pas tous au même endroit.
    6.  Fournis une réponse structurée en JSON, contenant une liste de 7 objets, chacun avec "name", "lat" et "lng".
  `,
});

// Le flow Genkit
const dragonBallPlacementFlow = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementOutputSchema,
  },
  async (input) => {
    const { output } = await placementPrompt(input);
    if (!output || output.length !== 7) {
      throw new Error('Génération des emplacements de Dragon Ball a échoué.');
    }
    return output;
  }
);

// Fonction exportée pour être appelée par les actions serveur
export async function dragonBallPlacement(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  return await dragonBallPlacementFlow(input);
}
