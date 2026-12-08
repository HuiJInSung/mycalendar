"use client";

import { useEffect, useState } from "react";
import { MAX_YEAR, MIN_YEAR, dayDetails, parseIso, todayIso, weekdayLong } from "@/lib/calendar";
import { phraseForDate } from "@/lib/content";
import { storageGet, storageSet } from "@/lib/notes";

type Period = { key: string; hello: string; icon: string };

function periodOf(hour: number): Period {
  if (hour < 5) return { key: "night", hello: "夜深了", icon: "🌙" };
  if (hour < 11) return { key: "morning", hello: "早安", icon: "☀️" };
  if (hour < 14) return { key: "noon", hello: "午安", icon: "🌤️" };
  if (hour < 18) return { key: "afternoon", hello: "午安", icon: "☕" };
  return { key: "evening", hello: "晚安", icon: "🌙" };
}

/** 依瀏覽器所在時區，取得時區名稱與 UTC 偏移，例如「台北標準時間（UTC+8）」 */
function placeOf(now: Date) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const part = (opt: Intl.DateTimeFormatOptions["timeZoneName"]) =>
    new Intl.DateTimeFormat("zh-TW", { timeZoneName: opt }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "";
  const name = part("longGeneric") || part("long") || zone;
  const offset = part("shortOffset").replace("GMT", "UTC");
  return { zone, label: offset && offset !== name ? `${name}（${offset === "UTC" ? "UTC+0" : offset}）` : name };
}

export default function TodayBanner() {
  const [now, setNow] = useState<Date | null>(null);
  const [aiGreeting, setAiGreeting] = useState<string | null>(null);

  // 時間只在瀏覽器讀取，才會是「使用者所在地」的日期；每 30 秒更新，跨日時自動換日期
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);

  const iso = now ? todayIso(now) : "";
  const period = now ? periodOf(now.getHours()) : null;
  const inRange = iso && parseIso(iso).year >= MIN_YEAR && parseIso(iso).year <= MAX_YEAR;
  const info = inRange ? dayDetails(iso) : null;
  const place = now ? placeOf(now) : null;

  // 每天每個時段請 AI 寫一句問候，存在瀏覽器避免重複呼叫
  const periodKey = period?.key ?? "";
  const lunar = info?.lunar ?? "";
  const holiday = info?.holiday || info?.events[0] || "";
  const solarTerm = info?.solarTerm ?? "";
  const placeLabel = place?.label ?? "";
  useEffect(() => {
    if (!iso || !periodKey) return;
    const cacheKey = `aiGreeting_${iso}_${periodKey}`;
    const cached = storageGet(cacheKey);
    if (cached) {
      setAiGreeting(cached); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    let cancelled = false;
    fetch("/api/greeting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: iso,
        weekday: weekdayLong[new Date(`${iso}T12:00:00`).getDay()],
        lunar,
        holiday,
        solarTerm,
        period: periodKey,
        place: placeLabel,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.greeting) return;
        storageSet(cacheKey, data.greeting);
        setAiGreeting(data.greeting);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [iso, periodKey, lunar, holiday, solarTerm, placeLabel]);

  const title = <h1 className="today-title">慧金的工作日曆</h1>;

  if (!now || !period) {
    return <section className="today-banner is-loading">{title}</section>;
  }

  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <section className="today-banner" aria-label="今日資訊">
      {title}
      <div className="today-hello">
        <span aria-hidden="true">{period.icon}</span> {period.hello}！
      </div>
      <p className="today-date">
        {y} 年 {m} 月 {d} 日 <strong>{weekdayLong[now.getDay()]}</strong>
        <span className="today-time">{time}</span>
      </p>
      {info && (
        <p className="today-lunar">
          農曆 {info.lunar}
          {holiday && <span className="today-tag holiday">{holiday}</span>}
          {solarTerm && <span className="today-tag">{solarTerm}</span>}
        </p>
      )}
      <p className="today-greeting">{aiGreeting ?? phraseForDate(iso)}</p>
      <p className="today-place">📍 依你所在地的時間顯示：{place?.label}</p>
    </section>
  );
}
