"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  MAX_YEAR,
  MIN_YEAR,
  dayDetails,
  dayInChinese,
  daysInMonth,
  holidayReminder,
  isoDate,
  lunarMonthNames,
  lunarToIso,
  monthNames,
  parseIso,
  solarTermOf,
  todayIso,
  weekdayLong,
  weekdayShort,
  yearData,
} from "@/lib/calendar";
import TodayBanner from "@/components/TodayBanner";
import { monthStories, noteIcons, phraseForDate, solarTermNotes } from "@/lib/content";
import {
  createNote,
  deleteNote,
  fetchYearNotes,
  storageGet,
  storageSet,
  updateNote,
  type Note,
  type NotesByDate,
} from "@/lib/notes";

type View = "home" | "year" | "month" | "find" | "interval";

const DEFAULT_YEAR = 2027;
const years = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i);
const iconOf = (id: string) => noteIcons.find((icon) => icon.id === id);

export default function CalendarApp() {
  const [view, setView] = useState<View>("home");
  const [year, setYear] = useState(DEFAULT_YEAR);
  const [month, setMonth] = useState(0);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [notes, setNotes] = useState<NotesByDate>({});
  const [notesError, setNotesError] = useState("");
  const [reminder, setReminder] = useState("");

  // 切換年份時，從 MongoDB 讀取該年的記事
  useEffect(() => {
    let cancelled = false;
    fetchYearNotes(year)
      .then((loaded) => {
        if (cancelled) return;
        setNotes(loaded);
        setNotesError("");
      })
      .catch((err: Error) => {
        if (!cancelled) setNotesError(`記事讀取失敗：${err.message}`);
      });
    return () => {
      cancelled = true;
    };
  }, [year]);

  // 只在瀏覽器取得「今天」與記事，避免伺服器預先產生的頁面時間不準
  useEffect(() => {
    const now = todayIso();
    const thisYear = parseIso(now).year;
    /* eslint-disable react-hooks/set-state-in-effect */
    setToday(now);
    if (thisYear >= MIN_YEAR && thisYear <= MAX_YEAR) setYear(thisYear);
    const message = holidayReminder(now);
    const shownKey = `holidayReminderShown_${now}`;
    if (message && !storageGet(shownKey)) {
      storageSet(shownKey, "1");
      setReminder(message);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const go = useCallback((next: View) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // 資料庫存好之後，同步更新畫面上的記事
  const setDateNotes = useCallback((iso: string, update: (entries: Note[]) => Note[]) => {
    setNotes((prev) => {
      const entries = update(prev[iso] ?? []);
      const next = { ...prev };
      if (entries.length) next[iso] = entries;
      else delete next[iso];
      return next;
    });
  }, []);

  const showFound = (iso: string) => {
    const { year: y, month: m } = parseIso(iso);
    setYear(y);
    setMonth(m);
    setHighlight(iso);
    go("month");
    setTimeout(() => setOpenDay(iso), 120);
  };

  return (
    // 看日曆（全年、單月與單日對話框）一律使用文青風格
    <main className={view === "year" || view === "month" ? "literary" : undefined}>
      {view === "home" && <HomeView go={go} />}
      {view === "year" && (
        <YearView
          year={year}
          today={today}
          setYear={setYear}
          go={go}
          onPickMonth={(m) => {
            setMonth(m);
            setHighlight(null);
            go("month");
          }}
        />
      )}
      {view === "month" && (
        <MonthView
          year={year}
          month={month}
          today={today}
          highlight={highlight}
          notes={notes}
          notesError={notesError}
          go={go}
          onMove={(delta) => {
            let m = month + delta;
            let y = year;
            if (m < 0) {
              m = 11;
              y -= 1;
            }
            if (m > 11) {
              m = 0;
              y += 1;
            }
            if (y < MIN_YEAR || y > MAX_YEAR) return;
            setYear(y);
            setMonth(m);
            setHighlight(null);
          }}
          onOpenDay={setOpenDay}
        />
      )}
      {view === "find" && <FindView defaultYear={year} go={go} onFound={showFound} />}
      {view === "interval" && <IntervalView go={go} />}

      {openDay && (
        <DayDialog
          key={openDay}
          iso={openDay}
          notes={notes[openDay] ?? []}
          onChange={setDateNotes}
          onClose={() => setOpenDay(null)}
        />
      )}
      {reminder && (
        <div className="dialog-backdrop" onClick={() => setReminder("")}>
          <div className="dialog reminder" role="dialog" aria-labelledby="reminder-title" onClick={(e) => e.stopPropagation()}>
            <div className="reminder-content">
              <div className="reminder-icon" aria-hidden="true">📅</div>
              <h2 id="reminder-title">今日提醒</h2>
              <p>{reminder}</p>
              <button className="primary-button" type="button" onClick={() => setReminder("")}>
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ---------- 首頁 ---------- */

function HomeView({ go }: { go: (v: View) => void }) {
  return (
    <section className="view home-view" aria-label="首頁">
      <TodayBanner />
      <div className="cover-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cover-image" src="/calendar-cover.png" alt="互動式行事曆首頁，左側有找日期、算間隔、看日曆三個按鈕" />
        <button className="cover-hit find-hit" aria-label="找日期" onClick={() => go("find")} />
        <button className="cover-hit interval-hit" aria-label="算間隔" onClick={() => go("interval")} />
        <button className="cover-hit calendar-hit" aria-label="看日曆" onClick={() => go("year")} />
      </div>
    </section>
  );
}

/* ---------- 看日曆：全年 → 單月（文青風格） ---------- */

function YearPicker({ year, today, setYear }: { year: number; today: string; setYear: (y: number) => void }) {
  const thisYear = today ? parseIso(today).year : null;
  return (
    <div className="year-picker">
      <button className="year-step" disabled={year <= MIN_YEAR} onClick={() => setYear(year - 1)} aria-label="上一年">
        ◀ {year - 1}
      </button>
      <label>
        <span className="visually-hidden">選擇年份</span>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {years.map((y) => (
            <option key={y} value={y}>
              {y} 年
            </option>
          ))}
        </select>
      </label>
      <button className="year-step" disabled={year >= MAX_YEAR} onClick={() => setYear(year + 1)} aria-label="下一年">
        {year + 1} ▶
      </button>
      {thisYear && thisYear !== year && (
        <button className="year-today" onClick={() => setYear(thisYear)}>
          回到今年
        </button>
      )}
    </div>
  );
}

function YearView({
  year,
  today,
  setYear,
  go,
  onPickMonth,
}: {
  year: number;
  today: string;
  setYear: (y: number) => void;
  go: (v: View) => void;
  onPickMonth: (m: number) => void;
}) {
  return (
    <section className="view calendar-surface" aria-labelledby="year-title">
      <div className="page-shell">
        <div className="topbar">
          <button className="back-button" onClick={() => go("home")}>← 回首頁</button>
        </div>
        <div className="eyebrow">{year} · 年 · 誌</div>
        <h1 id="year-title">把一年攤開來看看</h1>
        <p className="literary-line">日子一頁一頁翻過，慢慢寫下自己的節奏。</p>
        <YearPicker year={year} today={today} setYear={setYear} />
        <p className="page-note">
          選擇年份（{MIN_YEAR}–{MAX_YEAR}），點選月份可查看放大月曆。<span className="term-legend">圈起來的日子是二十四節氣。</span>
        </p>
        <div className="year-grid" aria-label={`${year} 年全年月曆`}>
          {monthNames.map((name, m) => {
            const first = new Date(year, m, 1).getDay();
            return (
              <button key={m} className="mini-month" aria-label={`查看${year} 年${name}`} onClick={() => onPickMonth(m)}>
                <h2>{name}</h2>
                <div className="mini-week">
                  {weekdayShort.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>
                <div className="mini-days">
                  {Array.from({ length: first }, (_, i) => (
                    <span key={`e${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth(year, m) }, (_, i) => {
                    const term = solarTermOf(isoDate(year, m, i + 1));
                    const cls = [new Date(year, m, i + 1).getDay() === 0 && "sunday", term && "term-day"].filter(Boolean).join(" ");
                    return (
                      <span key={i} className={cls} title={term || undefined}>
                        {i + 1}
                      </span>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MonthView({
  year,
  month,
  today,
  highlight,
  notes,
  notesError,
  go,
  onMove,
  onOpenDay,
}: {
  year: number;
  month: number;
  today: string;
  highlight: string | null;
  notes: NotesByDate;
  notesError: string;
  go: (v: View) => void;
  onMove: (delta: number) => void;
  onOpenDay: (iso: string) => void;
}) {
  const { holidays } = yearData(year);
  const first = new Date(year, month, 1).getDay();
  const monthHolidays = Object.entries(holidays).filter(([iso]) => parseIso(iso).month === month);
  const story = monthStories[month];
  const monthTerms = Array.from({ length: daysInMonth(year, month) }, (_, i) => isoDate(year, month, i + 1))
    .map((iso) => [iso, solarTermOf(iso)] as const)
    .filter(([, term]) => term);
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const monthNotes = Object.entries(notes)
    .filter(([iso]) => iso.startsWith(monthPrefix))
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([iso, list]) => list.map((n) => [iso, n] as const));
  const prevLabel = month === 0 ? `◀ ${year - 1} 十二月` : `◀ ${monthNames[month - 1]}`;
  const nextLabel = month === 11 ? `${year + 1} 一月 ▶` : `${monthNames[month + 1]} ▶`;

  return (
    <section className="view calendar-surface" aria-labelledby="month-title">
      <div className="page-shell">
        <div className="topbar">
          <button className="back-button" onClick={() => go("year")}>← 全年總覽</button>
          <button className="text-button" onClick={() => go("home")}>首頁</button>
        </div>
        <div className="month-switcher">
          <button className="month-neighbor" aria-label="上一個月" disabled={year === MIN_YEAR && month === 0} onClick={() => onMove(-1)}>
            {prevLabel}
          </button>
          <h1 id="month-title">
            {monthNames[month]} {year}
          </h1>
          <button className="month-neighbor next" aria-label="下一個月" disabled={year === MAX_YEAR && month === 11} onClick={() => onMove(1)}>
            {nextLabel}
          </button>
        </div>
        {notesError && (
          <p className="notes-error" role="alert">
            {notesError}
          </p>
        )}
        <div className="weekday-row" aria-hidden="true">
          {weekdayShort.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="month-grid" aria-label="單月月曆">
          {Array.from({ length: first }, (_, i) => (
            <div key={`e${i}`} className="calendar-day muted-day" />
          ))}
          {Array.from({ length: daysInMonth(year, month) }, (_, i) => {
            const d = i + 1;
            const iso = isoDate(year, month, d);
            const info = dayDetails(iso);
            const weekday = new Date(year, month, d).getDay();
            const dayNotes = notes[iso] ?? [];
            const cls = [
              "calendar-day",
              weekday === 0 && "is-sunday",
              weekday === 6 && "is-saturday",
              info.holiday && "is-holiday",
              info.solarTerm && "has-term",
              dayNotes.length && "has-note",
              highlight === iso && "is-highlight",
              today === iso && "is-today",
            ]
              .filter(Boolean)
              .join(" ");
            const label = `${month + 1} 月 ${d} 日，農曆${info.lunar}${info.events.length ? `，${info.events.join("、")}` : ""}${
              info.solarTerm ? `，節氣${info.solarTerm}` : ""
            }${dayNotes.length ? `，有 ${dayNotes.length} 筆記事` : ""}`;
            return (
              <button key={iso} className={cls} aria-label={label} onClick={() => onOpenDay(iso)}>
                <span className="day-number">{d}</span>
                <span className="lunar-placeholder">
                  <span className="lunar-long">{info.lunar}</span>
                  {/* 手機版只顯示日（初一顯示月份），格子比較不擠 */}
                  <span className="lunar-short">{info.lunar.endsWith("初一") ? info.lunar.slice(0, -2) : info.lunar.slice(-2)}</span>
                </span>
                {info.solarTerm && (
                  <span className="term-tag" aria-hidden="true">
                    {info.solarTerm}
                  </span>
                )}
                {dayNotes.length > 0 && (
                  <span className="cell-notes" aria-hidden="true">
                    {dayNotes.slice(0, 2).map((n) => (
                      <span key={n.id} className="cell-note">
                        <span className="cell-note-icon">{iconOf(n.icon)?.emoji ?? "📝"}</span>
                        <span className="cell-note-text">{n.text}</span>
                      </span>
                    ))}
                    {dayNotes.length > 2 && <small className="cell-note-more">+{dayNotes.length - 2}</small>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <section className="month-notes" aria-labelledby="month-notes-title">
          <h2 id="month-notes-title">本月記事</h2>
          {monthNotes.length ? (
            <ul>
              {monthNotes.map(([iso, n]) => (
                <li key={n.id}>
                  <button type="button" onClick={() => onOpenDay(iso)}>
                    <span className="month-note-date">
                      {month + 1}/{parseIso(iso).day}（{weekdayShort[new Date(`${iso}T12:00:00`).getDay()]}）
                    </span>
                    <span aria-hidden="true">{iconOf(n.icon)?.emoji ?? "📝"}</span>
                    <span className="month-note-text">{n.text}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="month-notes-empty">這個月還沒有記事。點選任一天，就可以新增記事。</p>
          )}
        </section>
        <section className="month-terms" aria-labelledby="month-terms-title">
          <h2 id="month-terms-title">本月節氣</h2>
          <ul>
            {monthTerms.map(([iso, term]) => (
              <li key={iso}>
                <button type="button" onClick={() => onOpenDay(iso)}>
                  <span className="term-name">{term}</span>
                  <span className="term-date">
                    {month + 1} 月 {parseIso(iso).day} 日（{weekdayShort[new Date(`${iso}T12:00:00`).getDay()]}）
                  </span>
                  <span className="term-note">{solarTermNotes[term]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="holiday-summary" aria-labelledby="month-holidays-title">
          <h2 id="month-holidays-title">本月國定假日與補假</h2>
          <ul className="month-holiday-list">
            {monthHolidays.length ? (
              monthHolidays.map(([iso, name]) => (
                <li key={iso}>
                  <span className="holiday-date">
                    {month + 1} 月 {parseIso(iso).day} 日
                  </span>
                  <span>{name}</span>
                </li>
              ))
            ) : (
              <li>本月沒有固定日期的國定假日。</li>
            )}
          </ul>
          <p className="holiday-context">
            依「紀念日及節日實施條例」規則推算 {year} 年的放假日；實際仍以行政院人事行政總處公告為準，其他職場的放假規定可能不同。
          </p>
        </section>
        <section className="month-story" aria-labelledby="month-story-title">
          <h2 id="month-story-title">{story.title}</h2>
          <p>{story.text}</p>
        </section>
      </div>
    </section>
  );
}

/* ---------- 單日對話框與記事 ---------- */

function DayDialog({
  iso,
  notes,
  onChange,
  onClose,
}: {
  iso: string;
  notes: Note[];
  onChange: (iso: string, update: (entries: Note[]) => Note[]) => void;
  onClose: () => void;
}) {
  const { year, month, day } = parseIso(iso);
  const info = dayDetails(iso);
  const weekday = weekdayLong[new Date(year, month, day).getDay()];
  const isSpecial = Boolean(info.holiday || info.events.length);

  const [editing, setEditing] = useState<Note | "new" | null>(null);
  const [text, setText] = useState("");
  const [icon, setIcon] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // 對話框開著時鎖住背景，手機上滑動不會捲到後面的月曆
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const openForm = (note?: Note) => {
    setEditing(note ?? "new");
    setText(note?.text ?? "");
    setIcon(note?.icon ?? "");
    setStatus("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return setStatus("請先輸入記事內容。");
    setBusy(true);
    setStatus("儲存中…");
    try {
      if (editing && editing !== "new") {
        const saved = await updateNote(editing.id, value, icon);
        onChange(iso, (list) => list.map((n) => (n.id === saved.id ? saved : n)));
      } else {
        const saved = await createNote(iso, value, icon);
        onChange(iso, (list) => [...list, saved]);
      }
      setEditing(null);
      setStatus("記事已儲存。");
    } catch (err) {
      setStatus(`儲存失敗：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (note: Note) => {
    if (!window.confirm("確定要刪除這筆記事嗎？")) return;
    setBusy(true);
    setStatus("刪除中…");
    try {
      await deleteNote(note.id);
      onChange(iso, (list) => list.filter((n) => n.id !== note.id));
      setEditing(null);
      setStatus("記事已刪除。");
    } catch (err) {
      setStatus(`刪除失敗：${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="day-dialog-title" onClick={(e) => e.stopPropagation()}>
        <button className="dialog-close" aria-label="關閉" onClick={onClose}>
          ×
        </button>
        <div className="dialog-content">
          <div className="eyebrow">{isSpecial ? info.events[0] ?? info.holiday : "一般日期"}</div>
          <h2 id="day-dialog-title" className="dialog-date">
            {year} 年 {month + 1} 月 {day} 日
          </h2>
          <p className="dialog-line">
            {weekday}
            <br />
            農曆｜{info.lunar}
            {info.holiday && (
              <>
                <br />
                <span className="dialog-holiday">放假｜{info.holiday}</span>
              </>
            )}
            {info.solarTerm && (
              <>
                <br />
                <span className="dialog-solar-term">今日節氣｜{info.solarTerm}</span>
                {solarTermNotes[info.solarTerm] && (
                  <>
                    <br />
                    <span className="dialog-term-note">{solarTermNotes[info.solarTerm]}</span>
                  </>
                )}
              </>
            )}
            {info.events.length > 0 && (
              <>
                <br />
                今日資訊｜{info.events.join("、")}
              </>
            )}
          </p>
          <p className="day-phrase">
            <span>今天的小語</span>
            <br />
            {phraseForDate(iso)}
          </p>

          <section className="day-note" aria-labelledby="day-note-title">
            <div className="note-heading">
              <h3 id="day-note-title">我的記事</h3>
              {!editing && (
                <button className="note-add" type="button" onClick={() => openForm()}>
                  新增記事
                </button>
              )}
            </div>
            <div className="note-list">
              {notes.length === 0 && <p className="note-empty">尚未新增記事。</p>}
              {notes.map((note) => {
                const ic = iconOf(note.icon);
                return (
                  <article key={note.id} className="note-item">
                    {ic ? (
                      <span className="note-emoji" role="img" aria-label={ic.label}>
                        {ic.emoji}
                      </span>
                    ) : (
                      <span className="note-icon-placeholder" aria-hidden="true">•</span>
                    )}
                    <div>
                      <p>{note.text}</p>
                      <div className="note-item-actions">
                        <button type="button" onClick={() => openForm(note)}>修改</button>
                        <button type="button" className="danger" disabled={busy} onClick={() => remove(note)}>
                          刪除
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {editing && (
              <form className="note-form" onSubmit={submit}>
                <h4>{editing === "new" ? "新增記事" : "修改記事"}</h4>
                <label htmlFor="day-note-input">記事內容</label>
                <textarea
                  id="day-note-input"
                  className="note-input"
                  rows={4}
                  maxLength={500}
                  value={text}
                  autoFocus
                  onChange={(e) => setText(e.target.value)}
                />
                <fieldset className="note-icon-fieldset">
                  <legend>選擇圖示</legend>
                  <div className="note-icon-grid">
                    {noteIcons.map((ic) => (
                      <label key={ic.id} className="note-icon-option">
                        <input type="radio" name="note-icon" value={ic.id} checked={icon === ic.id} onChange={() => setIcon(ic.id)} />
                        <span>
                          <b aria-hidden="true">{ic.emoji}</b>
                          <small>{ic.label}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="note-actions">
                  <button className="primary-button" type="submit" disabled={busy}>
                    儲存記事
                  </button>
                  <button className="note-cancel" type="button" onClick={() => (setEditing(null), setStatus(""))}>
                    取消
                  </button>
                </div>
              </form>
            )}
            <p className="note-storage-hint">記事會儲存到雲端資料庫，換裝置也看得到。</p>
            {status && (
              <p className="note-status" role="status">
                {status}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* ---------- 找日期 ---------- */

function FindView({ defaultYear, go, onFound }: { defaultYear: number; go: (v: View) => void; onFound: (iso: string) => void }) {
  const [mode, setMode] = useState<"solar" | "lunar">("solar");
  const [year, setYear] = useState(defaultYear);
  const [month, setMonth] = useState(0);
  const [day, setDay] = useState(1);
  const [lunarMonth, setLunarMonth] = useState(1);
  const [lunarDay, setLunarDay] = useState(1);
  const [result, setResult] = useState("");
  const maxDay = daysInMonth(year, month);

  const yearSelect = (label: string) => (
    <label>
      {label}
      <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
        {years.map((y) => (
          <option key={y} value={y}>
            {y} 年
          </option>
        ))}
      </select>
    </label>
  );

  const findSolar = (e: FormEvent) => {
    e.preventDefault();
    onFound(isoDate(year, month, Math.min(day, maxDay)));
  };

  const findLunar = (e: FormEvent) => {
    e.preventDefault();
    const iso = lunarToIso(year, lunarMonth, lunarDay);
    if (!iso) return setResult(`農曆 ${year} 年${lunarMonthNames[lunarMonth - 1]}沒有${dayInChinese(lunarDay)}，請換一天。`);
    if (parseIso(iso).year > MAX_YEAR) return setResult("這一天超出可查詢的範圍。");
    onFound(iso);
  };

  return (
    <section className="view utility-surface" aria-labelledby="find-title">
      <div className="page-shell utility-shell">
        <button className="back-button" onClick={() => go("home")}>← 回首頁</button>
        <div className="eyebrow">找日期</div>
        <h1 id="find-title">想找哪一天？</h1>
        <div className="segmented" role="tablist">
          <button className={`segment ${mode === "solar" ? "active" : ""}`} onClick={() => (setMode("solar"), setResult(""))}>
            國曆查詢
          </button>
          <button className={`segment ${mode === "lunar" ? "active" : ""}`} onClick={() => (setMode("lunar"), setResult(""))}>
            農曆查詢
          </button>
        </div>
        {mode === "solar" ? (
          <form className="form-card" onSubmit={findSolar}>
            {yearSelect("年份")}
            <label>
              月份
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {monthNames.map((n, i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              日期
              <select value={Math.min(day, maxDay)} onChange={(e) => setDay(Number(e.target.value))}>
                {Array.from({ length: maxDay }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} 日
                  </option>
                ))}
              </select>
            </label>
            <button className="primary-button" type="submit">找到這一天</button>
          </form>
        ) : (
          <form className="form-card" onSubmit={findLunar}>
            {yearSelect("農曆年份")}
            <label>
              農曆月份
              <select value={lunarMonth} onChange={(e) => setLunarMonth(Number(e.target.value))}>
                {lunarMonthNames.map((n, i) => (
                  <option key={n} value={i + 1}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              農曆日期
              <select value={lunarDay} onChange={(e) => setLunarDay(Number(e.target.value))}>
                {Array.from({ length: 30 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {dayInChinese(i + 1)}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary-button" type="submit">找到這一天</button>
          </form>
        )}
        <p className="result-text" aria-live="polite">
          {result}
        </p>
      </div>
    </section>
  );
}

/* ---------- 算間隔 ---------- */

function IntervalView({ go }: { go: (v: View) => void }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [result, setResult] = useState<{ diff: number } | string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (end < start) return setResult("結束日期需要在開始日期之後。");
    const diff = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000);
    setResult({ diff });
  };

  return (
    <section className="view utility-surface" aria-labelledby="interval-title">
      <div className="page-shell utility-shell">
        <button className="back-button" onClick={() => go("home")}>← 回首頁</button>
        <div className="eyebrow">日期間隔</div>
        <h1 id="interval-title">兩個日子，相隔多久？</h1>
        <form className="form-card" onSubmit={submit}>
          <label>
            開始日期
            <input type="date" min="1900-01-01" max="2100-12-31" required value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label>
            結束日期
            <input type="date" min="1900-01-01" max="2100-12-31" required value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
          <p className="form-hint">可跨年度計算，支援 1900～2100 年。</p>
          <button className="primary-button" type="submit">算一算</button>
        </form>
        {result !== null && (
          <div className="interval-result" aria-live="polite">
            {typeof result === "string" ? (
              result
            ) : (
              <>
                <span>相隔</span>
                <strong>{result.diff} 天</strong>
                <span>若包含開始日與結束日，共 {result.diff + 1} 天</span>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
