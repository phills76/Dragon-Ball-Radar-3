
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Reset to the simplest and most stable configuration.
// The '404 Not Found' issue is likely external (API Key or Google Cloud project configuration).
// We set a stable model name. If this fails, the user must check their cloud config.
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  model: 'gemini-1.5-flash-latest',
});
