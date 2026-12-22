/** Rounds up to a "nice" axis maximum (1, 2, 2.5 or 5 times a power of ten). */
export const niceMax = (value: number): number => {
  if (!(value > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= value) ?? 10;
  return step * power;
};

/** A part of a total as a whole percentage; 0 when there is no total. */
export const percentOf = (part: number, total: number): number =>
  total > 0 ? Math.round((part / total) * 100) : 0;

/** "2026-12-05" → "5 Dec", without shifting the day to the viewer's time zone. */
export const dayLabel = (date: string): string =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
