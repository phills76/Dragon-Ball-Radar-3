import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  // En ne spécifiant pas de modèle par défaut, Genkit utilisera
  // le modèle de base fourni par le plugin googleAI (gemini-pro),
  // ce qui est plus robuste et évite les erreurs de nom de modèle.
});
