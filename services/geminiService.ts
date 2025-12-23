
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Role } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // API key is automatically injected from process.env.API_KEY
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  async *sendMessageStream(message: string, history: { role: string; parts: { text: string }[] }[], systemInstruction: string) {
    try {
      // Using gemini-flash-lite-latest which is highly accessible and fast for basic chat tasks
      const chat = this.ai.chats.create({
        model: 'gemini-flash-lite-latest',
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7, // Slightly lower temperature for more consistent identity answers
        },
        history: history,
      });

      const result = await chat.sendMessageStream({ message });

      for await (const chunk of result) {
        const response = chunk as GenerateContentResponse;
        yield response.text;
      }
    } catch (error: any) {
      console.error("Gemini API Error details:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
