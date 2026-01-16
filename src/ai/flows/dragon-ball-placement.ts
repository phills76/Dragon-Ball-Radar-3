
'use server';
/**
 * @fileOverview This flow uses AI to place 7 Dragon Balls in public and accessible locations.
 */

import {ai} from '@/ai/genkit';
import {
  DragonBallPlacementInputSchema,
  DragonBallPlacementOutputSchema,
  type DragonBallPlacementInput,
  type DragonBallPlacementOutput,
} from '@/ai/types';

// The prompt for the AI to return a Zod-validated data structure.
const placementPrompt = ai.definePrompt(
  {
    name: 'dragonBallPlacementPrompt',
    input: {schema: DragonBallPlacementInputSchema},
    output: {schema: DragonBallPlacementOutputSchema},
    prompt: `
    You are a divine game master for the Dragon Ball universe.
    Your mission is to hide 7 Dragon Balls for a real-world treasure hunt.

    IMPERATIVE Rules:
    1. Hide exactly 7 Dragon Balls.
    2. The locations must be within a {{radiusKm}} km radius of the central point (latitude: {{center.lat}}, longitude: {{center.lng}}).
    3. ONLY CHOOSE PUBLIC AND EASILY ACCESSIBLE PLACES. Examples: parks, squares, monuments, museums, train stations, etc.
    4. ABSOLUTELY AVOID: private properties, dangerous areas (highways, railway tracks), and any body of water (rivers, lakes, seas, oceans).
    5. Vary the locations, do not put them all in the same place.
  `,
  },
);

const dragonBallPlacementFlow = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementOutputSchema,
  },
  async (input) => {
    const {output} = await placementPrompt(input);
    // The schema now enforces the length of 7, so this check is redundant but kept as a safeguard.
    if (!output) {
      throw new Error('The AI failed to return a valid output.');
    }
    return output;
  }
);


// The exported function that the app will call
export async function dragonBallPlacement(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  return dragonBallPlacementFlow(input);
}
