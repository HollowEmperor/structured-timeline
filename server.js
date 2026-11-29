import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';
const CLOSET_TEXT_MODEL = 'gemini-4-hydrogen';

const VALID_CLOSET_CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'];
const VALID_CLOSET_SEASONS = ['All', 'Spring', 'Summer', 'Fall', 'Winter'];

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/memo-spike-physics.test.mjs',
  '/calendar-projects-logic.test.mjs',
  '/progress-system-logic.test.mjs',
  '/routines-automation-logic.test.mjs',
  '/habit-task-link-logic.test.mjs',
  '/carrom-braindump-logic.test.mjs',
  '/task-batch-swipe-logic.test.mjs',
  '/ai-closet-logic.test.mjs',
]);

let cachedAiClient = null;
let cachedAiKey = '';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiKey = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

function formatGeminiError(err) {
  const rawMessage = String(err?.message || err || 'AI service error');
  const status = Number(err?.statusCode || err?.status) || 500;
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message: 'Gemini API key was rejected. Check your API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'Gemini rate limit reached. Please wait a moment and try again.',
    };
  }
  if (status === 503) {
    return {
      status: 503,
      message: rawMessage,
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

function parseBase64Image(imageBase64, fallbackMime = 'image/jpeg') {
  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) return null;
  const trimmed = imageBase64.trim();
  const dataUrlMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1],
      data: dataUrlMatch[2],
    };
  }
  const safeMime =
    typeof fallbackMime === 'string' && /^image\/[a-zA-Z0-9.+-]+$/.test(fallbackMime)
      ? fallbackMime
      : 'image/jpeg';
  return {
    mimeType: safeMime,
    data: trimmed,
  };
}

function readFirebaseWebConfig() {
  try {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = fs.readFileSync(cfgPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Unable to read firebase-applet-config.json:', err?.message || err);
    return null;
  }
}

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '16mb' }));

  app.get('/api/client-config', (_req, res) => {
    const mapsApiKey =
      process.env.GOOGLE_MAPS_API_KEY ||
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      '';
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      mapsApiKey,
      hasMapsKey: Boolean(mapsApiKey),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      firebaseConfig: readFirebaseWebConfig(),
    });
  });

  app.post('/api/closet/auto-tag', async (req, res) => {
    try {
      const { imageBase64, mimeType, filename } = req.body || {};
      const parsedImage = parseBase64Image(imageBase64, mimeType);
      if (!parsedImage) {
        return res.status(400).json({ error: 'A valid garment image is required for AI auto-tagging.' });
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: CLOSET_TEXT_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: parsedImage.mimeType,
                data: parsedImage.data,
              },
            },
            {
              text:
                `Analyze this wardrobe item photo${filename ? ` (filename hint: ${String(filename).slice(0, 80)})` : ''} ` +
                `and return concise, practical closet catalog metadata. ` +
                `Choose category strictly from: ${VALID_CLOSET_CATEGORIES.join(', ')}. ` +
                `Choose season strictly from: ${VALID_CLOSET_SEASONS.join(', ')}.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a minimalist editorial wardrobe archivist. Provide crisp, realistic garment names (2-5 words), accurate single-word or two-word colors, practical occasions (e.g. Everyday, Smart Casual, Studio Work, Evening, Active), fabric/material guesses, and a short 1-sentence styling note.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: 'Concise descriptive garment name (2-5 words).' },
              category: { type: Type.STRING, description: 'One of Tops, Bottoms, Outerwear, Dresses, Shoes, Accessories.' },
              color: { type: Type.STRING, description: 'Primary color name (e.g. Charcoal, Olive, Stone, Ivory).' },
              season: { type: Type.STRING, description: 'One of All, Spring, Summer, Fall, Winter.' },
              occasion: { type: Type.STRING, description: 'Primary occasion such as Everyday, Smart Casual, Studio Work, Formal, Weekend.' },
              material: { type: Type.STRING, description: 'Likely material or texture (e.g. Heavy Cotton, Merino Wool, Calfskin Leather).' },
              notes: { type: Type.STRING, description: 'Short 1-sentence fit or pairing note.' },
            },
            required: ['name', 'category', 'color', 'season', 'occasion', 'material', 'notes'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);

      const category = VALID_CLOSET_CATEGORIES.includes(parsed.category) ? parsed.category : 'Tops';
      const season = VALID_CLOSET_SEASONS.includes(parsed.season) ? parsed.season : 'All';

      return res.json({
        name: String(parsed.name || 'Wardrobe Piece').trim().slice(0, 80),
        category,
        color: String(parsed.color || 'Neutral').trim().slice(0, 40),
        season,
        occasion: String(parsed.occasion || 'Everyday').trim().slice(0, 50),
        material: String(parsed.material || '').trim().slice(0, 60),
        notes: String(parsed.notes || '').trim().slice(0, 180),
      });
    } catch (err) {
      console.error('/api/closet/auto-tag error:', err);
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/closet/suggest-outfits', async (req, res) => {
    try {
      const { prompt, season, occasion, items } = req.body || {};
      if (!Array.isArray(items) || items.length < 2) {
        return res.status(400).json({ error: 'Add at least 2 wardrobe pieces to generate outfit suggestions.' });
      }

      const validItems = items
        .filter((item) => item && item.id && item.name)
        .slice(0, 60)
        .map((item) => ({
          id: String(item.id),
          name: String(item.name).slice(0, 80),
          category: String(item.category || 'Tops').slice(0, 30),
          color: String(item.color || 'Neutral').slice(0, 30),
          season: String(item.season || 'All').slice(0, 20),
          occasion: String(item.occasion || 'Everyday').slice(0, 40),
          material: String(item.material || '').slice(0, 50),
        }));

      const validIdSet = new Set(validItems.map((i) => i.id));
      const ai = getGeminiClient();

      const userBrief = [
        prompt ? `Occasion / Vibe request: ${String(prompt).slice(0, 220)}` : 'Occasion / Vibe request: Balanced everyday minimalist look',
        season && season !== 'All' ? `Preferred Season: ${String(season).slice(0, 30)}` : '',
        occasion ? `Preferred Occasion: ${String(occasion).slice(0, 50)}` : '',
        `Available Wardrobe Items (ONLY pick IDs from this exact JSON list):`,
        JSON.stringify(validItems),
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: CLOSET_TEXT_MODEL,
        contents: userBrief,
        config: {
          systemInstruction:
            'You are a personal wardrobe stylist. Build 2 to 3 cohesive outfits using ONLY item IDs present in the user wardrobe list. Each outfit should combine complementary categories (e.g. top + bottom + optional outerwear/shoes/accessory, or dress + shoes/accessory). Keep rationales crisp and practical.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: 'Editorial outfit name (2-4 words).' },
                    season: { type: Type.STRING, description: 'One of All, Spring, Summer, Fall, Winter.' },
                    occasion: { type: Type.STRING, description: 'Occasion tag (e.g. Studio Work, Smart Casual, Weekend).' },
                    rationale: { type: Type.STRING, description: '1-2 sentence explanation of why colors and silhouettes work together.' },
                    stylingTip: { type: Type.STRING, description: 'Short practical styling note (e.g. cuff sleeves, tuck hem).' },
                    itemIds: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Exact item IDs from the provided wardrobe JSON.',
                    },
                  },
                  required: ['title', 'season', 'occasion', 'rationale', 'stylingTip', 'itemIds'],
                },
              },
            },
            required: ['suggestions'],
          },
        },
      });

      const rawText = (response.text ?? '{"suggestions":[]}').trim();
      const parsed = JSON.parse(rawText);
      const suggestions = Array.isArray(parsed.suggestions)
        ? parsed.suggestions
            .map((s) => {
              const filteredIds = Array.isArray(s.itemIds)
                ? [...new Set(s.itemIds.map((id) => String(id)).filter((id) => validIdSet.has(id)))]
                : [];
              return {
                title: String(s.title || 'Curated Look').trim().slice(0, 70),
                season: VALID_CLOSET_SEASONS.includes(s.season) ? s.season : 'All',
                occasion: String(s.occasion || 'Everyday').trim().slice(0, 50),
                rationale: String(s.rationale || '').trim().slice(0, 260),
                stylingTip: String(s.stylingTip || '').trim().slice(0, 160),
                itemIds: filteredIds,
              };
            })
            .filter((s) => s.itemIds.length > 0)
            .slice(0, 3)
        : [];

      return res.json({ suggestions });
    } catch (err) {
      console.error('/api/closet/suggest-outfits error:', err);
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/closet/tryon-feedback', async (req, res) => {
    try {
      const { imageBase64, mimeType, outfitName, occasion, items } = req.body || {};
      const itemList = Array.isArray(items)
        ? items
            .filter((i) => i && i.name)
            .slice(0, 8)
            .map((i) => `${i.name} (${i.category || 'Piece'}, ${i.color || 'Neutral'}${i.material ? `, ${i.material}` : ''})`)
        : [];

      if (itemList.length === 0) {
        return res.status(400).json({ error: 'Select at least one closet piece to evaluate this look.' });
      }

      const parsedImage = parseBase64Image(imageBase64, mimeType);
      const parts = [];
      if (parsedImage) {
        parts.push({
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.data,
          },
        });
      }
      parts.push({
        text:
          `Evaluate this virtual try-on styling look${outfitName ? ` ("${String(outfitName).slice(0, 70)}")` : ''}` +
          `${occasion ? ` for ${String(occasion).slice(0, 60)}` : ''}. ` +
          `Selected wardrobe pieces: ${itemList.join('; ')}. ` +
          `Provide constructive, grounded color harmony, silhouette/proportion notes, occasion suitability, and 2 concise pairing adjustments.`,
      });

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: CLOSET_TEXT_MODEL,
        contents: { parts },
        config: {
          systemInstruction:
            'You are a thoughtful, minimalist personal stylist reviewing an outfit fitting board. Keep feedback warm, specific, concise, and immediately actionable.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING, description: 'Short 3-6 word styling verdict.' },
              colorHarmony: { type: Type.STRING, description: '1-2 sentences on palette balance and contrast.' },
              silhouetteNotes: { type: Type.STRING, description: '1-2 sentences on layering, drape, and proportion.' },
              occasionVerdict: { type: Type.STRING, description: 'Best settings or weather for this look.' },
              pairingSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 concise styling tweaks or accessory ideas.',
              },
            },
            required: ['headline', 'colorHarmony', 'silhouetteNotes', 'occasionVerdict', 'pairingSuggestions'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      return res.json({
        headline: String(parsed.headline || 'Balanced Styling Check').trim().slice(0, 90),
        colorHarmony: String(parsed.colorHarmony || '').trim().slice(0, 260),
        silhouetteNotes: String(parsed.silhouetteNotes || '').trim().slice(0, 260),
        occasionVerdict: String(parsed.occasionVerdict || '').trim().slice(0, 140),
        pairingSuggestions: Array.isArray(parsed.pairingSuggestions)
          ? parsed.pairingSuggestions.map((s) => String(s).trim().slice(0, 140)).filter(Boolean).slice(0, 3)
          : [],
      });
    } catch (err) {
      console.error('/api/closet/tryon-feedback error:', err);
      const formatted = formatGeminiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.use((req, res, next) => {
    const normalized = path.posix.normalize(req.path);
    if (
      BLOCKED_FILES.has(normalized) ||
      normalized.startsWith('/node_modules') ||
      normalized.startsWith('/.')
    ) {
      return res.status(404).send('Not Found');
    }
    next();
  });

  app.use(express.static(__dirname, { dotfiles: 'ignore' }));

  app.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      return res.sendFile(path.join(__dirname, 'index.html'));
    }
    next();
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}
