import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const noteSchema = new Schema(
  {
    /** 國曆日期，格式 YYYY-MM-DD */
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    /** 記事圖示 id（見 lib/content.ts 的 noteIcons），可為空字串 */
    icon: { type: String, default: "" },
  },
  { timestamps: true },
);

export type NoteDoc = InferSchemaType<typeof noteSchema>;

export const NoteModel: Model<NoteDoc> =
  (mongoose.models.Note as Model<NoteDoc>) ?? mongoose.model<NoteDoc>("Note", noteSchema);
