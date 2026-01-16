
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
    model: 'gemini-pro', // Explicitly define the model here for robustness
    input: {schema: DragonBallPlacementInputSchema},
    output: {schema: DragonBallPlacementOutputSchema},
    prompt: `
    You are a divine game master for the Dragon Ball universe.
    Your mission is to hide 7 Dragon Balls for a real-world treasure hunt.

    The locations must follow these IMPERATIVE rules:
    1. The locations must be within a {{radiusKm}} km radius of the central point (latitude: {{center.lat}}, longitude: {{center.lng}}).
    2. All 7 locations must be PUBLICLY accessible places. Examples: parks, squares, famous monuments, museums, train stations.
    3. All 7 locations must be on SOLID GROUND. Absolutely no locations in or on any body of water (rivers, lakes, ponds, seas, oceans).
    4. Do not choose private properties or dangerous areas (e.g., highways, industrial zones).
    5. The 7 locations must be varied and not clustered together.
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
