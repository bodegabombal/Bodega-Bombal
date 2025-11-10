import { GoogleGenAI } from "@google/genai";
import { Wine } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this context, we assume the key is present.
  console.warn("API_KEY for Gemini is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getAIWineSuggestion = async (wines: Wine[], query: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const wineListJSON = JSON.stringify(wines.map(({ id, notes, imageUrl, movementHistory, ...rest }) => rest), null, 2);

    const prompt = `
      Eres un sommelier experto y amigable. Tu tarea es analizar el siguiente inventario de vinos y responder a la solicitud del usuario.

      Aquí está el inventario actual de vinos en formato JSON. Cada vino incluye:
      - \`name\`: Nombre del vino.
      - \`winery\`: Bodega.
      - \`varietal\`: Tipo de uva.
      - \`year\`: Año de cosecha (0 si no es vintage).
      - \`stockBottles\`: La cantidad de botellas en inventario.
      - \`price\`: Precio por botella.
      - \`bottleVolumeML\`: El volumen de una botella en mililitros.
      - \`bottlesPerCase\`: Cuántas botellas vienen en una caja.

      \`\`\`json
      ${wineListJSON}
      \`\`\`

      Solicitud del usuario:
      "${query}"

      Basado en el inventario y la solicitud, proporciona una recomendación clara, concisa y útil.
      - Si el usuario pide una recomendación para una comida o una ocasión, sugiere el vino o los vinos más adecuados del inventario.
      - Si el usuario hace una pregunta sobre el inventario (ej. "¿cuántas cajas de Malbec tengo?", "¿cuál es el vino más caro?"), responde directamente con la información correcta. Para calcular las cajas, usa \`stockBottles\` y \`bottlesPerCase\`. Para el volumen, usa \`stockBottles\` y \`bottleVolumeML\`.
      - Formatea tu respuesta en Markdown para una fácil lectura.
      - Habla en español.
    `;
    
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt
    });

    return response.text;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Lo siento, ha ocurrido un error al contactar al sommelier de IA. Por favor, inténtalo de nuevo más tarde.";
  }
};