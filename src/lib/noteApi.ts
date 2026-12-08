import { noteIcons } from "@/lib/content";
import type { Note } from "@/lib/notes";

const iconIds = new Set(noteIcons.map((i) => i.id));
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 檢查並整理前端送來的記事內容；不合法時回傳錯誤訊息字串 */
export function parseNoteInput(body: unknown): { text: string; icon: string } | string {
  if (!body || typeof body !== "object") return "資料格式不正確。";
  const { text, icon } = body as Record<string, unknown>;
  const cleanText = typeof text === "string" ? text.trim() : "";
  if (!cleanText) return "請先輸入記事內容。";
  if (cleanText.length > 500) return "記事內容最多 500 字。";
  const cleanIcon = typeof icon === "string" && iconIds.has(icon) ? icon : "";
  return { text: cleanText, icon: cleanIcon };
}

export function toNote(doc: { _id: unknown; date: string; text: string; icon?: string | null }): Note & { date: string } {
  return { id: String(doc._id), date: doc.date, text: doc.text, icon: doc.icon ?? "" };
}

export function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function dbErrorResponse(err: unknown) {
  console.error("[notes api]", err);
  return errorResponse("無法連線到資料庫，請稍後再試。", 503);
}
