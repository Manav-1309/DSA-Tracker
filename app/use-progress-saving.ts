"use client";

import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { emptyProgress, type ProgressByProblem, type ProgressChange } from "@/lib/progress";
import { saveProgress } from "./progress-actions";
import type { Problem } from "./problem-links";

export function useProgressSaving(
  userId: string, progress: ProgressByProblem, setProgress: Dispatch<SetStateAction<ProgressByProblem>>,
) {
  const [pending, setPending] = useState<Partial<Record<string, ProgressChange["field"]>>>({});
  const activeSaves = useRef(new Set<string>());
  const [saveError, setSaveError] = useState("");

  async function save(problem: Problem, change: ProgressChange) {
    const { id, title } = problem;
    if (activeSaves.current.has(id)) return false;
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
        return false;
      }
      setProgress((current) => ({ ...current, [id]: result.row }));
      return true;
    } catch {
      setProgress((current) => ({ ...current, [id]: previous }));
      setSaveError(`${title}: Couldn’t save this change. Try again.`);
      return false;
    } finally {
      activeSaves.current.delete(id);
      setPending((current) => ({ ...current, [id]: undefined }));
    }
  }

  return { pending, saveError, save };
}
