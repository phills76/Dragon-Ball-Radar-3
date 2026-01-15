import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  // Spécifier explicitement le modèle à utiliser pour tous les appels d'IA.
  // Utiliser la méthode `googleAI.model()` est la manière la plus robuste
  // pour s'assurer que le bon modèle est appelé sans ambiguïté.
  model: googleAI.model('gemini-1.5-flash-latest'),
});