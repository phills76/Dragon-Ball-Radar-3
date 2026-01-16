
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
async function findDragonBalls_AI(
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

/**
 * MOCK FUNCTION: Generates fake Dragon Ball locations locally for testing purposes.
 * This function does NOT call any AI or external API.
 * @param input - The input data containing the center and radius of the search.
 * @returns A promise that resolves with the mock locations of the Dragon Balls.
 */
async function findDragonBalls_Mock(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  console.log(
    `[MOCK] Generating 7 Dragon Balls within a ${input.radiusKm}km radius around [${input.center.lat}, ${input.center.lng}]`
  );

  // Simulate a network delay to make the scan feel real
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const locations: DragonBallPlacementOutput = [];
  const earthRadius = 6371; // in km

  for (let i = 0; i < 7; i++) {
    // Generate a random distance and angle
    const randomDistance = Math.sqrt(Math.random()) * input.radiusKm;
    const randomAngle = Math.random() * 2 * Math.PI;

    // Convert distance/angle to latitude/longitude offsets
    const lat1Rad = (input.center.lat * Math.PI) / 180;
    const lng1Rad = (input.center.lng * Math.PI) / 180;

    const lat2Rad = Math.asin(
      Math.sin(lat1Rad) * Math.cos(randomDistance / earthRadius) +
        Math.cos(lat1Rad) *
          Math.sin(randomDistance / earthRadius) *
          Math.cos(randomAngle)
    );

    const lng2Rad =
      lng1Rad +
      Math.atan2(
        Math.sin(randomAngle) *
          Math.sin(randomDistance / earthRadius) *
          Math.cos(lat1Rad),
        Math.cos(randomDistance / earthRadius) - Math.sin(lat1Rad) * Math.sin(lat2Rad)
      );

    const newLat = (lat2Rad * 180) / Math.PI;
    const newLng = (lng2Rad * 180) / Math.PI;

    locations.push({
      name: `Lieu Mystérieux #${i + 1}`,
      lat: newLat,
      lng: newLng,
    });
  }

  console.log('[MOCK] Locations generated:', locations);
  return locations;
}


/**
 * Main dispatcher function.
 * Checks the USE_MOCK_AI environment variable to decide whether to call
 * the real AI or the local mock function.
 */
export async function findDragonBalls(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  if (process.env.USE_MOCK_AI === 'true') {
    return findDragonBalls_Mock(input);
  } else {
    return findDragonBalls_AI(input);
  }
}
