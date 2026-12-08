import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DATE_RE, dbErrorResponse, errorResponse, parseNoteInput, toNote } from "@/lib/noteApi";
import { NoteModel } from "@/models/Note";

/** GET /api/notes?year=2027 → 該年度所有記事 */
export async function GET(request: NextRequest) {
  const year = Number(request.nextUrl.searchParams.get("year"));
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return errorResponse("請提供正確的年份。", 400);
  try {
    await connectDB();
    const docs = await NoteModel.find({ date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } })
      .sort({ date: 1, createdAt: 1 })
      .lean();
    return Response.json({ notes: docs.map(toNote) });
  } catch (err) {
    return dbErrorResponse(err);
  }
}

/** POST /api/notes  { date, text, icon } → 新增一筆記事 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const date = (body as { date?: unknown } | null)?.date;
  if (typeof date !== "string" || !DATE_RE.test(date)) return errorResponse("日期格式不正確。", 400);
  const input = parseNoteInput(body);
  if (typeof input === "string") return errorResponse(input, 400);
  try {
    await connectDB();
    const doc = await NoteModel.create({ date, ...input });
    return Response.json({ note: toNote(doc) }, { status: 201 });
  } catch (err) {
    return dbErrorResponse(err);
  }
}
