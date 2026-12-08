import { isValidObjectId } from "mongoose";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { dbErrorResponse, errorResponse, parseNoteInput, toNote } from "@/lib/noteApi";
import { NoteModel } from "@/models/Note";

/** PATCH /api/notes/:id  { text, icon } → 修改記事 */
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/notes/[id]">) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) return errorResponse("找不到這筆記事。", 404);
  const input = parseNoteInput(await request.json().catch(() => null));
  if (typeof input === "string") return errorResponse(input, 400);
  try {
    await connectDB();
    const doc = await NoteModel.findByIdAndUpdate(id, input, { new: true, runValidators: true }).lean();
    if (!doc) return errorResponse("找不到這筆記事。", 404);
    return Response.json({ note: toNote(doc) });
  } catch (err) {
    return dbErrorResponse(err);
  }
}

/** DELETE /api/notes/:id → 刪除記事 */
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/notes/[id]">) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) return errorResponse("找不到這筆記事。", 404);
  try {
    await connectDB();
    const doc = await NoteModel.findByIdAndDelete(id).lean();
    if (!doc) return errorResponse("找不到這筆記事。", 404);
    return Response.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err);
  }
}
