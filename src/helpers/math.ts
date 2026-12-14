export const percent = (part: number, total = 1, fallback = '') =>
  total === 0 ? fallback : `${((part / total) * 100).toFixed(0)}%`;

export const sum = (acc: number, cur: number): number => acc + cur;

export const formatLargeNumber = new Intl.NumberFormat('de-CH').format;

export const clamp = (num: number, min: number = 0, max: number = 1) =>
  Math.min(Math.max(num, min), max);
