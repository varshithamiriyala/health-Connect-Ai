import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase request body sizes for base64 image uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Initialize the secure server-side Gemini client
const geminiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;

if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// --------------------------------------------------------
// SECURE GEMINI PROXIES WITH RICH JSON SCHEMAS
// --------------------------------------------------------

// Endpoint 1: Symptom Checker
app.post("/api/gemini/symptoms", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in environment secrets." });
  }

  const { symptoms, selectedChips } = req.body;
  if (!symptoms && (!selectedChips || selectedChips.length === 0)) {
    return res.status(400).json({ error: "Symptoms or chips are required." });
  }

  const prompt = `Analyze these symptoms:
User symptoms input: "${symptoms || ""}"
Selected symptom chips: [${(selectedChips || []).join(", ")}]

Provide potential diseases/conditions, recommended precautions, and the ideal medical specialist to consult.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert AI medical consultant assistant. Analyze user symptoms and return structured diagnosis feedback. Include a clear medical disclaimer that this is for informational purposes only. Do not prescribe specialized prescription medicines, only suggest general over-the-counter or comfort measures for informational purposes.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["diseaseSuggestions", "urgencyLevel", "recommendedSpecialist", "advice", "disclaimer"],
          properties: {
            diseaseSuggestions: {
              type: Type.ARRAY,
              description: "List of possible diseases or conditions matching the symptoms",
              items: {
                type: Type.OBJECT,
                required: ["name", "likelihood", "description", "precautions", "suggestedComfortMeasures"],
                properties: {
                  name: { type: Type.STRING, description: "Name of the condition" },
                  likelihood: { type: Type.STRING, description: "Likelihood, e.g., Low, Medium, High" },
                  description: { type: Type.STRING, description: "Brief description of the condition and why it matches" },
                  precautions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "What the user should do immediately to stay safe"
                  },
                  suggestedComfortMeasures: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "General non-prescription comfort measures or home remedies (informational only)"
                  }
                }
              }
            },
            urgencyLevel: {
              type: Type.STRING,
              description: "Urgency level: Low (Monitor), Medium (Consult doctor), High (Seek Immediate Emergency Care)"
            },
            recommendedSpecialist: {
              type: Type.STRING,
              description: "The medical specialty the user should consult (e.g., Cardiologist, Dermatologist, Pediatrician)"
            },
            advice: {
              type: Type.STRING,
              description: "General compassionate medical advice or instructions on when to go to an ER"
            },
            disclaimer: {
              type: Type.STRING,
              description: "Standard medical liability disclaimer highlighting this is AI info, not a doctor"
            }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Symptom analyzer API error:", error);
    res.status(500).json({ error: error.message || "An error occurred analyzing symptoms." });
  }
});

// Endpoint 2: Report Scanner / OCR Explainer
app.post("/api/gemini/scan-report", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in environment secrets." });
  }

  const { imageBase64, mimeType } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required." });
  }

  const prompt = `Read and analyze this medical lab report / blood test / prescription image.
Identify values that are out of bounds, translate medical jargon into simple terms, highlight abnormal values, and recommend proper follow-ups.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: imageBase64
          }
        },
        { text: prompt }
      ],
      config: {
        systemInstruction: `You are an expert lab diagnostics analyzer. Read raw metrics, extract values, find normal ranges, flags, and explain any abnormalities in patient-friendly terms. Suggest next actions and which specialist to book. Include a firm medical disclaimer that the user must verify with a professional doctor.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["patientName", "summary", "parameters", "abnormalFindingsHighlight", "recommendedSpecialist", "precautions", "disclaimer"],
          properties: {
            patientName: { type: Type.STRING, description: "Patient name or 'Unknown' if not visible" },
            summary: { type: Type.STRING, description: "Overall summary of the lab report or test results" },
            parameters: {
              type: Type.ARRAY,
              description: "Extracted test parameters and values",
              items: {
                type: Type.OBJECT,
                required: ["name", "value", "referenceRange", "status", "explanation"],
                properties: {
                  name: { type: Type.STRING, description: "Name of test metric (e.g., Hemoglobin, WBC count)" },
                  value: { type: Type.STRING, description: "Observed value with units" },
                  referenceRange: { type: Type.STRING, description: "Normal reference range" },
                  status: { type: Type.STRING, description: "Normal, Abnormal-High, or Abnormal-Low" },
                  explanation: { type: Type.STRING, description: "Simple terms explaining what this metric signifies" }
                }
              }
            },
            abnormalFindingsHighlight: {
              type: Type.STRING,
              description: "Clear highlight of elements that need direct attention"
            },
            recommendedSpecialist: {
              type: Type.STRING,
              description: "Specialist to seek out (e.g., Endocrinologist, Hematologist)"
            },
            precautions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Immediate safety guidance or diet changes while waiting for appointment"
            },
            disclaimer: {
              type: Type.STRING,
              description: "Liability disclaimer"
            }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Report scanner API error:", error);
    res.status(500).json({ error: error.message || "An error occurred scanning the medical report." });
  }
});

// Endpoint 3: Diet Planner
app.post("/api/gemini/diet", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in environment secrets." });
  }

  const { condition, weightGoal, extraNotes } = req.body;

  const prompt = `Generate a personalized therapeutic diet recommendation for:
Condition/Profile: "${condition || "General Well-being"}"
Weight Goal: "${weightGoal || "Maintain Weight"}"
Additional user context: "${extraNotes || "None"}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert clinical dietitian. Create customized meal plans and clinical dietary guidance based on specific health disorders like Diabetes, Hypertension (Blood Pressure), High Cholesterol, Pregnancy, Kidney Disease, or Weight Goals. Provide specific values and a structured, safe menu.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["calories", "waterIntakeLiters", "foodsToEat", "foodsToAvoid", "mealPlan", "lifestyleAdvice", "disclaimer"],
          properties: {
            calories: { type: Type.NUMBER, description: "Daily caloric estimation target" },
            waterIntakeLiters: { type: Type.NUMBER, description: "Daily recommended water intake in Liters" },
            foodsToEat: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Highly beneficial ingredients or foods to include"
            },
            foodsToAvoid: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Harmful ingredients or foods to strictly avoid"
            },
            mealPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["mealTime", "description", "benefit"],
                properties: {
                  mealTime: { type: Type.STRING, description: "Meal time, e.g., Breakfast, Lunch, Snack, Dinner" },
                  description: { type: Type.STRING, description: "Food recommendation or specific recipe idea" },
                  benefit: { type: Type.STRING, description: "Why this is optimal for the health condition" }
                }
              }
            },
            lifestyleAdvice: {
              type: Type.STRING,
              description: "Associated suggestions (e.g., physical activity limits, sleep, testing schedule)"
            },
            disclaimer: { type: Type.STRING, description: "Clinical diet disclaimer" }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Diet planner API error:", error);
    res.status(500).json({ error: error.message || "An error occurred generating the diet plan." });
  }
});

// Endpoint 4: Medical Image Diagnostics (Skin / Wound / Eyes)
app.post("/api/gemini/image-analysis", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in environment secrets." });
  }

  const { imageBase64, mimeType, siteOfProblem } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required." });
  }

  const prompt = `Analyze this close-up image of a medical skin rash, wound, or eye problem.
Problem site / context: "${siteOfProblem || "Skin/Surface"}"
Provide potential concerns, urgency, recommended specialist specialty, and initial care advice before consultation.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: imageBase64
          }
        },
        { text: prompt }
      ],
      config: {
        systemInstruction: `You are an AI clinical visual triage system. Look closely at skin anomalies, wounds, eye redness, or irritation. Highlight what conditions are possible visual matches. Determine triage urgency level immediately. Emphasize that physical consultation is critical for dermatological or ocular concerns. Suggest correct medical specialist search types.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["conditionDetected", "likelihood", "recommendedSpecialist", "severityLevel", "description", "precautions", "hospitalsToSearch", "disclaimer"],
          properties: {
            conditionDetected: { type: Type.STRING, description: "Most likely match or description of the lesion/irritation (e.g., Dermatitis, Conjunctivitis)" },
            likelihood: { type: Type.STRING, description: "Likelihood based purely on visual match: Low, Medium, High" },
            recommendedSpecialist: { type: Type.STRING, description: "The specialty to consult (e.g., Dermatologist, Ophthalmologist, General Surgeon)" },
            severityLevel: { type: Type.STRING, description: "Triage scale: Low, Medium, High" },
            description: { type: Type.STRING, description: "Visual description of what matches, including diagnostic criteria details" },
            precautions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Safe care instructions (e.g., keep dry, do not scratch, shield from light)"
            },
            hospitalsToSearch: {
              type: Type.STRING,
              description: "The specialist keyword to filter nearby hospitals (e.g., 'dermatology', 'eye clinic')"
            },
            disclaimer: { type: Type.STRING, description: "Triage photo validation liability disclaimer" }
          }
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Visual diagnostics API error:", error);
    res.status(500).json({ error: error.message || "An error occurred analyzing the image." });
  }
});

// Endpoint 5: 24/7 Health & Wellness Chatbot
app.post("/api/gemini/chat", async (req: express.Request, res: express.Response) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in environment secrets." });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Format messages into the structure expected by @google/genai SDK
  const contents = messages.map((m: any) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text || m.content }]
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: `You are 'Dr. Wellness', a secure, conversational 24/7 AI Companion Chatbot inside the Patient Portal.
You support users in:
- Building healthy habits (walking, sleep hygiene, drinking water)
- Therapeutic meal planning (e.g., heart-healthy meals, low-glycemic, or customized diets)
- Workout and yoga guides (weight loss, aerobic, postures, muscle training)
- Meditation, breathing sessions, and stress relief
- Explaining metrics (sleep logs, step counts, hydration progress)

Be empathetic, clear, highly encouraging, and structure your responses with scannable headings or bullet points in clean Markdown.
At the end of health advice, include a brief standard medical disclaimer. Example: 'Note: I am an AI health coach, not a doctor. Verify customized regimens with your GP.'`,
      }
    });

    res.json({ text: response.text || "I'm sorry, I couldn't formulate a response right now. Please try again." });
  } catch (error: any) {
    console.error("Chatbot API error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI Chatbot." });
  }
});

// --------------------------------------------------------
// WEB SERVER STATIC SERVING & DEV VITE MIDDLEWARE
// --------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HealthConnect AI] Server running on http://localhost:${PORT}`);
  });
}

startServer();
