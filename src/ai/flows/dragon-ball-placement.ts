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

  Given a satellite range of {{satelliteRangeKm}} kilometers, identify 7 plausible,
  real-world public locations within that range. Return each location as a JSON array
  containing the latitude, longitude, and a descriptive location description.
  The location description should be concise and human-readable, providing enough information
  for a player to understand the general area where the Dragon Ball is located.
  Do not include any personally identifiable information in the location description. Return ONLY valid JSON. The array should contain 7 objects.
  
  Example Output:
  [
    {
      "latitude": 34.0522,
      "longitude": -118.2437,
      "locationDescription": "Griffith Observatory, Los Angeles"
    },
   {
      "latitude": 37.7749,
      "longitude": -122.4194,
      "locationDescription": "Golden Gate Park, San Francisco"
    },
   {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "locationDescription": "Times Square, New York City"
    },
   {
      "latitude": 51.5074,
      "longitude": 0.1278,
      "locationDescription": "Hyde Park, London"
    },
   {
      "latitude": 48.8566,
      "longitude": 2.3522,
      "locationDescription": "Eiffel Tower, Paris"
    },
   {
      "latitude": 35.6895,
      "longitude": 139.6917,
      "locationDescription": "Shibuya Crossing, Tokyo"
    },
   {
      "latitude": -33.8688,
      "longitude": 151.2093,
      "locationDescription": "Sydney Opera House, Sydney"
    }
  ]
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
    return output!;
  }
);

