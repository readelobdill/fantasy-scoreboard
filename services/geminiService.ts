
import { GoogleGenAI, Type } from "@google/genai";
import { CountryMedals, GroundingSource, MedalFetchResult } from "../types";
import { ALL_UNIQUE_COUNTRIES } from "../constants";

const MODEL_NAME = 'gemini-3-flash-preview';

export async function fetchOlympicMedals(): Promise<MedalFetchResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const countriesList = ALL_UNIQUE_COUNTRIES.join(', ');
  
  const prompt = `
    Search for the current medal standings (Gold, Silver, Bronze) for the following countries in the most recent or upcoming Winter Olympics (e.g., Milano Cortina 2026 or Beijing 2022 if current isn't available): ${countriesList}.
    
    IMPORTANT: Identify which specific Olympic event these results are for (e.g. "Beijing 2022 Winter Olympics").
    
    Format the response as a JSON object with two fields:
    1. "eventName": A string naming the specific event found.
    2. "standings": An array of objects with the structure:
    {
      "name": "Country Name",
      "gold": number,
      "silver": number,
      "bronze": number
    }
    
    If a country has no medals, include it with zeros.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    // Extract JSON from the potentially conversational response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    let medalData: CountryMedals[] = [];
    let eventName = "Winter Games Standings";
    
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        medalData = parsed.standings || [];
        eventName = parsed.eventName || eventName;
      } catch (e) {
        console.error("Failed to parse medal JSON", e);
      }
    }

    // Extract sources
    const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title,
        uri: chunk.web?.uri
      }))
      .filter((s: GroundingSource) => s.uri) || [];

    return { data: medalData, sources, eventName };
  } catch (error) {
    console.error("Error fetching olympic medals:", error);
    throw error;
  }
}
