import type { Progress } from "./progress.ts";

export function localDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function activity(rows: Progress[], now = new Date()) {
  const today = localDay(now);
  const counts = new Map<number, number>();
  for (const row of rows) {
    if (!row.solved || !row.solved_at) continue;
    const day = localDay(new Date(row.solved_at));
    if (Number.isFinite(day) && day <= today) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const days = [...counts.keys()].sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let previous = -Infinity;
  for (const day of days) {
    run = day === previous + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  const current = previous >= today - 1 ? run : 0;
  const start = localDay(new Date(now.getFullYear(), now.getMonth() - 11, 1));
  return { counts, current, longest, start, today };
}

export function pickProblem<T extends { id: string }>(
  matches: T[], progress: Partial<Record<string, Progress>>, last: string | null, random = Math.random,
) {
  const eligible = matches.filter(({ id }) => !progress[id]?.solved || progress[id]?.revise);
  const choices = eligible.length > 1 ? eligible.filter(({ id }) => id !== last) : eligible;
  return choices[Math.floor(random() * choices.length)] ?? null;
}
