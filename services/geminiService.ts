import { GoogleGenAI, Type, Chat } from "@google/genai";
import { CropRecommendation, DiseaseAnalysis, Notification } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to parse JSON from Markdown code blocks often returned by LLMs
 */
const parseJsonFromMarkdown = (text: string) => {
  try {
    // Try direct parse
    return JSON.parse(text);
  } catch (e) {
    // Try extracting from ```json ... ``` or [...]
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1] || jsonMatch[0]);
      } catch (e2) {
        return [];
      }
    }
    return [];
  }
};

/**
 * Creates a persistent chat session for the AgriBot
 */
export const createAgriChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: "You are AgriBot, a helpful, friendly agricultural assistant for farmers. Keep answers concise (under 50 words where possible), practical, and encouraging. Use emojis to make it engaging. Help with crop planning, disease advice, and general farming questions.",
    }
  });
};

/**
 * Crop Planner: Uses Google Search Grounding to find REAL regional crop data.
 */
export const getCropRecommendations = async (
  soil: string,
  location: string,
  season: string,
  size: string
): Promise<CropRecommendation[]> => {
  
  const prompt = `
    I have a farm in India.
    Location: ${location}
    Soil Type: ${soil}
    Season: ${season}
    Farm Size: ${size}

    TASK:
    1. Use Google Search to find the CURRENT agricultural outlook, most profitable crops, and weather forecasts for this specific location in India for the upcoming ${season} season.
    2. Based on the *real search results*, suggest the top 3 most suitable crops.
    3. Ignore outdated data. Focus on current market trends in India (Mandi prices).

    OUTPUT FORMAT:
    Return ONLY a valid JSON array. Do not include markdown formatting like \`\`\`json.
    Structure:
    [
      {
        "cropName": "Name",
        "emoji": "🌾",
        "suitabilityScore": 90,
        "reasoning": "Detailed reason based on search results...",
        "estimatedYield": "X Quintals/Acre",
        "profitPotential": "High/Medium/Low"
      }
    ]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      // Note: We cannot use responseSchema with googleSearch tool, so we rely on prompt engineering and manual parsing.
    },
  });

  if (response.text) {
    // The model might return text + grounding metadata. We need to extract the JSON part.
    return parseJsonFromMarkdown(response.text) as CropRecommendation[];
  }
  return [];
};

/**
 * Crop Doctor: Uses Gemini Multimodal Vision API.
 */
export const analyzePlantDisease = async (base64Image: string): Promise<DiseaseAnalysis | null> => {
  const prompt = `
    [SYSTEM: GEMINI MULTIMODAL VISION API - INDIAN AGRICULTURE FOCUS]
    Analyze this plant image pixel-by-pixel.
    
    1. Identify if there is any disease or pest common in India.
    2. If diseased, provide the name, confidence level (0-100), and a brief description.
    3. Suggest step-by-step treatments using fertilizers/pesticides commonly available in India (e.g., specific brand names or chemical names).
    4. Calculate a recommended dosage for a standard Indian backpack sprayer (15 Liters) or per Acre.
    5. Suggest prevention methods.
    
    Return the result in valid JSON format matching the schema:
    { "diseaseName": "...", "confidence": 0, "description": "...", "treatments": ["..."], "dosage": "...", "prevention": "..." }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      // We can use responseSchema here because we aren't using Search tool for this specific request
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          diseaseName: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          description: { type: Type.STRING },
          treatments: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          dosage: { type: Type.STRING },
          prevention: { type: Type.STRING },
        },
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as DiseaseAnalysis;
  }
  return null;
};

/**
 * General Crop Health Check (Profile Feature)
 */
export const checkCropHealth = async (description: string, base64Image?: string | null) => {
  const parts: any[] = [];
  
  if (base64Image) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image,
      },
    });
  }
  
  const promptText = `
    You are an AI Agronomist for Agri-Nexus.
    User's description: "${description}"
    
    Analyze the crop status for Indian farming conditions.
    Return JSON: { "status": "Healthy" | "Warning" | "Critical", "issue": "...", "advice": "..." }
  `;
  
  parts.push({ text: promptText });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts: parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ["Healthy", "Warning", "Critical"] },
          issue: { type: Type.STRING },
          advice: { type: Type.STRING }
        },
        required: ["status", "issue", "advice"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text);
  }
  return { status: "Warning", issue: "Analysis failed", advice: "Please try again." };
};

/**
 * Market Advisor: Uses REAL-TIME Search Grounding.
 */
export const getMarketAdvice = async (query: string) => {
  // We remove the "Simulated" context and instruct the model to use the tool.
  const systemInstruction = `
    You are an expert Agricultural Market Advisor for Indian Farmers.
    
    CRITICAL INSTRUCTION:
    1. You MUST use the 'googleSearch' tool to find the LATEST, REAL-TIME Mandi prices (APMC), MSP (Minimum Support Price), and market news for the user's query.
    2. Do NOT use outdated knowledge. Always search for today's or this week's data.

    OUTPUT FORMAT:
    If the user asks for prices, rates, or market comparisons, you MUST return a structured JSON array enclosed in a code block like \`\`\`json ... \`\`\`, followed by a brief text summary.

    The JSON objects must have these exact keys:
    - "place": "Mandi or City Name"
    - "date": "Date of price (e.g. 12 Oct)"
    - "price": "Price in ₹/Quintal"
    - "trend": "Change (e.g. +₹50 or Stable)"
    - "advice": "Sell Now or Hold"
    - "prediction": "Short forecast (e.g. Rising next week)"

    Example of expected Output:
    \`\`\`json
    [
      { "place": "Nashik", "date": "Today", "price": "₹2400", "trend": "Rising", "advice": "Hold", "prediction": "Will hit ₹2500" }
    ]
    \`\`\`
    Summary: Prices are up due to rains...
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash", // Search tool is well supported here
    contents: `User Query: ${query}`,
    config: {
      systemInstruction: systemInstruction,
      tools: [{ googleSearch: {} }],
    },
  });

  return {
    text: response.text ?? "I couldn't retrieve market data at this time.",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      uri: chunk.web?.uri || "",
      title: chunk.web?.title || "Source",
    })).filter((s: any) => s.uri) || [],
  };
};

/**
 * Cloud Functions Automation: 
 * Note: For a real app, this would be a backend job. 
 * Here we simulate the logic but could use search to make it dynamic.
 */
export const triggerAutomationEngine = async (): Promise<Notification[]> => {
  // In a real scenario, this fetches data from open APIs. 
  // For the demo, we will use a simpler prompt that simulates "Latest" generic advice.
  const prompt = `
    Generate 2 urgent, realistic agricultural alerts for an Indian farmer in the current season.
    Return JSON array: [{ "title": "...", "message": "...", "type": "weather" | "market" }]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  if (response.text) {
     const raw = JSON.parse(response.text);
     return raw.map((n: any, i: number) => ({
         id: i.toString(),
         time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
         ...n
     }));
  }
  return [];
};