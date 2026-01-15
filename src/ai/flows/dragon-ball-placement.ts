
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

// The prompt for the AI to return a raw JSON string
const placementPrompt = ai.definePrompt(
  {
    name: 'dragonBallPlacementRawJsonPrompt',
    input: {schema: DragonBallPlacementInputSchema},
    prompt: `
    You are a divine game master for the Dragon Ball universe.
    Your mission is to hide 7 Dragon Balls for a real-world treasure hunt.

    IMPERATIVE Rules:
    1. Hide exactly 7 Dragon Balls.
    2. The locations must be within a {{radiusKm}} km radius of the central point (latitude: {{center.lat}}, longitude: {{center.lng}}).
    3. ONLY CHOOSE PUBLIC AND EASILY ACCESSIBLE PLACES. Examples: parks, squares, monuments, museums, train stations, etc.
    4. ABSOLUTELY AVOID: private properties, dangerous areas (highways, railway tracks), and any body of water (rivers, lakes, seas, oceans).
    5. Vary the locations, do not put them all in the same place.
    6. Your response MUST be ONLY a raw JSON string representing an array of 7 objects. Each object must have "name", "lat", and "lng" properties. DO NOT wrap it in markdown backticks or anything else.
    
    Example of a valid response:
    [{"name":"Eiffel Tower","lat":48.8584,"lng":2.2945},{"name":"Louvre Museum","lat":48.8606,"lng":2.3376}, ...]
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
    const {text} = await placementPrompt(input);
  
    try {
      // Manually parse the JSON string from the AI's response
      const parsedJson = JSON.parse(text);

      // Manually validate the parsed JSON against our Zod schema
      const validatedOutput = DragonBallPlacementOutputSchema.parse(parsedJson);

      if (validatedOutput.length !== 7) {
        throw new Error(`AI returned ${validatedOutput.length} balls instead of 7.`);
      }

      return validatedOutput;
    } catch (error) {
      console.error("Error parsing or validating AI response:", error);
      console.error("Raw AI response text:", text);
      if (error instanceof Error) {
          throw new Error(`The AI returned malformed data. Details: ${error.message}`);
      }
      throw new Error('The AI returned malformed data and it could not be processed.');
    }
  }
);


// The exported function that the app will call
export async function dragonBallPlacement(
  input: DragonBallPlacementInput
): Promise<DragonBallPlacementOutput> {
  return dragonBallPlacementFlow(input);
}
