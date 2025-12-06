import { GoogleGenAI } from "@google/genai";
import { AggregatedData, Creative } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateDataInsight = async (
  data: AggregatedData, 
  clientName: string,
  userQuery?: string
): Promise<string> => {
  if (!apiKey) {
    return "API Key not configured. Unable to generate AI insights.";
  }

  try {
    // Construct a rich context of the data
    const context = `
      Data Context for client "${clientName}":
      - Period: Last 14 Days
      - Total Spend: $${data.totalSpend.toFixed(2)}
      - Total Revenue: $${data.totalRevenue.toFixed(2)}
      - ROAS: ${data.roas.toFixed(2)}x
      - Total Conversions: ${data.totalConversions}
      - Channel Breakdown: ${data.channelBreakdown.map(c => `${c.name}: ${c.value.toFixed(0)}`).join(', ')}
      - Daily Trend Data (Date: Spend, Revenue): ${JSON.stringify(data.dailyTrend.map(d => `${d.date}: $${d.spend}/$${d.revenue}`))}
    `;

    let prompt = "";

    if (userQuery && userQuery.trim().length > 0) {
      // User asked a specific question
      prompt = `
        You are a senior marketing data analyst for EditStudio.
        
        ${context}

        User Question: "${userQuery}"

        Answer the user's question clearly, concisely, and professionally based strictly on the data provided above. 
        If the data does not support an answer, clearly state that. 
        Focus on insights and actionable data points.
        Do not use markdown formatting.
      `;
    } else {
      // Default Summary
      prompt = `
        You are a senior marketing data analyst for EditStudio.
        
        ${context}

        Provide a concise, executive summary (max 3 sentences) highlighting the key performance takeaway and one specific recommendation based on the trends.
        Do not use markdown formatting.
      `;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate insights at this time due to an API error.";
  }
};

export const analyzeCreativePerformance = async (
  creative: Creative
): Promise<string> => {
  if (!apiKey) {
    return "API Key required for analysis.";
  }

  try {
    const prompt = `
      You are an expert Creative Strategist for Performance Marketing.
      Analyze the following ad creative metrics:
      
      Name: ${creative.name}
      Platform: ${creative.platform}
      Format: ${creative.format}
      Spend: $${creative.spend}
      Revenue: $${creative.revenue}
      ROAS: ${creative.roas.toFixed(2)}x
      CTR: ${creative.ctr}%

      Provide a 2-sentence micro-analysis. 
      1. Is this a winner or a loser based on a target ROAS of 2.0 and CTR of 1.0%?
      2. What is one specific action the media buyer should take (e.g., Scale, Kill, Iterate on hook)?
      Do not use markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis unavailable.";
  } catch (error) {
    return "Error generating creative analysis.";
  }
};