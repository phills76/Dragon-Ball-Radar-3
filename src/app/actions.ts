
'use server';

import { dragonBallPlacement } from '@/ai/flows/dragon-ball-placement';
import type {
  DragonBallPlacementInput,
  DragonBallPlacementOutput,
} from '@/ai/types';

/**
 * Handles AI-related errors by analyzing the error message and throwing a new,
 * more user-friendly error with actionable advice.
 * @param error - The original error object.
 */
function handleAIError(error: unknown) {
  let errorMessage = "An unknown error occurred while calling the AI.";

  if (error instanceof Error) {
    const originalMessage = error.message.toLowerCase();

    if (originalMessage.includes('api key not valid')) {
      errorMessage = `AI Error: The API key is invalid. Please check your GEMINI_API_KEY environment variable.`;
    } else if (originalMessage.includes('permission denied') && originalMessage.includes('gemini api')) {
      errorMessage = `AI Error: Permission denied. Please ensure the Gemini API is enabled in your Google Cloud project and the API key has the correct permissions.`;
    } else if (originalMessage.includes('billing') || originalMessage.includes('billing account')) {
       errorMessage = `AI Error: Billing issue. Please ensure your Google Cloud project is linked to an active billing account.`;
    } else if (originalMessage.includes('model is not found')) {
      errorMessage = `AI Error: Model not found. The configured AI model may not be available in your region or for your project.`;
    } else if (originalMessage.includes('404 not found')) {
       errorMessage = `AI Error: Model not found. Please check that the Gemini API is enabled in your Google Cloud project, that a billing account is linked, and that your API key has the correct permissions.`;
    } else {
      // Keep a generic but informative message for other cases
      errorMessage = `AI Error: ${error.message}`;
    }
  }

  console.error('Transformed AI Error:', errorMessage);
  throw new Error(errorMessage);
}


/**
 * Calls the AI flow to find and place the Dragon Balls.
 * @param input - The input data containing the center and radius of the search.
 * @returns A promise that resolves with the locations of the Dragon Balls.
 */
export async function findDragonBalls(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  console.log(
    `[AI] Searching for Dragon Balls within a ${input.radiusKm}km radius around [${input.center.lat}, ${input.center.lng}]`
  );
  try {
    const locations = await dragonBallPlacement(input);
    // The schema now guarantees 7 balls, so no need for a length check here.
    console.log('[AI] Locations found:', locations);
    return locations;
  } catch (error) {
    console.error('Original error while searching for Dragon Balls:', error);
    handleAIError(error);
    // This line will not be reached because handleAIError throws, but it's good practice for type safety.
    throw error;
  }
}
