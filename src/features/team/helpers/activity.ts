import type { HatchedBar } from "@/shared/components/molecules/hatched-bar-chart";
import { startOfDay, weekOf } from "@/shared/utils/time";

import type { ActivityPeriod, Completion } from "../types";

const dayMs = 86_400_000;

type Range = { start: Date; end: Date };

export function rangeOf(
  period: ActivityPeriod,
  now: Date,
  weekStartsOn: 0 | 1,
) {
  if (period === "week") {
    const start = weekOf(now, weekStartsOn)[0];
    return { start, end: new Date(start.getTime() + 7 * dayMs) };
  }
  if (period === "month") {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    };
  }
  return {
    start: new Date(now.getFullYear(), 0, 1),
    end: new Date(now.getFullYear() + 1, 0, 1),
  };
}

function previousOf(period: ActivityPeriod, { start }: Range): Range {
  if (period === "week") {
    return { start: new Date(start.getTime() - 7 * dayMs), end: start };
  }
  if (period === "month") {
    return {
      start: new Date(start.getFullYear(), start.getMonth() - 1, 1),
      end: start,
    };
  }
  return { start: new Date(start.getFullYear() - 1, 0, 1), end: start };
}

function within(items: Completion[], { start, end }: Range) {
  return items.filter(
    (item) =>
      item.date.getTime() >= start.getTime() &&
      item.date.getTime() < end.getTime(),
  );
}

function bucketsOf(
  period: ActivityPeriod,
  range: Range,
  now: Date,
): (Range & { key: string; label: string })[] {
  if (period === "week") {
    return Array.from({ length: 7 }, (_, index) => {
      const start = new Date(range.start.getTime() + index * dayMs);
      return {
        key: `d${index}`,
        label: start
          .toLocaleDateString("fr-FR", { weekday: "narrow" })
          .toUpperCase(),
        start,
        end: new Date(start.getTime() + dayMs),
      };
    });
  }
  if (period === "month") {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: Math.ceil(days / 7) }, (_, index) => ({
      key: `w${index}`,
      label: `S${index + 1}`,
      start: new Date(now.getFullYear(), now.getMonth(), 1 + index * 7),
      end: new Date(
        now.getFullYear(),
        now.getMonth(),
        Math.min(1 + (index + 1) * 7, days + 1),
      ),
    }));
  }
  return Array.from({ length: 12 }, (_, index) => {
    const start = new Date(now.getFullYear(), index, 1);
    return {
      key: `m${index}`,
      label: start
        .toLocaleDateString("fr-FR", { month: "narrow" })
        .toUpperCase(),
      start,
      end: new Date(now.getFullYear(), index + 1, 1),
    };
  });
}

function streakOf(items: Completion[], now: Date) {
  const days = new Set(items.map((item) => startOfDay(item.date).getTime()));
  let cursor = startOfDay(now).getTime();
  if (!days.has(cursor)) cursor -= dayMs;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= dayMs;
  }
  return streak;
}

export function summarizeActivity({
  completions,
  period,
  now,
  weekStartsOn,
}: {
  completions: Completion[];
  period: ActivityPeriod;
  now: Date;
  weekStartsOn: 0 | 1;
}) {
  const range = rangeOf(period, now, weekStartsOn);
  const current = within(completions, range);
  const before = previousOf(period, range);
  const elapsed =
    Math.min(now.getTime(), range.end.getTime()) - range.start.getTime();
  const previous = within(completions, {
    start: before.start,
    end: new Date(
      Math.min(before.start.getTime() + elapsed, before.end.getTime()),
    ),
  });
  const bars: HatchedBar[] = bucketsOf(period, range, now).map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    value: within(current, bucket).length,
    current:
      now.getTime() >= bucket.start.getTime() &&
      now.getTime() < bucket.end.getTime(),
  }));
  const activeDays = new Set(
    current.map((item) => startOfDay(item.date).getTime()),
  ).size;
  const dated = current.filter((item) => item.onTime !== undefined);

  return {
    range,
    total: current.length,
    previous: previous.length,
    bars,
    streak: streakOf(completions, now),
    activeDays,
    perActiveDay: activeDays ? current.length / activeDays : 0,
    onTime: dated.length
      ? dated.filter((item) => item.onTime).length / dated.length
      : null,
    highPriority: current.filter((item) => item.priority === "high").length,
  };
}
