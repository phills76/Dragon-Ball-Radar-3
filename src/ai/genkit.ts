
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// The AI configuration is simplified to only include the plugin.
// The model will be specified directly in each prompt for clarity.
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
});
