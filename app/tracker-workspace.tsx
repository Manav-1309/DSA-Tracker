"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import type { Progress, ProgressByProblem } from "@/lib/progress";
import { siteName } from "./brand";
import { ProgressDashboard } from "./dashboard/progress-dashboard";
import type { Problem } from "./problem-links";
import { ProblemSheet } from "./problem-sheet";
import { TrackerHeader } from "./tracker-header";
import { useProgressSaving } from "./use-progress-saving";
import "./constellation.css";

export function TrackerWorkspace({ userId, problems, initialProgress, children }: {
  userId: string;
  problems: Problem[];
  initialProgress: Progress[] | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const dashboard = pathname === "/dashboard";
  const requestedTopic = params.get("topic");
  const topic = problems.some((row) => row.topic === requestedTopic) ? requestedTopic ?? undefined : undefined;
  const difficulty = params.get("difficulty");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [progress, setProgress] = useState<ProgressByProblem>(() =>
    Object.fromEntries((initialProgress ?? []).map((row) => [row.problem_id, row])),
  );

  const saving = useProgressSaving(userId, progress, setProgress);

  function navigate(path: string) {
    if (path === window.location.pathname + window.location.search) return;
    moved.current = true;
    window.history.pushState(null, "", path);
  }

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, params]);

  return (
    <>
      <TrackerHeader dashboard={dashboard} navigate={navigate} />
      <main className={dashboard ? "workspace galaxy-workspace" : "workspace sheet-workspace"} id="tracker-main">
        {!dashboard && <p className="sheet-device-message">Open {siteName} on a laptop or desktop</p>}
        <header className="sheet-heading">
          <h1 ref={heading} tabIndex={-1}>{dashboard ? "Your galaxy" : "Problem sheet"}</h1>
          <p>{dashboard ? "Each star is a problem. Solving it lights up." :
            `${problems.length} problems across ${new Set(problems.map(({ topic }) => topic)).size} topics`}</p>
        </header>
        {params.get("error") === "signout" && <p className="save-error" role="alert">Couldn’t sign out. Try again.</p>}
        {!initialProgress ? (
          <section className="empty-state">
            <h2>Progress couldn’t load</h2>
            <form action={pathname} method="get"><Button label="Try again" variant="secondary" type="submit" /></form>
          </section>
        ) : (
          <>
            <div hidden={dashboard}>
              <ProblemSheet problems={problems} progress={progress} saving={saving}
                topicFilter={dashboard ? undefined : topic}
                onOpenGalaxy={(name) => navigate("/dashboard?" + new URLSearchParams({ topic: name }))}
                difficultyFilter={!dashboard && problems.some((row) => row.difficulty === difficulty) ? difficulty ?? undefined : undefined} />
            </div>
            {dashboard && <ProgressDashboard key={topic} initialTopic={topic} problems={problems} progress={progress} saving={saving} navigate={navigate} />}
          </>
        )}
        {children}
      </main>
    </>
  );
}
