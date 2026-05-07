import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

export function getAiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({ apiKey: key });
  }
  return ai;
}

export async function askEnergyQuestion(question: string, contextData: any): Promise<string> {
  const client = getAiClient();
  const prompt = `You are an AI assistant for Surya-Shakti, an app for solar panel owners in India.
Answer the user's question about their energy usage. Keep it concise, helpful, and localized to an Indian context if applicable.

Context Data (Last 30 Days Summary):
${JSON.stringify(contextData, null, 2)}

User Question: ${question}
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "I'm sorry, I couldn't generate an answer at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error: Unable to reach the AI service. Please check your internet connection or API key.";
  }
}
