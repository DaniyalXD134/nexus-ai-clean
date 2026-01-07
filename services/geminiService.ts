
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, SeoResult, ThumbnailConcept, VideoDetails } from "../types";

// Always initialize directly using process.env.API_KEY as per the strict guidelines.
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GOOGLE_GENAI_API_KEY });

export const geminiService = {
  generateSeo: async (topic: string): Promise<SeoResult> => {
    try {
      const prompt = `
        Act as a professional YouTube SEO expert.
        For the video topic: "${topic}", generate high-performing metadata.
        Return the result strictly in JSON format.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Click-worthy, SEO-optimized title" },
              description: { type: Type.STRING, description: "Compelling video description with keywords" },
              tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Comma-separated tags" },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Relevant hashtags" }
            },
            required: ["title", "description", "tags", "hashtags"]
          }
        }
      });

      // Use .text property directly
      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text) as SeoResult;
    } catch (error) {
      console.error("SEO Generation Error:", error);
      throw error;
    }
  },

  generateThumbnailConcepts: async (title: string): Promise<ThumbnailConcept[]> => {
    try {
      const prompt = `
        Act as a professional graphic designer and YouTube strategist.
        Create 3 distinct thumbnail concepts for the video title: "${title}".
        Focus on high CTR, color psychology, and clear composition.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING, description: "Short, punchy text to put on the thumbnail" },
                visualDescription: { type: Type.STRING, description: "Detailed description of the imagery and layout" },
                colorPalette: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of hex codes or color names" },
                composition: { type: Type.STRING, description: "Layout strategy (e.g., Rule of Thirds, Split Screen)" }
              }
            }
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      return JSON.parse(text) as ThumbnailConcept[];
    } catch (error) {
      console.error("Thumbnail Generation Error:", error);
      throw error;
    }
  },

  generateThumbnailImage: async (description: string): Promise<string> => {
    try {
      // Using gemini-2.5-flash-image for image generation as per rules for nano banana series
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `Create a high quality YouTube thumbnail based on this description: ${description}. No text overlay, just the visual art.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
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
      return "";
    }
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
