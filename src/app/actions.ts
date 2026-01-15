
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
    console.error('Detailed error in findDragonBalls:', error);
    
    let detailedMessage = 'An unknown error occurred while calling the AI.';
    if (error instanceof Error) {
        detailedMessage = error.message;
    }

    if (detailedMessage.includes("404 Not Found") || detailedMessage.includes("API key not valid")) {
        throw new Error(`AI Config Error: ${detailedMessage}. Please check that the Gemini API is enabled in your Google Cloud project and that your API key is correct and has no restrictions.`);
    }

    throw new Error(`AI Error: ${detailedMessage}`);
  }
}
