import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  // Le nom du modèle par défaut pour les appels `ai.generate()`
  model: 'gemini-1.5-flash',
});
