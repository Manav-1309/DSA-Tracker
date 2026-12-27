"use client";

import { useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { pickProblem } from "@/lib/activity";
import { TrackerMotion } from "./tracker-motion";
import { SheetTools } from "./sheet-tools";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { FiSearch } from "react-icons/fi";
import { emptyProgress, type ProgressByProblem, type ProgressChange } from "@/lib/progress";
import { ProblemLinks, type Problem } from "./problem-links";
import { ProblemProgress } from "./problem-progress";
import { saveProgress } from "./progress-actions";

const all = "all";
const defaultFilters = { query: "", topic: all, difficulty: all, solved: all, revise: all };
const difficulties = [{ value: all, label: "All levels" }, "Easy", "Medium", "Hard"];
const solvedOptions = [{ value: all, label: "Any status" }, "Unsolved", "Solved"];
const revisionOptions = [{ value: all, label: "Any revision" }, "Unmarked", "Marked"];
const sourceLabels: Record<string, string> = {
  neetcode150: "NeetCode 150",
  striver: "Striver",
  "leetcode-interview150": "Interview 150",
};

function groupByTopic(problems: Problem[]) {
  const topics = new Map<string, Problem[]>();
  for (const problem of problems) {
    const group = topics.get(problem.topic);
    if (group) group.push(problem);
    else topics.set(problem.topic, [problem]);
  }
  return topics;
}

export function ProblemSheet({
  userId, problems, progress, setProgress, topicFilter, difficultyFilter,
}: {
  userId: string; problems: Problem[]; progress: ProgressByProblem; setProgress: Dispatch<SetStateAction<ProgressByProblem>>;
  topicFilter?: string; difficultyFilter?: string;
}) {
  const [filters, setFilters] = useState({ ...defaultFilters, topic: topicFilter ?? all, difficulty: difficultyFilter ?? all });
  const [openTopics, setOpenTopics] = useState<Partial<Record<string, boolean>>>({});
  const [lastJump, setLastJump] = useState([topicFilter, difficultyFilter]);
  if (lastJump[0] !== topicFilter || lastJump[1] !== difficultyFilter) {
    setLastJump([topicFilter, difficultyFilter]);
    if (topicFilter || difficultyFilter) {
      setFilters({ ...defaultFilters, topic: topicFilter ?? all, difficulty: difficultyFilter ?? all });
      setOpenTopics({});
    }
  }
  const [pending, setPending] = useState<Partial<Record<string, ProgressChange["field"]>>>({});
  const activeSaves = useRef(new Set<string>());
  const [drafts, setDrafts] = useState<Partial<Record<string, string>>>({});
  const [savedNotes, setSavedNotes] = useState<Partial<Record<string, boolean>>>({});
  const [saveError, setSaveError] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [pickMessage, setPickMessage] = useState("");
  const topics = useMemo(() => groupByTopic(problems), [problems]);
  const query = filters.query.trim().toLowerCase();
  const isFiltered = Boolean(query) || filters.topic !== all || filters.difficulty !== all ||
    filters.solved !== all || filters.revise !== all;

  function updateFilters(next: Partial<typeof defaultFilters>) {
    setFilters((current) => ({ ...current, ...next }));
    setOpenTopics({});
    setPickMessage("");
  }

  async function updateProgress(problem: Problem, change: ProgressChange) {
    const { id, title } = problem;
    if (activeSaves.current.has(id)) return;
    activeSaves.current.add(id);
    setPending((current) => ({ ...current, [id]: change.field }));
    setSaveError("");
    const previous = progress[id] ?? emptyProgress(id);
    if (change.field !== "my_note") {
      const optimistic = { ...previous, [change.field]: change.value };
      if (!optimistic.solved) optimistic.solved_at = null;
      setProgress((current) => ({ ...current, [id]: optimistic }));
    }

    try {
      const result = await saveProgress(userId, id, change);
      if ("error" in result) {
        setProgress((current) => ({ ...current, [id]: previous }));
        setSaveError(`${title}: ${result.error}`);
        return;
      }
      setProgress((current) => ({ ...current, [id]: result.row }));
      if (change.field === "my_note") {
        setDrafts((current) => current[id] === change.value ? { ...current, [id]: undefined } : current);
        setSavedNotes((current) => ({ ...current, [id]: true }));
      }
    } catch {
      setProgress((current) => ({ ...current, [id]: previous }));
      setSaveError(`${title}: Couldn’t save this change. Try again.`);
    } finally {
      activeSaves.current.delete(id);
      setPending((current) => ({ ...current, [id]: undefined }));
    }
  }

  const matches = problems.filter((problem) => {
    const state = progress[problem.id];
    return (filters.topic === all || filters.topic === problem.topic) &&
      (filters.difficulty === all || filters.difficulty === problem.difficulty) &&
      (filters.solved === all || (filters.solved === "Solved") === Boolean(state?.solved)) &&
      (filters.revise === all || (filters.revise === "Marked") === Boolean(state?.revise)) &&
      problem.title.toLowerCase().includes(query);
  });
  const matchingTopics = Array.from(groupByTopic(matches));

  return (
    <TrackerMotion>
    <SheetTools solved={problems.filter(({ id }) => progress[id]?.solved).length} total={problems.length}
      picked={Boolean(picked)} message={pickMessage} onPick={() => {
        const choice = pickProblem(matches, progress, picked);
        if (!choice) { setPickMessage("No unsolved or revision problems match these filters."); return; }
        setOpenTopics((current) => ({ ...current, [choice.topic]: true }));
        setPicked(choice.id);
        setPickMessage(choice.title);
        requestAnimationFrame(() => {
          const row = document.getElementById("problem-" + choice.id);
          row?.scrollIntoView({ block: "center" });
          row?.focus({ preventScroll: true });
        });
      }} />
    <section className="sheet-layout" aria-label="Problem browser">
      <aside className="topic-rail" aria-label="Filter by topic">
        <h2>Topics</h2>
        <ul>
          {[[all, "All topics", problems.length] as const,
            ...Array.from(topics, ([topic, rows]) => [topic, topic, rows.length] as const),
          ].map(([value, label, count]) => (
            <li key={value}>
              <button className="topic-option" type="button"
                aria-pressed={filters.topic === value}
                onClick={() => updateFilters({ topic: value })}>
                <span className="topic-name">{label}</span><span className="topic-count">{count}</span>
                <progress aria-hidden="true" max={count}
                  value={(topics.get(value) ?? problems).filter(({ id }) => progress[id]?.solved).length} />
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="results" aria-label="Problems">
        {saveError && <p className="save-error" role="alert">{saveError}</p>}
        <section className="toolbar" aria-label="Problem filters">
          <TextInput label="Search problems" type="search" value={filters.query}
            onChange={(value) => updateFilters({ query: value })}
            placeholder="Search by title…" startIcon="search" width="100%" />
          <section className="mobile-topic" aria-label="Topic filter">
            <Selector label="Topic" value={filters.topic} width="100%"
              options={[{ value: all, label: "All topics" }, ...topics.keys()]}
              onChange={(value) => updateFilters({ topic: value })} />
          </section>
          <Selector label="Difficulty" value={filters.difficulty} options={difficulties}
            onChange={(value) => updateFilters({ difficulty: value })} width="100%" />
          <Selector label="Solved status" value={filters.solved} options={solvedOptions}
            onChange={(value) => updateFilters({ solved: value })} width="100%" />
          <Selector label="Revise later" value={filters.revise} options={revisionOptions}
            onChange={(value) => updateFilters({ revise: value })} width="100%" />
        </section>

        <header className="results-heading">
          <p role="status">{isFiltered ? `${matches.length} of ${problems.length} problems` : `${problems.length} problems`}</p>
          {isFiltered && (
            <Button size="sm" variant="ghost" label="Clear filters"
              onClick={() => updateFilters(defaultFilters)} />
          )}
        </header>

        {matchingTopics.length === 0 && (
          <section className="empty-state" aria-labelledby="no-problems">
            <FiSearch aria-hidden="true" />
            <h2 id="no-problems">No matching problems</h2>
            <p>Try a different search or clear your filters.</p>
          </section>
        )}

        {matchingTopics.map(([topic, rows], index) => {
          const topicProblems = topics.get(topic) ?? [];
          const solvedCount = topicProblems.filter(({ id }) => progress[id]?.solved).length;
          const expanded = openTopics[topic] ?? (isFiltered || index === 0);
          return (
              <Collapsible key={topic} className="topic-section" chevronPosition="start"
                isOpen={expanded}
                onOpenChange={(isOpen) => setOpenTopics((current) => ({ ...current, [topic]: isOpen }))}
                trigger={
                  <span className="section-label">
                    <span className="section-title">{topic}</span>
                    <span className="section-count" aria-label={`${solvedCount} of ${topicProblems.length} solved`}>
                      {solvedCount} / {topicProblems.length} solved
                    </span>
                  </span>
                }>
                {expanded && <ul className="problem-list">
                  {rows.map((problem) => (
                    <li className="problem-row" key={problem.id} data-problem-id={problem.id}
                      id={"problem-" + problem.id} tabIndex={-1} data-picked={picked === problem.id}>
                      <span className="problem-order" aria-hidden="true">{String(problem.order).padStart(3, "0")}</span>
                      <section className="problem-description">
                        <h3>{problem.title}</h3>
                        <ul className="problem-sources">
                          {problem.sources.map((source) => (
                            <li key={source}><Badge label={sourceLabels[source] ?? source} /></li>
                          ))}
                        </ul>
                        {problem.note && <p className="problem-note">{problem.note}</p>}
                      </section>
                      <span className="difficulty" data-level={problem.difficulty}>{problem.difficulty}</span>
                      <ProblemLinks problem={problem} />
                      <ProblemProgress title={problem.title} progress={progress[problem.id] ?? emptyProgress(problem.id)}
                        pending={pending[problem.id]} draft={drafts[problem.id]} noteSaved={Boolean(savedNotes[problem.id])}
                        onEdit={(value) => setDrafts((current) => ({ ...current, [problem.id]: value }))}
                        onSave={(change) => void updateProgress(problem, change)} />
                    </li>
                  ))}
                </ul>}
              </Collapsible>
          );
        })}
      </section>
    </section>
    </TrackerMotion>
  );
}
