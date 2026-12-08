import type { NextRequest } from "next/server";

const DEFAULT_MODEL = "gpt-4.1-mini";
const clean = (v: unknown, max = 40) => (typeof v === "string" ? v.replace(/[\r\n]/g, " ").trim().slice(0, max) : "");

/**
 * POST /api/greeting  { date, weekday, lunar, holiday, solarTerm, period, place }
 * 請 OpenAI 寫一句今日問候；沒有金鑰或呼叫失敗時回傳 { greeting: null }，前端會改用內建問候語。
 */
export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return Response.json({ greeting: null });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const date = clean(body.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "日期格式不正確。" }, { status: 400 });

  const facts = [
    `日期：${date}（${clean(body.weekday, 3)}）`,
    `農曆：${clean(body.lunar)}`,
    clean(body.holiday) && `節日：${clean(body.holiday)}`,
    clean(body.solarTerm) && `節氣：${clean(body.solarTerm)}`,
    `時段：${clean(body.period, 4)}`,
    clean(body.place) && `使用者所在時區：${clean(body.place)}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
        max_tokens: 120,
        temperature: 0.9,
        messages: [
          {
            role: "system",
            content:
              "你是溫暖的日曆小幫手。請用台灣繁體中文寫「一句」今日問候，25 到 45 個字，語氣親切、正向，可以呼應時段、節日、節氣或季節。畫面標題已經寫了早安／午安／晚安，所以開頭不要再打招呼（不要用早安、午安、晚安、你好開頭）。不要重複完整日期，不要加引號，可以用 0 到 1 個 emoji。",
          },
          { role: "user", content: facts },
        ],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error("[greeting api] OpenAI", res.status, await res.text().catch(() => ""));
      return Response.json({ greeting: null });
    }
    const data = await res.json();
    const greeting = clean(data?.choices?.[0]?.message?.content, 120).replace(/^["「『]|["」』]$/g, "");
    return Response.json({ greeting: greeting || null });
  } catch (err) {
    console.error("[greeting api]", err);
    return Response.json({ greeting: null });
  }
}
