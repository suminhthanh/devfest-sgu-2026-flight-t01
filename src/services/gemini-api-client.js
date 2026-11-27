// Lightweight Gemini 4 REST API client with automatic Stage-Safe offline fallback
// Supports Gemini 4 Hydrogen (fast/cheap routing), Gemini 4 Neon (3D spatial reasoning),
// and standard Gemini fallback models if user tests with older key/endpoint.

const DEFAULT_MODELS = {
  hydrogen: 'gemini-4-hydrogen',
  neon: 'gemini-4-neon',
  fallback: 'gemini-2.5-flash',
};

export function getSavedApiConfig() {
  const envKey = import.meta.env?.VITE_GEMINI_API_KEY || '';
  const storedKey = typeof window !== 'undefined' ? localStorage.getItem('t01_gemini_api_key') || '' : '';
  const storedMode = typeof window !== 'undefined' ? localStorage.getItem('t01_live_mode') : null;
  const storedHydrogen = typeof window !== 'undefined' ? localStorage.getItem('t01_model_hydrogen') : null;
  const storedNeon = typeof window !== 'undefined' ? localStorage.getItem('t01_model_neon') : null;
  return {
    apiKey: storedKey || envKey,
    liveMode: storedMode === 'true' && Boolean(storedKey || envKey),
    hydrogenModel: storedHydrogen || DEFAULT_MODELS.hydrogen,
    neonModel: storedNeon || DEFAULT_MODELS.neon,
  };
}

export function saveApiConfig({ apiKey, liveMode, hydrogenModel, neonModel }) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('t01_gemini_api_key', apiKey || '');
  localStorage.setItem('t01_live_mode', String(Boolean(liveMode && apiKey)));
  if (hydrogenModel) localStorage.setItem('t01_model_hydrogen', hydrogenModel);
  if (neonModel) localStorage.setItem('t01_model_neon', neonModel);
}

/**
 * Call Gemini REST generateContent endpoint directly from browser (for live demo).
 * Falls back gracefully to deterministic local simulation when offline or on quota/404 error.
 */
export async function callGeminiModel({
  tier = 'hydrogen',
  prompt,
  systemInstruction = '',
  imageBase64 = null,
  mimeType = 'image/jpeg',
  expectJson = false,
  fallbackFn,
}) {
  const cfg = getSavedApiConfig();
  const startedAt = performance.now();

  if (!cfg.liveMode || !cfg.apiKey) {
    // Stage-Safe Offline Simulation Mode
    await new Promise((r) => setTimeout(r, 320 + Math.random() * 260));
    const data = fallbackFn ? fallbackFn() : { text: 'Simulated response' };
    return {
      ok: true,
      source: 'stage-safe-sim',
      modelUsed: tier === 'neon' ? `${cfg.neonModel} (Sim)` : `${cfg.hydrogenModel} (Sim)`,
      latencyMs: Math.round(performance.now() - startedAt),
      data,
    };
  }

  const primaryModel = tier === 'neon' ? cfg.neonModel : cfg.hydrogenModel;
  const candidateModels = [primaryModel, DEFAULT_MODELS.fallback];

  for (const modelName of candidateModels) {
    try {
      const parts = [{ text: prompt }];
      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
          },
        });
      }

      const body = {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: expectJson ? 0.2 : 0.6,
          ...(expectJson ? { responseMimeType: 'application/json' } : {}),
        },
        ...(systemInstruction
          ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
          : {}),
      };

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
      )}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        continue;
      }

      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = expectJson ? JSON.parse(rawText) : { text: rawText };

      return {
        ok: true,
        source: 'gemini-live-api',
        modelUsed: modelName,
        latencyMs: Math.round(performance.now() - startedAt),
        data: parsed,
      };
    } catch {
      // Try next fallback model or stage-safe sim
    }
  }

  const data = fallbackFn ? fallbackFn() : { text: 'Fallback simulated response' };
  return {
    ok: true,
    source: 'fallback-after-error',
    modelUsed: `${primaryModel} (Fallback)`,
    latencyMs: Math.round(performance.now() - startedAt),
    data,
  };
}
