
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Reset to the simplest and most stable configuration.
// The '404 Not Found' issue is likely external (API Key or Google Cloud project configuration).
// Models to try if 'gemini-1.5-flash-latest' fails after checking Cloud config:
// - gemini-1.0-pro
// - gemini-pro
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  model: googleAI.model('gemini-1.5-flash-latest'),
});
