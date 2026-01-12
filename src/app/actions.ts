'use server';

import { dragonBallPlacement, type DragonBallPlacementInput } from '@/ai/flows/dragon-ball-placement';

export async function findDragonBalls(input: DragonBallPlacementInput) {
  try {
    const locations = await dragonBallPlacement(input);
    if (locations.length !== 7) {
       return { success: false, error: 'AI failed to return 7 locations. Please try again.' };
    }
    return { success: true, data: locations };
  } catch (error) {
    console.error('Error finding Dragon Balls:', error);
    return { success: false, error: 'Failed to place Dragon Balls. The AI may be unavailable.' };
  }
}
