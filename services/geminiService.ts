
import { GoogleGenAI, Type } from "@google/genai";
import { PlantCareInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartPlantCare = async (plantName: string): Promise<PlantCareInfo | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide expert horticultural care advice for a plant named "${plantName}". Include specific watering frequency, sunlight needs, fertilizer schedule, and 3 pro-tips.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            watering: { type: Type.STRING, description: "Frequency and amount of water" },
            sunlight: { type: Type.STRING, description: "Type and duration of sunlight needed" },
            fertilizer: { type: Type.STRING, description: "How often and what type of fertilizer" },
            tips: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "3 expert tips for this specific plant"
            }
          },
          required: ["watering", "sunlight", "fertilizer", "tips"]
        }
      }
    });

    const jsonStr = response.text?.trim();
    if (jsonStr) {
      return JSON.parse(jsonStr) as PlantCareInfo;
    }
    return null;
  } catch (error) {
    console.error("Error fetching Gemini care info:", error);
    return null;
  }
};
