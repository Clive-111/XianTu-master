import type { GameTime } from '@/types/game';

const DAYS_IN_MONTH = 30;
const MONTHS_IN_YEAR = 12;
const HOURS_IN_DAY = 24;
const MINUTES_IN_HOUR = 60;

const toSafeInt = (value: unknown, fallback: number): number => {
  const n = typeof value === 'number' ? value : (typeof value === 'string' ? Number(value.trim()) : NaN);
  if (!Number.isFinite(n)) return fallback;
  return Math.trunc(n);
};

/**
 * 标准化游戏时间，处理分钟、小时、天和月的进位。
 * @param time 要标准化的GameTime对象。
 * @returns 一个新的、已标准化的GameTime对象。
 */
export function normalizeGameTime(time: GameTime): GameTime {
  let 年 = toSafeInt((time as any).年, 1000);
  let 月 = toSafeInt((time as any).月, 1);
  let 日 = toSafeInt((time as any).日, 1);
  let 小时 = toSafeInt((time as any).小时, 8);
  let 分钟 = toSafeInt((time as any).分钟, 0);

  if (分钟 < 0) {
    const borrow = Math.ceil(Math.abs(分钟) / MINUTES_IN_HOUR);
    小时 -= borrow;
    分钟 += borrow * MINUTES_IN_HOUR;
  }

  if (分钟 >= MINUTES_IN_HOUR) {
    小时 += Math.floor(分钟 / MINUTES_IN_HOUR);
    分钟 %= MINUTES_IN_HOUR;
  }

  if (小时 < 0) {
    const borrow = Math.ceil(Math.abs(小时) / HOURS_IN_DAY);
    日 -= borrow;
    小时 += borrow * HOURS_IN_DAY;
  }

  if (小时 >= HOURS_IN_DAY) {
    日 += Math.floor(小时 / HOURS_IN_DAY);
    小时 %= HOURS_IN_DAY;
  }

  if (日 < 1) {
    const borrow = Math.ceil((1 - 日) / DAYS_IN_MONTH);
    月 -= borrow;
    日 += borrow * DAYS_IN_MONTH;
  }

  while (日 > DAYS_IN_MONTH) {
    月 += 1;
    日 -= DAYS_IN_MONTH;
  }

  if (月 < 1) {
    const borrow = Math.ceil((1 - 月) / MONTHS_IN_YEAR);
    年 -= borrow;
    月 += borrow * MONTHS_IN_YEAR;
  }

  if (月 > MONTHS_IN_YEAR) {
    年 += Math.floor((月 - 1) / MONTHS_IN_YEAR);
    月 = ((月 - 1) % MONTHS_IN_YEAR) + 1;
  }

  if (年 < 1) 年 = 1;

  return { 年, 月, 日, 小时, 分钟 };
}
