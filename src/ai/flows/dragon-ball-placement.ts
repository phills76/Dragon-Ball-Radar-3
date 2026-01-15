
'use server';
/**
 * @fileOverview This flow uses AI to place 7 Dragon Balls in public and accessible locations.
 */

import {ai} from '@/ai/genkit';
import {
  DragonBallPlacementInputSchema,
  DragonBallPlacementOutputSchema,
} from '@/ai/types';

// The prompt for the AI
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
    6. Provide a structured response in JSON. The response MUST be a list of 7 objects, each with "name", "lat", and "lng".
  `,
  },
);

// The Genkit flow
export const dragonBallPlacement = ai.defineFlow(
  {
    name: 'dragonBallPlacementFlow',
    inputSchema: DragonBallPlacementInputSchema,
    outputSchema: DragonBallPlacementOutputSchema,
  },
  async (input) => {
    const {output} = await placementPrompt(input);
    if (!output || output.length !== 7) {
      throw new Error('Dragon Ball location generation failed because the AI response was malformed.');
    }
    return output;
  }
);
