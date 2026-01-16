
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
    } else if (originalMessage.includes('permission denied') || originalMessage.includes('api not enabled')) {
      errorMessage = `AI Error: Permission Denied. It seems the 'Generative Language API' is not enabled for your project. Please enable it in your Google project settings.`;
    } else if (originalMessage.includes('billing') || originalMessage.includes('billing account')) {
       errorMessage = `AI Error: Billing issue. This is a Google Cloud error. Please ensure your project is linked to an active billing account.`;
    } else if (originalMessage.includes('not_found') || originalMessage.includes('model not found') || originalMessage.includes('404 not found')) {
       // This is the most common error for AI Studio keys.
       errorMessage = `AI Error: Model not found. This means the model ('gemini-pro') is not available for your API key. Please go to aistudio.google.com, ensure your API key is active and correctly copied into your environment variables.`;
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
    if (!locations || locations.length !== 7) {
      // This is a fallback, the schema validation should catch this.
      throw new Error("AI did not return exactly 7 locations.");
    }
    console.log('[AI] Locations found:', locations);
    return locations;
  } catch (error) {
    console.error('Original error while searching for Dragon Balls:', error);
    handleAIError(error);
    // This line will not be reached because handleAIError throws, but it's good practice for type safety.
    throw error;
  }
}
