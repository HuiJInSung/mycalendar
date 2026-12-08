import { Lunar, LunarMonth, Solar } from "lunar-javascript";

export const MIN_YEAR = 1901;
export const MAX_YEAR = 2100;

export const monthNames = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
export const weekdayShort = ["日", "一", "二", "三", "四", "五", "六"];
export const weekdayLong = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
export const lunarMonthNames = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];

const solarTermNames: Record<string, string> = {
  小寒: "小寒", 大寒: "大寒", 立春: "立春", 雨水: "雨水", 惊蛰: "驚蟄", 春分: "春分",
  清明: "清明", 谷雨: "穀雨", 立夏: "立夏", 小满: "小滿", 芒种: "芒種", 夏至: "夏至",
  小暑: "小暑", 大暑: "大暑", 立秋: "立秋", 处暑: "處暑", 白露: "白露", 秋分: "秋分",
  寒露: "寒露", 霜降: "霜降", 立冬: "立冬", 小雪: "小雪", 大雪: "大雪", 冬至: "冬至",
  DONG_ZHI: "冬至", XIAO_HAN: "小寒", DA_HAN: "大寒", LI_CHUN: "立春", YU_SHUI: "雨水", JING_ZHE: "驚蟄",
};

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** m 為 0–11 */
export function isoDate(year: number, m: number, d: number) {
  return `${year}-${pad(m + 1)}-${pad(d)}`;
}

export function parseIso(iso: string) {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1, day: Number(iso.slice(8, 10)) };
}

export function daysInMonth(year: number, m: number) {
  return new Date(year, m + 1, 0).getDate();
}

export function weekdayOf(iso: string) {
  const { year, month, day } = parseIso(iso);
  return new Date(year, month, day).getDay();
}

function addDays(iso: string, delta: number) {
  const { year, month, day } = parseIso(iso);
  const date = new Date(year, month, day + delta);
  return isoDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function todayIso(date = new Date()) {
  return isoDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function dayInChinese(day: number) {
  const n = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  if (day <= 10) return `初${n[day]}`;
  if (day < 20) return `十${n[day - 10]}`;
  if (day === 20) return "二十";
  if (day < 30) return `廿${n[day - 20]}`;
  return "三十";
}

function lunarOf(iso: string) {
  const { year, month, day } = parseIso(iso);
  return Solar.fromYmd(year, month + 1, day).getLunar();
}

export function lunarText(iso: string) {
  const lunar = lunarOf(iso);
  const m = lunar.getMonth();
  return `${m < 0 ? "閏" : ""}${lunarMonthNames[Math.abs(m) - 1]}${dayInChinese(lunar.getDay())}`;
}

export function solarTermOf(iso: string) {
  const name = lunarOf(iso).getJieQi();
  return name ? solarTermNames[name] ?? name : "";
}

/** 農曆日期轉國曆；日期不存在時回傳 null */
export function lunarToIso(lunarYear: number, lunarMonth: number, lunarDay: number) {
  const lm = LunarMonth.fromYm(lunarYear, lunarMonth);
  if (!lm || lunarDay > lm.getDayCount()) return null;
  const solar = Lunar.fromYmd(lunarYear, lunarMonth, lunarDay).getSolar();
  return isoDate(solar.getYear(), solar.getMonth() - 1, solar.getDay());
}

const isWeekend = (iso: string) => {
  const w = weekdayOf(iso);
  return w === 0 || w === 6;
};

/**
 * 依「紀念日及節日實施條例」規則推算國定假日與補假。
 * 2025 年起新增小年夜、教師節、光復紀念日、行憲紀念日，勞動節全面放假；更早的年份只列主要假日。
 */
function buildHolidays(year: number) {
  const base: Record<string, string> = {};
  const modern = year >= 2025;
  const springStart = lunarToIso(year, 1, 1)!;
  const qingming = (() => {
    for (let d = 3; d <= 6; d++) {
      const iso = isoDate(year, 3, d);
      if (solarTermOf(iso) === "清明") return iso;
    }
    return isoDate(year, 3, 5);
  })();

  base[isoDate(year, 0, 1)] = "元旦";
  const springBlock: string[] = [];
  if (modern) springBlock.push(addDays(springStart, -2));
  springBlock.push(addDays(springStart, -1), springStart, addDays(springStart, 1), addDays(springStart, 2));
  const springNames = modern
    ? ["小年夜（春節假期）", "除夕", "春節初一", "春節初二", "春節初三"]
    : ["除夕", "春節初一", "春節初二", "春節初三"];
  springBlock.forEach((iso, i) => (base[iso] = springNames[i]));

  const fixed: [number, number, string][] = [
    [1, 28, "和平紀念日"],
    [3, 4, "兒童節"],
    [9, 10, "國慶日"],
  ];
  if (modern) fixed.push([4, 1, "勞動節"], [8, 28, "教師節"], [9, 25, "臺灣光復紀念日"], [11, 25, "行憲紀念日"]);
  for (const [m, d, name] of fixed) base[isoDate(year, m, d)] = name;
  base[qingming] = base[qingming] ? `${base[qingming]}、清明節` : "清明節";
  base[lunarToIso(year, 5, 5)!] = "端午節";
  base[lunarToIso(year, 8, 15)!] = "中秋節";

  const all: Record<string, string> = { ...base };
  const isOff = (iso: string) => isWeekend(iso) || iso in all;

  // 春節：假期中遇到週末的天數，在假期後補放
  let extra = springBlock.filter(isWeekend).length;
  let cursor = springBlock[springBlock.length - 1];
  while (extra > 0) {
    cursor = addDays(cursor, 1);
    if (isOff(cursor)) continue;
    all[cursor] = `春節補假（正月${dayInChinese(lunarOf(cursor).getDay())}）`;
    extra--;
  }

  // 其他假日：逢週六提前一日、逢週日延後一日補假
  for (const [iso, name] of Object.entries(base).sort()) {
    if (springBlock.includes(iso)) continue;
    const w = weekdayOf(iso);
    const mainName = name.split("、")[0];
    if (w === 6) {
      let target = addDays(iso, -1);
      while (isOff(target)) target = addDays(target, -1);
      if (target.startsWith(String(year))) all[target] = `${mainName}提前補假`;
    } else if (w === 0) {
      let target = addDays(iso, 1);
      while (isOff(target)) target = addDays(target, 1);
      if (target.startsWith(String(year))) all[target] = `${mainName}補假`;
    }
  }

  // 隔年元旦逢週六，於本年 12/31 提前補假
  const nextNewYear = isoDate(year + 1, 0, 1);
  if (weekdayOf(nextNewYear) === 6) all[isoDate(year, 11, 31)] = `${year + 1} 元旦提前補假`;

  return Object.fromEntries(Object.entries(all).sort());
}

function buildEvents(year: number, holidays: Record<string, string>) {
  const events: Record<string, string[]> = {};
  const add = (iso: string | null, name: string) => {
    if (!iso || !iso.startsWith(String(year))) return;
    (events[iso] ??= []).push(name);
  };
  for (const [iso, name] of Object.entries(holidays)) {
    if (name === "元旦") add(iso, "開國紀念日（元旦）");
    else if (name.startsWith("春節初")) add(iso, `春節｜${name.slice(2)}`);
    else if (name.startsWith("小年夜")) add(iso, "小年夜");
    else if (name.startsWith("春節補假")) add(iso, name.slice(5, -1)), add(iso, "春節補假");
    else name.split("、").forEach((n) => add(iso, n));
  }
  for (let d = 4; d <= 9; d++) {
    const iso = lunarToIso(year, 1, d);
    if (iso && !events[iso]) add(iso, d === 9 ? "初九／天公生" : `正月${dayInChinese(d)}`);
    else if (iso && d === 9) add(iso, "天公生");
  }
  add(lunarToIso(year, 1, 15), "元宵節");
  add(lunarToIso(year, 7, 7), "七夕");
  add(lunarToIso(year, 7, 15), "中元節");
  add(lunarToIso(year, 9, 9), "重陽節");
  return events;
}

const cache = new Map<number, { holidays: Record<string, string>; events: Record<string, string[]> }>();

export function yearData(year: number) {
  let data = cache.get(year);
  if (!data) {
    const holidays = buildHolidays(year);
    data = { holidays, events: buildEvents(year, holidays) };
    cache.set(year, data);
  }
  return data;
}

export function dayDetails(iso: string) {
  const { holidays, events } = yearData(parseIso(iso).year);
  return {
    lunar: lunarText(iso),
    solarTerm: solarTermOf(iso),
    holiday: holidays[iso] ?? "",
    events: events[iso] ?? [],
  };
}

export function holidayReminder(iso: string) {
  const { lunar, holiday, events } = dayDetails(iso);
  const label = holiday || events[0];
  if (!label) return "";
  if (lunar.startsWith("正月") && /初[一二三四五六七八九]$/.test(lunar)) return `🧧 今天是${events[0] ?? label}，祝你新年愉快！`;
  if (holiday.startsWith("小年夜") || holiday === "除夕") return `🧧 今天是${events[0] ?? label}，祝你新年愉快！`;
  if (events.includes("端午節")) return "🐲 今天是端午節，祝你佳節愉快！";
  if (events.includes("中秋節")) return "🌕 今天是中秋節，記得抬頭看看月亮。";
  if (events.includes("國慶日")) return "🇹🇼 今天是國慶日。";
  return `📅 今天是${label}。`;
}
