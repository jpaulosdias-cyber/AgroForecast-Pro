import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "../types";

export const fetchAgroWeatherData = async (location: string): Promise<WeatherData> => {
  // 1. Busca a chave de forma direta e bruta
  const apiKey = (import.meta as any).env?.VITE_API_KEY || 
                 (window as any).process?.env?.VITE_API_KEY || 
                 "";

  if (!apiKey) {
    throw new Error("Chave API não configurada");
  }

  const genAI = new GoogleGenAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `Gere uma previsão meteorológica agrícola detalhada para a cidade de ${location} para os próximos 15 dias. 
  Retorne EXCLUSIVAMENTE um objeto JSON seguindo exatamente esta estrutura:
  {
    "city": "Nome da Cidade",
    "state": "UF",
    "summary": "Resumo curto",
    "forecast": [
      {
        "date": "YYYY-MM-DD",
        "minTemp": 20,
        "maxTemp": 30,
        "precipitation": 0,
        "probability": 10,
        "condition": "Céu Limpo",
        "description": "Descrição curta",
        "uvIndex": 5,
        "soilMoisture": 60,
        "airHumidityMin": 40,
        "airHumidityMax": 80,
        "moonPhase": "Crescente",
        "windSpeed": 15,
        "periods": { "dawn": "Frio", "morning": "Sol", "afternoon": "Quente", "night": "Fresco" }
      }
    ],
    "insights": [
      { "title": "Dica", "description": "Texto", "severity": "info" }
    ],
    "sources": []
  }`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Limpa o texto caso o Gemini retorne markdown (```json ... ```)
    const cleanJson = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanJson) as WeatherData;
  } catch (error) {
    console.error("Erro na requisição:", error);
    throw error;
  }
};