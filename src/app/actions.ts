
'use server';

import { dragonBallPlacement } from '@/ai/flows/dragon-ball-placement';
import type {
  DragonBallPlacementInput,
  DragonBallPlacementOutput,
} from '@/ai/types';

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
    if (!locations || locations.length !== 7) {
      throw new Error('The AI failed to return exactly 7 Dragon Balls.');
    }
    console.log('[AI] Locations found:', locations);
    return locations;
  } catch (error) {
    console.error('Error while searching for Dragon Balls:', error);
    if (error instanceof Error && error.message.includes('404 Not Found')) {
       throw new Error(`AI Error: Model not found. Please check that the Gemini API is enabled in your Google Cloud project, that a billing account is linked, and that your API key has the correct permissions.`);
    } else if (error instanceof Error) {
       throw new Error(`AI Error: ${error.message}`);
    }
    throw new Error('An unknown error occurred while calling the AI.');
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
