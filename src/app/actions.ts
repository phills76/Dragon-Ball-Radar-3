
'use server';

// The AI flow is no longer used, we are now generating mock data locally.
// import { dragonBallPlacement } from '@/ai/flows/dragon-ball-placement';
import type {
  DragonBallPlacementInput,
  DragonBallPlacementOutput,
} from '@/ai/types';

/**
 * MOCK FUNCTION: Generates fake Dragon Ball locations locally for testing purposes.
 * This function does NOT call any AI or external API.
 * @param input - The input data containing the center and radius of the search.
 * @returns A promise that resolves with the mock locations of the Dragon Balls.
 */
export async function findDragonBalls(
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
