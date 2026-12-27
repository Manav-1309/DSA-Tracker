"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { emptyProgress, type Progress, type ProgressByProblem, type ProgressChange } from "@/lib/progress";
import { siteName } from "../brand";
import { ActivityPanel, useActivityDate } from "../activity-panel";
import { ProblemLinks, type Problem } from "../problem-links";
import { ProblemProgress } from "../problem-progress";
import { SceneErrorBoundary } from "../scene-error-boundary";
import { levels, SolvedWheel } from "../solved-wheel";
import type { useProgressSaving } from "../use-progress-saving";
import { galaxyTopics } from "./galaxy-topics";
import "./galaxy.css";

const GalaxyScene = dynamic(() => import("./galaxy-scene"), {
  ssr: false,
  loading: () => <p className="galaxy-placeholder" role="status">Loading your galaxy…</p>,
});

const restrictedDevice = "(width < 900px), ((hover: none) and (pointer: coarse))";
const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribeDevice(callback: () => void) {
  const queries = [window.matchMedia(restrictedDevice), window.matchMedia(reducedMotion)];
  for (const query of queries) query.addEventListener("change", callback);
  return () => { for (const query of queries) query.removeEventListener("change", callback); };
}

function getDevice() {
  if (window.matchMedia(restrictedDevice).matches) return "restricted";
  return window.matchMedia(reducedMotion).matches ? "reduced" : "desktop";
}

function GalaxyViewport({ children, setActive }: {
  children: React.ReactNode;
  setActive: (active: boolean) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    let onscreen = false;
    const update = () => setActive(onscreen && !document.hidden);
    const observation = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    observation.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observation.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [setActive]);
  return <div className="galaxy-viewport" ref={viewport}>{children}</div>;
}

type DashboardProps = {
  initialTopic?: string;
  problems: Problem[];
  progress: ProgressByProblem;
  saving: ReturnType<typeof useProgressSaving>;
  navigate: (path: string) => void;
};

export function ProgressDashboard(props: DashboardProps) {
  const device = useSyncExternalStore(subscribeDevice, getDevice, () => "pending");
  if (device === "restricted") {
    return <p className="galaxy-device-message">Open {siteName} on a laptop or desktop</p>;
  }
  if (device === "pending") return null;
  return <Dashboard {...props} reduced={device === "reduced"} />;
}

function Dashboard({ problems, progress, saving, navigate, reduced, initialTopic }: DashboardProps & { reduced: boolean }) {
  const topics = useMemo(() => galaxyTopics(problems), [problems]);
  const rows = Object.values(progress).filter((entry): entry is Progress => entry !== undefined);
  const [active, setActive] = useState(false);
  const [webgl] = useState(() => Boolean(document.createElement("canvas").getContext("webgl2")));
  const [topic, setTopic] = useState<string | null>(initialTopic ?? null);
  const [selected, setSelected] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<string, string>>>({});
  const [savedNotes, setSavedNotes] = useState<Partial<Record<string, boolean>>>({});
  const now = useActivityDate();
  const counts = levels.map((level) => {
    const group = problems.filter((problem) => problem.difficulty === level);
    return { level, total: group.length, solved: group.filter(({ id }) => progress[id]?.solved).length };
  });
  const panelTopic = topics.find(({ name }) => name === topic) ?? topics[0];
  const problem = panelTopic?.problems.find(({ id }) => id === selected);
  const topicSelect = useRef<HTMLSelectElement>(null);

  function chooseTopic(name: string | null) {
    setTopic(name);
    setSelected(null);
  }

  useEffect(() => {
    if (!topic) return;
    const back = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      chooseTopic(null);
      topicSelect.current?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", back);
    return () => document.removeEventListener("keydown", back);
  }, [topic]);

  async function save(problem: Problem, change: ProgressChange) {
    if (await saving.save(problem, change) && change.field === "my_note") {
      setDrafts((current) => current[problem.id] === change.value ? { ...current, [problem.id]: undefined } : current);
      setSavedNotes((current) => ({ ...current, [problem.id]: true }));
    }
  }

  return (
    <div className="galaxy-dashboard">
      <GalaxyViewport setActive={setActive}>
        {webgl ? <SceneErrorBoundary>
          <GalaxyScene topics={topics} progress={progress} topic={topic} selected={selected}
            onTopic={chooseTopic} onStar={setSelected} reduced={reduced} active={active} />
        </SceneErrorBoundary> : <p className="galaxy-placeholder" role="status">3D is unavailable. Use Topics to explore your progress.</p>}
        <div className="galaxy-viewport-actions">
          {topic && <button type="button" className="galaxy-back"
            onClick={() => { chooseTopic(null); topicSelect.current?.focus({ preventScroll: true }); }}>
            <FiArrowLeft aria-hidden="true" /> Galaxy overview
          </button>}
          {webgl && <span className="galaxy-controls">Drag to orbit · Scroll to zoom</span>}
        </div>
      </GalaxyViewport>

      <section className="galaxy-summary" aria-label="Galaxy progress summary">
        <SolvedWheel counts={counts} revising={rows.filter(({ revise }) => revise).length}
          onSelect={(difficulty) => navigate("/?" + new URLSearchParams({ difficulty }))} />
        <ActivityPanel rows={rows} now={now} />

        <section className="galaxy-card galaxy-topic-panel" aria-label="Topic problems">
          <div className="galaxy-topic-tools">
            <label>Topics
              <select ref={topicSelect} value={topic ?? ""} onChange={(event) => chooseTopic(event.target.value || null)}>
                <option value="">Galaxy overview</option>
                {topics.map(({ name, problems }) => <option key={name} value={name}>
                  {name} ({problems.filter(({ id }) => progress[id]?.solved).length}/{problems.length})
                </option>)}
              </select>
            </label>
            {panelTopic && <button type="button" className="galaxy-text-button"
              onClick={() => navigate("/?" + new URLSearchParams({ topic: panelTopic.name }))}>
              Open in sheet <FiArrowUpRight aria-hidden="true" />
            </button>}
          </div>
          {panelTopic && <h2>{panelTopic.name} <span>
            {panelTopic.problems.filter(({ id }) => progress[id]?.solved).length} of {panelTopic.problems.length} solved
          </span></h2>}
          {problem ? <div className="galaxy-problem" key={problem.id}>
            <div className="galaxy-problem-head">
              <strong>{problem.title}</strong>
              <span data-level={problem.difficulty}>{problem.difficulty}</span>
              <ProblemLinks problem={problem} />
              <button type="button" className="galaxy-text-button" onClick={() => setSelected(null)}>Topic list</button>
            </div>
            <ProblemProgress title={problem.title} progress={progress[problem.id] ?? emptyProgress(problem.id)}
              draft={drafts[problem.id]} pending={saving.pending[problem.id]} noteSaved={Boolean(savedNotes[problem.id])}
              onEdit={(value) => setDrafts((current) => ({ ...current, [problem.id]: value }))}
              onSave={(change) => void save(problem, change)} />
          </div> : <ul className="galaxy-problems">
            {panelTopic?.problems.map((entry) => <li key={entry.id}>
              <button type="button" onClick={() => { setTopic(entry.topic); setSelected(entry.id); }}>
                <span className="galaxy-solve-dot" data-solved={Boolean(progress[entry.id]?.solved)} aria-label={progress[entry.id]?.solved ? "Solved" : "Unsolved"} role="img" />
                <span>{entry.title}</span>
                <span data-level={entry.difficulty}>{entry.difficulty}</span>
              </button>
              <ProblemLinks problem={entry} />
            </li>)}
          </ul>}
          {saving.saveError && <p className="save-error" role="alert">{saving.saveError}</p>}
        </section>
      </section>
    </div>
  );
}
