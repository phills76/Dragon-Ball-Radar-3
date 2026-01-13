'use server';

import { dragonBallPlacement, DragonBallPlacementOutput } from '@/ai/flows/dragon-ball-placement';

export async function findDragonBalls(satelliteRangeKm: number, lat: number, lng: number): Promise<DragonBallPlacementOutput> {
  try {
    const locations = await dragonBallPlacement({ satelliteRangeKm, latitude: lat, longitude: lng });
    return locations;
  } catch (error) {
    console.error('Error placing Dragon Balls:', error);
    // On re-throw l'erreur pour qu'elle soit attrapée par le bloc try/catch dans le composant client
    throw new Error('Failed to place Dragon Balls. The AI may be unavailable.');
  }
}
