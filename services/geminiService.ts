
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSmartAssistantResponse = async (query: string, context: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a helpful water tanker coordinator assistant for Raipur City, Chhattisgarh. 
      Context: ${context}
      User Query: ${query}
      
      Provide a brief, clear, and helpful response. If the query is about tanker arrival, use the provided context of Raipur's wards to provide accurate ETA information. Mention specific ward names when relevant.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to the network. Please check the schedule list below for the most accurate info regarding Raipur's water supply.";
  }
};

export const analyzeFeedback = async (feedbacks: any[]) => {
  try {
    const feedbackStr = JSON.stringify(feedbacks);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this collection of water tanker feedback for Raipur's wards: ${feedbackStr}. 
      Identify the top 3 issues and provide a one-sentence summary of overall sentiment.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topIssues: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            summary: { type: Type.STRING },
            sentimentScore: { type: Type.NUMBER, description: "1 to 10 scale" }
          },
          required: ["topIssues", "summary", "sentimentScore"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};
