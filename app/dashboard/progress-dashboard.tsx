"use client";

import type { Progress } from "@/lib/progress";
import { ActivityPanel } from "../activity-panel";
import type { Problem } from "../problem-links";
import { SceneSlot } from "../scene-slot";
import { levels, SolvedWheel } from "../solved-wheel";
import { TrackerMotion } from "../tracker-motion";

export function ProgressDashboard({ problems, rows, navigate }: {
  problems: Problem[]; rows: Progress[]; navigate: (path: string) => void;
}) {
  const progress = Object.fromEntries(rows.map((row) => [row.problem_id, row]));
  const counts = levels.map((level) => {
    const group = problems.filter((problem) => problem.difficulty === level);
    return { level, total: group.length, solved: group.filter(({ id }) => progress[id]?.solved).length };
  });
  return (
    <TrackerMotion>
      <SceneSlot mode="galaxy" problems={problems} progress={progress}
        onTopic={(topic) => navigate("/?" + new URLSearchParams({ topic }))} />
      <section className="dashboard profile-dashboard" aria-label="Progress summary">
        <SolvedWheel counts={counts} revising={rows.filter(({ revise }) => revise).length}
          selected="" onSelect={(difficulty) => navigate("/?" + new URLSearchParams({ difficulty }))} />
        <ActivityPanel rows={rows} />
      </section>
    </TrackerMotion>
  );
}
