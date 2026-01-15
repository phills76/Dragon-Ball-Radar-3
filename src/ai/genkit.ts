
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Réinitialisation à la configuration la plus simple et la plus stable.
// Le problème '404 Not Found' est probablement externe (configuration de l'API Key ou du projet Google Cloud).
// Modèles à essayer si 'gemini-1.5-flash-latest' ne fonctionne pas après vérification de la config Cloud :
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
