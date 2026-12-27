"use client";

import { useEffect, useState } from "react";
import { FiZap } from "react-icons/fi";
import { activity } from "@/lib/activity";
import type { Progress } from "@/lib/progress";

export function useActivityDate() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 60000);
    window.addEventListener("focus", update);
    return () => { clearInterval(timer); window.removeEventListener("focus", update); };
  }, []);
  return now;
}

export function ActivityPanel({ rows, now }: { rows: Progress[]; now: Date | null }) {
  if (!now) return <section className="galaxy-card galaxy-streak activity-skeleton" aria-label="Loading activity" />;
  const stats = activity(rows, now);
  const days = Array.from({ length: stats.today - stats.start + 1 }, (_, index) => stats.start + index);
  return (
    <section className="galaxy-card galaxy-streak" aria-labelledby="galaxy-streak-title">
      <h2 id="galaxy-streak-title"><FiZap aria-hidden="true" /> Current streak</h2>
      <p className="galaxy-streak-count"><strong>{stats.current}</strong> {stats.current === 1 ? "day" : "days"}</p>
      <p className="activity-caption">{days.filter((day) => stats.counts.has(day)).length} active days · Best streak {stats.longest} days</p>
      <h3>{days.reduce((sum, day) => sum + (stats.counts.get(day) ?? 0), 0)} solved in the past year</h3>
      <section className="heatmap-scroll" tabIndex={0} aria-label="Scrollable daily solve history">
        <div className="heatmap-months">
          {Array.from({ length: 12 }, (_, index) => {
            const month = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + index, 1));
            const monthDays = days.filter((day) => new Date(day * 86400000).getUTCMonth() === month.getUTCMonth());
            return (
              <div key={month.toISOString()} className="heatmap-month">
                <div className="heatmap">
                  {monthDays.map((day) => {
                    const count = stats.counts.get(day) ?? 0;
                    const date = new Date(day * 86400000).toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" });
                    const label = `${date}: ${count} solved`;
                    return <span key={day} className="heatmap-day" data-level={Math.min(count, 4)}
                      title={label} aria-label={label} role="img" />;
                  })}
                </div>
                <small>{month.toLocaleDateString(undefined, { month: "short", timeZone: "UTC" })}</small>
              </div>
            );
          })}
        </div>
      </section>
      <p className="activity-caption">Darker means fewer solves. Dates use your local time zone.</p>
    </section>
  );
}
