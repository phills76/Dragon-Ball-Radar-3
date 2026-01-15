
'use server';

import { dragonBallPlacement } from '@/ai/flows/dragon-ball-placement';
import type { DragonBallPlacementInput, DragonBallPlacementOutput } from '@/ai/types';

/**
 * Calls the AI flow to find and place the Dragon Balls.
 * @param input - The input data containing the center and radius of the search.
 * @returns A promise that resolves with the locations of the Dragon Balls.
 */
export async function findDragonBalls(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  console.log(
    `Searching for Dragon Balls within a ${input.radiusKm}km radius around [${input.center.lat}, ${input.center.lng}]`
  );
  try {
    const locations = await dragonBallPlacement(input);
    console.log('Locations found:', locations);
    return locations;
  } catch (error) {
    console.error('Error while searching for Dragon Balls:', error);
    if (error instanceof Error) {
      throw new Error(`AI Error: ${error.message}`);
    }
    throw new Error('An unknown error occurred while calling the AI.');
  }
}
