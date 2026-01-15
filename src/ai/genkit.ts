
'use server';
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// This is the most robust way to configure Genkit.
// It specifies the plugin and a specific model to avoid ambiguity.
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  model: googleAI.model('gemini-1.5-flash-latest'),
});
