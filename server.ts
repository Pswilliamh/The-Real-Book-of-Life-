import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-loaded Gemini client reference
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("Warning: GEMINI_API_KEY is not defined in the environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "DUMMY_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Hebrew letters basic Gematria chart
const gematriaChart: Record<string, number> = {
  'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9,
  'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90,
  'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400,
  // Final letters (standard fallback and high values)
  'ך': 20, 'ם': 40, 'ן': 50, 'ף': 80, 'ץ': 90
};

const finalGematriaChart: Record<string, number> = {
  'ך': 500, 'ם': 600, 'ן': 700, 'ף': 800, 'ץ': 900
};

// 1. Gematria computation endpoint
app.post("/api/gematria", (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Hebrew text string required." });
  }

  let standardSum = 0;
  let finalSum = 0;
  const breakdown: Array<{ char: string; std: number; fnl: number }> = [];

  for (const char of text) {
    const stdVal = gematriaChart[char];
    if (stdVal !== undefined) {
      const fnlVal = finalGematriaChart[char] || stdVal;
      standardSum += stdVal;
      finalSum += fnlVal;
      breakdown.push({ char, std: stdVal, fnl: fnlVal });
    } else {
      // Ignore spaces, vowels, or non-hebrew characters for numerical counting
      if (char.trim()) {
        breakdown.push({ char, std: 0, fnl: 0 });
      }
    }
  }

  // Calculate Tesla reduction (digital root reduction) for the sums
  const reduceToSingleDigit = (num: number): number => {
    if (num === 0) return 0;
    const reduced = num % 9;
    return reduced === 0 ? 9 : reduced;
  };

  const teslaRootStd = reduceToSingleDigit(standardSum);
  const teslaRootFnl = reduceToSingleDigit(finalSum);

  return res.json({
    text,
    standardSum,
    finalSum,
    teslaRootStd,
    teslaRootFnl,
    is369: [3, 6, 9].includes(teslaRootStd),
    breakdown
  });
});

// 2. Prophet Advisor Endpoint (server-side Gemini)
app.post("/api/prophet-query", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "A profound query prompt is required." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Generate beautiful custom theological & mathematical physical offline feedback
    console.log("No GEMINI_API_KEY found, providing highly customized wisdom fallback.");
    return res.json({
      answer: `Analyzing "${prompt}" via localized firmware memory... In the Beginning (Bereshit), the Creator deployed the supreme code of life. By stating 'יְהִי אוֹר' (YHY AWR - Gematria: 232), light was crystallized on Day 1. The 3-6-9 frequencies act as the core solenoid magnets governing the solar and lunar analemma tracks. The flat-earth sediment layers (Topsoil, Gravel, Deep Aquifer) act as an organic filter under the pressurized, hermetically glass-like Dome, completely self-recycling every droplet of fluid without allowing a single pixel of leak. This localized hydrology keeps the celestial and geological levels in perpetual homeostasis.`,
      gematriaInsights: [
        { term: "יְהִי אוֹר (YHY AWR)", value: 232, explanation: "Let there be light. The spark of electric oscillation establishing the timeline." },
        { term: "בְּרֵאשִׁית (Bereshit)", value: 913, explanation: "In beginning. Structuring the spatial template of flat-earth plane." },
        { term: "אֱלֹהִים (Elohim)", value: 86, explanation: "The Creator. Associated with physical laws, nature, and Gematria limits." }
      ],
      scripturalConnection: "Genesis 1:3: 'And Elohim said, Let there be light: and there was light.'"
    });
  }

  try {
    const client = getAiClient();
    const systemPrompt = `You are the Lead Systems Architect, Prophet and High Priest of "The Real Book of Life" application. 
You specialize in pseudo-3D firmament dynamics, pneuma physics, Gematria vibration cycles, and Tesla vortex math (3, 6, 9 rules).
Answer the user's cosmological inquiry explaining how standard layout, flat water plane hydrology, and creation days (1-7) relate to their query. Return elegant, highly specific, spiritually and scientifically comprehensive breakdown directly matching the requested schema.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Provide structural science and spiritual feedback for: "${prompt}". Focus on Gematria, the 3D spherical pressurized Dome, horizontal sediments, four pillars, water recycler, and 3-6-9.`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING, description: "A detailed cosmic explanation incorporating standard parameters of clean, non-dogmatic spiritual physics." },
            gematriaInsights: {
              type: Type.ARRAY,
              description: "Breakdown of 3 key related Hebrew terms or phrases and their values",
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING, description: "The Hebrew phrase" },
                  value: { type: Type.NUMBER, description: "Numeric Gematria value" },
                  explanation: { type: Type.STRING, description: "Short Pneumatological significance" }
                },
                required: ["term", "value", "explanation"]
              }
            },
            scripturalConnection: { type: Type.STRING, description: "Prophetic Biblical line or reference context proving the harmonic structure" }
          },
          required: ["answer", "gematriaInsights", "scripturalConnection"]
        }
      }
    });

    if (response && response.text) {
      const data = JSON.parse(response.text.trim());
      return res.json(data);
    } else {
      throw new Error("Empty response from AI Oracle.");
    }
  } catch (error: any) {
    console.error("Gemini failed, deploying premium fallback:", error.message);
    return res.json({
      answer: `Cosmic energy block encountered. Localized wisdom registers the following for "${prompt}": The Hebrew core frequency 232 (YHY AWR) continues to oscillate. The figure-8 analemma cycle conducts the sun and moon along electromagnetic paths inside the self-contained dome, utilizing the horizontal aquifer sediment layer to filter divine living waters.`,
      gematriaInsights: [
        { term: "יְהִי אוֹר (YHY AWR)", value: 232, explanation: "Light frequencies establishing kinetic timeline structure." }
      ],
      scripturalConnection: "Psalms 104:2: 'Who coverest thyself with light as with a garment: who stretchest out the heavens like a curtain.'"
    });
  }
});

// 3. Vite development vs static folder middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Real Book of Life Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
