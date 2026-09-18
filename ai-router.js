/**
 * ai-router.js - Module điều phối AI đa tầng chống sập cho vn_news (Node.js Native)
 * Hỗ trợ xoay tua nhiều Key Google, Groq, OpenRouter và tự động fallback.
 */

function parseKeyList(pluralEnv, singularEnv) {
  const raw =
    process.env[pluralEnv] ||
    process.env[singularEnv] ||
    process.env[`${pluralEnv}_02`] ||
    process.env[`${singularEnv}_02`] ||
    "";
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

const GOOGLE_KEYS = parseKeyList("GOOGLE_API_KEYS", "GOOGLE_API_KEY");
const GROQ_KEYS = parseKeyList("GROQ_API_KEYS", "GROQ_API_KEY");
const OPENROUTER_KEYS = parseKeyList("OPENROUTER_API_KEYS", "OPENROUTER_API_KEY");

let googleIdx = 0;
let groqIdx = 0;
let openrouterIdx = 0;

function getNextKey(pool, currentIdx) {
  if (!pool.length) return { key: null, nextIdx: 0 };
  const key = pool[currentIdx % pool.length];
  return { key, nextIdx: (currentIdx + 1) % pool.length };
}

// 1. GỌI GOOGLE GEMINI (Có xoay tua nhiều Key)
async function callGemini(history, systemInstruction) {
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  let lastError = null;

  for (let attempt = 0; attempt < (GOOGLE_KEYS.length || 1); attempt++) {
    const { key, nextIdx } = getNextKey(GOOGLE_KEYS, googleIdx);
    googleIdx = nextIdx;

    if (!key) break;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    const payload = {
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: history,
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 8192
      }
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(`Google Error ${res.status}: ${data.error.message}`);
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch (err) {
      lastError = err;
      console.warn(`[Router] Google Key ${attempt + 1} gặp lỗi: ${err.message}`);
    }
  }

  throw lastError || new Error("Không có Google API Key khả dụng.");
}

// 2. GỌI OPENAI-COMPATIBLE APIS (Groq, OpenRouter)
async function callOpenAICompatible(keysPool, baseUrl, model, history, systemInstruction) {
  let lastError = null;

  // Chuyển history dạng Gemini sang dạng OpenAI messages
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }

  history.forEach((h) => {
    const role = h.role === "model" ? "assistant" : "user";
    const text = h.parts?.[0]?.text || "";
    if (text) {
      messages.push({ role, content: text });
    }
  });

  for (let attempt = 0; attempt < (keysPool.length || 1); attempt++) {
    const key = keysPool[attempt % keysPool.length];
    if (!key) break;

    try {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.7
        })
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error.message || JSON.stringify(data.error));
      }

      const text = data.choices?.[0]?.message?.content;
      if (text) return text;
    } catch (err) {
      lastError = err;
      console.warn(`[Router] Endpoint ${baseUrl} (${model}) lỗi: ${err.message}`);
    }
  }

  throw lastError || new Error(`Tất cả keys cho ${baseUrl} đều không khả dụng.`);
}

// 3. HÀM ĐIỀU PHỐI CHÍNH: TỰ ĐỘNG CHUYỂN TẦNG KHI BỊ RATE-LIMIT
async function askAIRouterWithHistory(history, systemInstruction) {
  // TẦNG 1: GOOGLE GEMINI (MẶC ĐỊNH)
  if (GOOGLE_KEYS.length > 0) {
    try {
      return await callGemini(history, systemInstruction);
    } catch (err) {
      console.warn(`[Router] Toàn bộ Key Google bị bận/lỗi. Tự động kích hoạt Groq Cloud...`);
    }
  }

  // TẦNG 2: GROQ CLOUD (SIÊU TỐC ĐỘ)
  if (GROQ_KEYS.length > 0) {
    try {
      return await callOpenAICompatible(
        GROQ_KEYS,
        "https://api.groq.com/openai/v1",
        "openai/gpt-oss-120b",
        history,
        systemInstruction
      );
    } catch (err) {
      console.warn(`[Router] Groq Cloud lỗi (${err.message}), chuyển sang OpenRouter Free...`);
    }
  }

  // TẦNG 3: OPENROUTER FREE MODELS (LƯỚI BẢO HIỂM)
  if (OPENROUTER_KEYS.length > 0) {
    try {
      return await callOpenAICompatible(
        OPENROUTER_KEYS,
        "https://openrouter.ai/api/v1",
        "nex-agi/nex-n2.5-mini:free",
        history,
        systemInstruction
      );
    } catch (err) {
      console.error(`[Router] OpenRouter lỗi: ${err.message}`);
    }
  }

  throw new Error("Toàn bộ hệ thống AI (Google, Groq, OpenRouter) đều đang quá tải hoặc chưa cấu hình API Key!");
}

module.exports = { askAIRouterWithHistory };
