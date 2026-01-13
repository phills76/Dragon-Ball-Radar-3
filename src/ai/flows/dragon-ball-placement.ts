'use server';

/**
 * @fileOverview This file defines a Genkit flow for placing Dragon Balls in real-world public locations using AI.
 *
 * The flow takes a satellite range as input and returns a list of locations for 7 Dragon Balls.
 * DragonBallPlacementInput: The input type for the dragonBallPlacement function.
 * DragonBallPlacementOutput: The output type for the dragonBallPlacement function.
 * dragonBallPlacement: A function that initiates the Dragon Ball placement process.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DragonBallPlacementInputSchema = z.object({
  satelliteRangeKm: z
    .number()
    .describe('The satellite range in kilometers for placing Dragon Balls.'),
  latitude: z.number().describe('The starting latitude for the search.'),
  longitude: z.number().describe('The starting longitude for the search.'),
});
export type DragonBallPlacementInput = z.infer<typeof DragonBallPlacementInputSchema>;

const DragonBallPlacementOutputSchema = z.array(
  z.object({
    latitude: z.number().describe('The latitude of the Dragon Ball location.'),
    longitude: z.number().describe('The longitude of the Dragon Ball location.'),
    locationDescription: z
      .string()
      .describe('A description of the Dragon Ball location.'),
  })
);
export type DragonBallPlacementOutput = z.infer<typeof DragonBallPlacementOutputSchema>;

export async function dragonBallPlacement(input: DragonBallPlacementInput): Promise<DragonBallPlacementOutput> {
  return dragonBallPlacementFlow(input);
}

const dragonBallPlacementPrompt = ai.definePrompt({
  name: 'dragonBallPlacementPrompt',
  input: {schema: DragonBallPlacementInputSchema},
  output: {schema: DragonBallPlacementOutputSchema},
  prompt: `You are a game master placing 7 Dragon Balls in a real-world environment.

  The player is currently located near latitude {{latitude}} and longitude {{longitude}}.
  Given a satellite range of {{satelliteRangeKm}} kilometers, identify 7 plausible, real-world public locations within that range.
  
  **CRITICAL CONSTRAINTS:**
  1.  All locations MUST be public and easily accessible (e.g., parks, monuments, public squares).
  2.  Locations MUST NOT be in any body of water (rivers, lakes, oceans, etc.).
  3.  Locations MUST NOT be in dangerous places (e.g., highways, private property).

  Return each location as a JSON array containing the latitude, longitude, and a descriptive location name.
  The location description should be concise and human-readable.
  Return ONLY valid JSON. The array must contain exactly 7 objects.
  `,
});

const dragonBallPlacementFlow = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementOutputSchema,
  },
  async input => {
    const {output} = await dragonBallPlacementPrompt(input);
    if (!output || output.length !== 7) {
      throw new Error('AI failed to generate exactly 7 valid locations.');
    }
    return output;
  }
);
