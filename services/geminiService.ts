
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, SeoResult, ThumbnailConcept, VideoDetails } from "../types";

// Always initialize directly using process.env.API_KEY as per the strict guidelines.
// Always initialize directly using process.env.API_KEY as per the strict guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); // Corrected to use the exposed env var

export const geminiService = {
  // ... (other methods)

  generateImage: async (prompt: string): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: 'imagen-3.0-generate-001', // Standard Imagen model
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1", // Default to square, can be chaned
          }
        }
      });

      // Find image part in candidates
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return "";
    } catch (error) {
      console.error("Image Generation Error:", error);
      throw error;
    }
  },

  // Retain legacy method name if needed, or point it to the new one
  generateThumbnailImage: async (description: string): Promise<string> => {
    // Specialized prompt for thumbnails
    return geminiService.generateImage(`Create a high quality YouTube thumbnail based on this description: ${description}. No text overlay, just the visual art. 16:9 aspect ratio.`);
  },

  analyzeVideo: async (url: string): Promise<VideoDetails> => {
    try {
      // Using search grounding to find video details
      const prompt = `
        Find details for this YouTube video URL: ${url}.
        Extract the exact video title, the full description, relevant tags, hashtags, and the high-resolution thumbnail URL.
        Return the result strictly in JSON format.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              thumbnailUrl: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "description", "thumbnailUrl", "tags"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      const result = JSON.parse(text) as VideoDetails;

      // MANDATORY: Extract website URLs from groundingChunks when using googleSearch tool
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        result.sources = groundingChunks
          .filter(chunk => chunk.web)
          .map(chunk => ({
            title: chunk.web?.title || 'Source',
            uri: chunk.web?.uri || ''
          }));
      }

      return result;
    } catch (error) {
      console.error("Video Analysis Error:", error);
      throw error;
    }
  },

  chat: async (history: ChatMessage[], message: string): Promise<string> => {
    try {
      const response = await fetch('https://backend.buildpicoapps.com/aero/run/llm-api?pk=v1-Z0FBQUFBQnBYbWUzREgzeG9mcmZQVWtvYkdsT0k2Zk1mZC1mQ0tRRkN3RC1DUkRVOVktc3Fad2p6YjlOZC0yVktOUWY2SE1pLWZJU3lPVmVTWWNnalJzT2IzOWZzZ3ppYkE9PQ==', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: message })
      });

      const data = await response.json();
      if (data.status === 'success') {
        return data.text;
      } else {
        console.error('Chat API Error:', data);
        return "I encountered an error. Please try again.";
      }
    } catch (error) {
      console.error("Chat Request Error:", error);
      return "Connection failed. Please check your internet.";
    }
  }
};
