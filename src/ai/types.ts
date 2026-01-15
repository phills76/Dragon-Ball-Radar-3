/**
 * @fileOverview Ce fichier contient les types de données partagés pour les flows d'IA.
 */
import { z } from 'zod';

// Schéma pour les coordonnées géographiques
export const PointSchema = z.object({
  lat: z.number().describe('La latitude du point.'),
  lng: z.number().describe('La longitude du point.'),
});

// Schéma d'entrée pour le placement des Dragon Balls
export const DragonBallPlacementInputSchema = z.object({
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
export const DragonBallLocationSchema = z.object({
  name: z
    .string()
    .describe(
      'Le nom du lieu public où la Dragon Ball est cachée (ex: "Parc Monceau", "Place de la Concorde").'
    ),
  lat: z.number().describe('La latitude exacte du lieu.'),
  lng: z.number().describe('La longitude exacte du lieu.'),
});

// Schéma pour l'objet de résultat contenant le tableau des emplacements
export const DragonBallPlacementResultSchema = z.object({
  locations: z
    .array(DragonBallLocationSchema)
    .describe('Une liste de 7 emplacements de Dragon Ball.'),
});

// Schéma de sortie pour l'ensemble des Dragon Balls (le tableau lui-même)
export const DragonBallPlacementOutputSchema = z.array(DragonBallLocationSchema);
export type DragonBallPlacementOutput = z.infer<
  typeof DragonBallPlacementOutputSchema
>;
