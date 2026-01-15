
'use server';
/**
 * This file is part of the Dragon Ball Radar project.
 * It contains the Genkit flow for placing Dragon Balls.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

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

export const DragonBallLocationSchema = z.object({
  name: z
    .string()
    .describe(
      'The name of the public place where the Dragon Ball is hidden (e.g., "Parc Monceau", "Place de la Concorde").'
    ),
  lat: z.number().describe('The exact latitude of the location.'),
  lng: z.number().describe('The exact longitude of the location.'),
});

export const DragonBallPlacementOutputSchema = z.array(DragonBallLocationSchema);

export type DragonBallPlacementOutput = z.infer<
  typeof DragonBallPlacementOutputSchema
>;

const placementPrompt = ai.definePrompt(
  {
    name: 'dragonBallPlacementPrompt',
    input: {schema: DragonBallPlacementInputSchema},
    output: {schema: DragonBallPlacementOutputSchema},
    prompt: `
    You are a divine game master for the Dragon Ball universe.
    Your mission is to hide 7 Dragon Balls for a real-world treasure hunt.

    IMPERATIVE Rules:
    1. Hide exactly 7 Dragon Balls.
    2. The locations must be within a {{radiusKm}} km radius of the central point (latitude: {{center.lat}}, longitude: {{center.lng}}).
    3. ONLY CHOOSE PUBLIC AND EASILY ACCESSIBLE PLACES. Examples: parks, squares, monuments, museums, train stations, etc.
    4. ABSOLUTELY AVOID: private properties, dangerous areas (highways, railway tracks), and any body of water (rivers, lakes, seas, oceans).
    5. Vary the locations, do not put them all in the same place.
  `,
  },
);

const dragonBallPlacementFlow = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementOutputSchema,
  },
  async (input) => {
    const {output} = await placementPrompt(input);
    if (!output || output.length !== 7) {
      throw new Error('The AI failed to return exactly 7 Dragon Balls.');
    }
    return output;
  }
);

export async function dragonBallPlacement(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  return dragonBallPlacementFlow(input);
}
