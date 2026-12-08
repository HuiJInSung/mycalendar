export type Note = { id: string; text: string; icon: string };
export type NotesByDate = Record<string, Note[]>;
type ApiNote = Note & { date: string };

/* ---------- localStorage（只用在「今日提醒是否已顯示」） ---------- */

export function storageGet(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function storageSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/* ---------- 記事：透過 /api/notes 存到 MongoDB ---------- */

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || "伺服器發生錯誤，請稍後再試。");
  return data as T;
}

/** 讀取某一年的所有記事，整理成 { 'YYYY-MM-DD': Note[] } */
export async function fetchYearNotes(year: number): Promise<NotesByDate> {
  const { notes } = await request<{ notes: ApiNote[] }>(`/api/notes?year=${year}`);
  const result: NotesByDate = {};
  for (const { date, ...note } of notes) (result[date] ??= []).push(note);
  return result;
}

export async function createNote(date: string, text: string, icon: string): Promise<Note> {
  const { note } = await request<{ note: ApiNote }>("/api/notes", {
    method: "POST",
    body: JSON.stringify({ date, text, icon }),
  });
  return { id: note.id, text: note.text, icon: note.icon };
}

export async function updateNote(id: string, text: string, icon: string): Promise<Note> {
  const { note } = await request<{ note: ApiNote }>(`/api/notes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ text, icon }),
  });
  return { id: note.id, text: note.text, icon: note.icon };
}

export async function deleteNote(id: string): Promise<void> {
  await request(`/api/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
}
