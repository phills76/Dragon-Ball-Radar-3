
'use server';

import { dragonBallPlacement } from '@/ai/flows/dragon-ball-placement';
import type {
  DragonBallPlacementInput,
  DragonBallPlacementOutput,
} from '@/ai/types';


/**
 * MOCK FUNCTION FOR DEVELOPMENT WORKAROUND
 * This function generates fake, plausible Dragon Ball locations when the AI is unavailable
 * or the API key is invalid. It allows the rest of the app to be tested.
 */
function findDragonBalls_mock(input: DragonBallPlacementInput): DragonBallPlacementOutput {
    console.warn("*********************************************************************************");
    console.warn("* AI WORKAROUND ACTIVATED: Using mock data for Dragon Ball locations.             *");
    console.warn("* This is because your GEMINI_API_KEY is invalid or can't access the model.       *");
    console.warn("* Please verify your key at aistudio.google.com to use real AI placement.         *");
    console.warn("*********************************************************************************");
    
    const locations: DragonBallPlacementOutput = [];
    const { center, radiusKm } = input;

    // This is a very rough approximation to convert km to degrees for latitude/longitude
    const radiusInDegrees = radiusKm / 111.32;

    for (let i = 1; i <= 7; i++) {
        // Generate a random point within a circle around the center
        const r = radiusInDegrees * Math.sqrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        
        const lat = center.lat + r * Math.cos(theta);
        // Adjust longitude offset based on latitude
        const lng = center.lng + (r * Math.sin(theta)) / Math.cos(center.lat * Math.PI / 180);

        locations.push({
            name: `Lieu Mystérieux #${i}`,
            lat: lat,
            lng: lng,
        });
    }

    return locations;
}


/**
 * Handles AI-related errors by analyzing the error message and throwing a new,
 * more user-friendly error with actionable advice.
 */
function handleAIError(error: unknown) {
  let errorMessage = "An unknown error occurred while calling the AI.";

  if (error instanceof Error) {
    const originalMessage = error.message.toLowerCase();

    if (originalMessage.includes('api key not valid')) {
       errorMessage = `AI Error: The API key is invalid. Please check your GEMINI_API_KEY environment variable.`;
    } else if (originalMessage.includes('permission denied') || originalMessage.includes('api not enabled')) {
       errorMessage = `AI Error: Permission Denied or API not enabled. It seems the 'Generative Language API' is not enabled.`;
    } else if (originalMessage.includes('billing') || originalMessage.includes('billing account')) {
       errorMessage = `AI Error: Billing issue. Please ensure your project is linked to an active billing account.`;
    } else if (originalMessage.includes('model not found') || originalMessage.includes('not_found')) {
       errorMessage = `AI Error: Model not found. This can mean the model ('gemini-pro') is not available for your API key, or you may have hit the free tier usage limit (e.g., requests per minute). Please go to aistudio.google.com, check your usage limits, and ensure your API key is active and correctly copied into your environment variables.`;
    } else {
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
  
  // If the API key is completely missing, go straight to mock data.
  if (!process.env.GEMINI_API_KEY) {
      return findDragonBalls_mock(input);
  }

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
    // If the API call fails because the model isn't found (the most common API key issue),
    // instead of crashing, we'll use the mock function as a fallback.
    // This unblocks development of the rest of the app.
    if (error instanceof Error && (error.message.toLowerCase().includes('model not found') || error.message.toLowerCase().includes('not_found'))) {
      return findDragonBalls_mock(input);
    }
    
    // For any other type of error, we still want to show the error screen.
    console.error('Original error while searching for Dragon Balls:', error);
    handleAIError(error);
    // This line will not be reached because handleAIError throws, but it's good practice for type safety.
    throw error;
  }
}
