import { GoogleGenAI, Type } from "@google/genai";
import { RhythmPattern } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePattern = async (promptText: string): Promise<RhythmPattern> => {
  const model = "gemini-2.5-flash";

  const response = await ai.models.generateContent({
    model,
    contents: `Generate a drum rhythm pattern based on this request: "${promptText}". 
    The pattern should be a 16-step loop (1 bar of 16th notes).
    Strictly map drum names to these IDs: kick, snare, hihat_closed, hihat_open, tom1, tom2, floor_tom, crash, ride.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          bpm: { type: Type.INTEGER },
          difficulty: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
          description: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                tick: { type: Type.INTEGER, description: "0 to 15" },
                drumId: { type: Type.STRING, enum: ["kick", "snare", "hihat_closed", "hihat_open", "tom1", "tom2", "floor_tom", "crash", "ride"] }
              },
              required: ["tick", "drumId"]
            }
          }
        },
        required: ["name", "bpm", "difficulty", "description", "steps"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as RhythmPattern;
  }
  
  throw new Error("Failed to generate pattern");
};

export const explainDrumConcept = async (concept: string): Promise<string> => {
  const model = "gemini-2.5-flash";
  const response = await ai.models.generateContent({
    model,
    contents: `Explain the function and role of the "${concept}" in a standard drum kit. Keep it concise, engaging, and suitable for a beginner drummer. Maximum 2 paragraphs.`,
  });
  
  return response.text || "Could not retrieve explanation.";
};