import { Button } from "@astryxdesign/core/Button";
import { FiShuffle } from "react-icons/fi";
import type { Difficulty } from "./solved-wheel";

export function SheetTools({ counts, picked, message, onPick }: {
  counts: { level: Difficulty; solved: number; total: number }[];
  picked: boolean;
  message: string;
  onPick: () => void;
}) {
  const solved = counts.reduce((sum, count) => sum + count.solved, 0);
  const total = counts.reduce((sum, count) => sum + count.total, 0);

  return (
    <section className="sheet-summary picker" aria-label="Practice tools">
      <p className="sheet-summary-total"><strong>{solved}</strong> / {total} solved</p>
      <ul className="sheet-summary-levels" aria-label="Solved by difficulty">
        {counts.map(({ level, solved, total }) => <li key={level} data-level={level}>{level} {solved}/{total}</li>)}
      </ul>
      <p className="sheet-pick-result" role="status">{message}</p>
      <Button className="sheet-pick" label={picked ? "Pick another" : "Pick for me"}
        icon={<FiShuffle aria-hidden="true" />} onClick={onPick} />
    </section>
  );
}
