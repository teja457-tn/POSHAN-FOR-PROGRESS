import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/scan-food', async (req, res) => {
    try {
      const { imageBase64, mimeType, description, healthContext } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        description?: string;
        healthContext?: string;
      };

      if (!imageBase64 && (!description || !description.trim())) {
        res.status(400).json({
          error: 'Please capture/select a meal photo or describe the food item to analyze.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in environment secrets.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      const contextLabel =
        healthContext === 'heart'
          ? 'Heart Health (focus on fiber, sodium/saturated fat awareness, potassium)'
          : healthContext === 'pcos'
          ? 'PCOD/PCOS Wellness (focus on glycemic balance, fiber, protein, insulin-friendly whole foods)'
          : healthContext === 'nutrition'
          ? 'General Nutrition & Micronutrient Density (protein, iron, calcium, vitamins)'
          : 'General Everyday Family Nutrition';

      const promptText = [
        'You are a senior Indian clinical nutritionist using ICMR-NIN Indian Food Composition Tables (IFCT 2017) and Dietary Guidelines for Indians (2024).',
        'Analyze the provided food image and/or meal description carefully and return accurate realistic nutrition values for the single serving shown or described.',
        description?.trim()
          ? `User meal description: "${description.trim()}"`
          : 'Identify all visible Indian dishes, sides, and realistic portion weights in the image.',
        `Health focus context: ${contextLabel}.`,
        'Rules for accuracy: Set addedSugar to 0 for unsweetened natural foods (plain idli, plain milk, fruits, dal, spinach, ragi dosa); estimate realistic added sugar in grams only for sweetened teas, sweets, or sauces. Be precise with calories, protein, carbs, fat, fiber, iron, calcium, and vitamins A, B12, C, D, E.',
        'Provide clear English and natural Telugu names, nutrition summaries, and a tailored healthContextNote in both English and Telugu.',
      ].join('\n');

      const imageParts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];
      if (imageBase64 && mimeType) {
        const cleanedBase64 = imageBase64.includes(',')
          ? imageBase64.split(',')[1]
          : imageBase64;
        imageParts.push({
          inlineData: {
            mimeType,
            data: cleanedBase64,
          },
        });
      }
      imageParts.push({ text: promptText });

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING, description: 'Clear English name of the detected food or meal' },
          foodNameTe: { type: Type.STRING, description: 'Natural Telugu translation of the food name' },
          estimatedGrams: { type: Type.NUMBER, description: 'Estimated total serving weight in grams' },
          servingLabel: { type: Type.STRING, description: 'Human-readable serving size, e.g., 2 medium dosas (180g)' },
          isVegetarian: { type: Type.BOOLEAN, description: 'True if vegetarian, false if contains egg/meat/fish' },
          category: { type: Type.STRING, description: 'One of: grains, pulses, dairy, vegetables, fruits, protein, nuts, traditional, snacks' },
          calories: { type: Type.NUMBER, description: 'Total energy in kcal' },
          protein: { type: Type.NUMBER, description: 'Protein in grams' },
          carbs: { type: Type.NUMBER, description: 'Carbohydrates in grams' },
          fat: { type: Type.NUMBER, description: 'Total fat in grams' },
          fiber: { type: Type.NUMBER, description: 'Dietary fiber in grams' },
          addedSugar: { type: Type.NUMBER, description: 'Estimated added/free sugar in grams' },
          iron: { type: Type.NUMBER, description: 'Iron in mg' },
          calcium: { type: Type.NUMBER, description: 'Calcium in mg' },
          vitaminA: { type: Type.NUMBER, description: 'Vitamin A in mcg RAE' },
          vitaminB12: { type: Type.NUMBER, description: 'Vitamin B12 in mcg' },
          vitaminC: { type: Type.NUMBER, description: 'Vitamin C in mg' },
          vitaminD: { type: Type.NUMBER, description: 'Vitamin D in IU' },
          vitaminE: { type: Type.NUMBER, description: 'Vitamin E in mg' },
          confidenceNote: { type: Type.STRING, description: 'Brief note on portion assumption and accuracy' },
          nutritionSummaryEn: { type: Type.STRING, description: '1-2 sentence plain-language nutrition insight in English' },
          nutritionSummaryTe: { type: Type.STRING, description: '1-2 sentence plain-language nutrition insight in Telugu' },
          healthContextNoteEn: { type: Type.STRING, description: '1-2 sentence actionable tip for the selected health context in English' },
          healthContextNoteTe: { type: Type.STRING, description: '1-2 sentence actionable tip for the selected health context in Telugu' },
        },
        required: [
          'foodName',
          'foodNameTe',
          'estimatedGrams',
          'servingLabel',
          'isVegetarian',
          'category',
          'calories',
          'protein',
          'carbs',
          'fat',
          'fiber',
          'addedSugar',
          'iron',
          'calcium',
          'vitaminA',
          'vitaminB12',
          'vitaminC',
          'vitaminD',
          'vitaminE',
          'confidenceNote',
          'nutritionSummaryEn',
          'nutritionSummaryTe',
          'healthContextNoteEn',
          'healthContextNoteTe',
        ],
      };

      const candidateModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
      let rawText: string | undefined;
      let lastError: unknown;
      const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

      for (const model of candidateModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents: { parts: imageParts },
              config: {
                responseMimeType: 'application/json',
                responseSchema,
              },
            });
            rawText = response.text;
            if (rawText) break;
          } catch (modelErr: unknown) {
            lastError = modelErr;
            const errStr = modelErr instanceof Error ? modelErr.message : String(modelErr);
            const isQuota = errStr.includes('429') || errStr.includes('RESOURCE_EXHAUSTED');
            const isTransient =
              errStr.includes('503') ||
              errStr.includes('UNAVAILABLE') ||
              errStr.includes('500') ||
              errStr.includes('INTERNAL');

            if (isQuota) break;
            if (isTransient && attempt === 0) {
              await sleep(250);
              continue;
            }
            if (!isTransient) throw modelErr;
          }
        }
        if (rawText) break;
      }

      // If image + text hit 503 busy AND the user also provided a meal description,
      // try analyzing the text description directly on gemini-3.1-flash-lite so the user still gets an accurate result.
      let usedTextFallback = false;
      if (!rawText && imageBase64 && description?.trim()) {
        try {
          const textOnlyRes = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: { parts: [{ text: promptText }] },
            config: {
              responseMimeType: 'application/json',
              responseSchema,
            },
          });
          if (textOnlyRes.text) {
            rawText = textOnlyRes.text;
            usedTextFallback = true;
          }
        } catch {
          // fall through to lastError
        }
      }

      if (!rawText) {
        if (lastError) throw lastError;
        res.status(502).json({ error: 'Empty response from Gemini food analyzer.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      if (usedTextFallback && parsed && typeof parsed === 'object') {
        parsed.confidenceNote = `${parsed.confidenceNote} (Analyzed from your description while vision service was busy.)`;
      }
      res.json({ result: parsed });
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : String(err);

      if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        console.warn('Gemini food scan rate/quota limit reached (429).');
        res.status(429).json({
          code: 'QUOTA_EXCEEDED',
          error:
            'Daily free-tier AI scan quota has been reached. To continue live scans, select a billing-enabled API key in Settings > Secrets, or try the Quick Demo Meal Samples below.',
        });
        return;
      }

      if (rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE')) {
        console.warn('Gemini food scan temporarily unavailable (503).');
        res.status(503).json({
          code: 'MODEL_BUSY',
          error:
            'The AI photo scanner is experiencing temporary high demand. Tip: add a short dish description (e.g. "2 ragi dosas") and click Analyze Food, or try again in a few seconds.',
        });
        return;
      }

      if (
        rawMessage.includes('403') ||
        rawMessage.includes('PERMISSION_DENIED') ||
        rawMessage.includes('API_KEY_INVALID')
      ) {
        console.warn('Gemini API key validation failed.');
        res.status(401).json({
          code: 'INVALID_API_KEY',
          error:
            'Your Gemini API key is invalid or lacks permission. Please verify the key in Settings > Secrets.',
        });
        return;
      }

      console.warn('Food scan request failed:', rawMessage);
      res.status(502).json({
        error: 'Unable to analyze this meal right now. Please try again shortly.',
      });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(
    (
      err: { status?: number; type?: string; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        if (err.type === 'entity.too.large' || err.status === 413) {
          res.status(413).json({
            error: 'Uploaded photo is too large. Please try a smaller image or describe your meal.',
          });
          return;
        }
        res.status(err.status || 400).json({
          error: err.message || 'Invalid API request payload.',
        });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Poshan for Progress server running at http://localhost:${PORT}`);
  });
}

startServer();
