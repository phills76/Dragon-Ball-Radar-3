
import { z } from 'zod';

// Input schema for Dragon Ball placement
export const DragonBallPlacementInputSchema = z.object({
  center: z.object({
    lat: z.number().describe('The latitude of the center point.'),
    lng: z.number().describe('The longitude of the center point.'),
  }),
  radiusKm: z.number().positive().describe('The search radius in kilometers.'),
});
export type DragonBallPlacementInput = z.infer<
  typeof DragonBallPlacementInputSchema
>;

// Output schema for a single Dragon Ball
export const DragonBallLocationSchema = z.object({
  name: z
    .string()
    .describe(
      'The name of the PUBLICLY ACCESSIBLE place where the Dragon Ball is hidden. Must be a real, verifiable public location like a park, monument, or museum.'
    ),
  lat: z.number().describe('The exact latitude of the location.'),
  lng: z.number().describe('The exact longitude of the location.'),
});

// Output schema for the set of Dragon Balls
// Enforcing exactly 7 elements at the schema level for robustness.
export const DragonBallPlacementOutputSchema = z
  .array(DragonBallLocationSchema)
  .length(7, 'Must return exactly 7 Dragon Balls.');
  
export type DragonBallPlacementOutput = z.infer<
  typeof DragonBallPlacementOutputSchema
>;
