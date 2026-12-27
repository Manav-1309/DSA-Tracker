import { useEffect, useRef, useState } from "react";

export const levels = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = typeof levels[number];

export function SolvedWheel({ counts, revising, selected, onSelect }: {
  counts: { level: Difficulty; solved: number; total: number }[];
  revising: number;
  selected: string;
  onSelect: (level: Difficulty) => void;
}) {
  const wheel = useRef<HTMLElement>(null);
  const [pastWheel, setPastWheel] = useState(false);
  const total = counts.reduce((sum, row) => sum + row.total, 0);
  const solved = counts.reduce((sum, row) => sum + row.solved, 0);
  useEffect(() => {
    if (!wheel.current) return;
    const observer = new IntersectionObserver(([entry]) => setPastWheel(
      !entry.isIntersecting && entry.boundingClientRect.bottom <= 0,
    ));
    observer.observe(wheel.current);
    return () => observer.disconnect();
  }, []);
  const circumference = 2 * Math.PI * 84;
  return (
    <>
      {pastWheel && <div className="sticky-progress" aria-label="Overall progress">
        <span>{solved} / {total} solved</span><progress value={solved} max={total} />
      </div>}
      <section ref={wheel} className="dashboard-card wheel-card" aria-label="Solved problems">
        <div className="wheel">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {counts.map(({ level, solved, total: size }, index) => {
              const preceding = counts.slice(0, index).reduce((sum, row) => sum + row.total, 0);
              const length = Math.max(0, circumference * .75 * size / total - 7);
              const angle = 135 + 270 * preceding / total;
              return <g key={level} data-level={level} transform={`rotate(${angle} 100 100)`}
                onClick={() => onSelect(level)}>
                <circle className="wheel-track" cx="100" cy="100" r="84" strokeDasharray={`${length} ${circumference}`} />
                {solved > 0 && <circle className="wheel-fill" cx="100" cy="100" r="84"
                  strokeDasharray={`${length * solved / size} ${circumference}`} />}
              </g>;
            })}
          </svg>
          <div className="wheel-label"><div><strong data-count={solved}>{solved}</strong><small> / {total}</small></div>
            <span>✓ Solved</span><small>{revising} to revise</small>
          </div>
        </div>
        <div className="wheel-levels">
          {counts.map(({ level, solved, total }) => <button type="button" key={level} data-level={level}
            aria-pressed={selected === level} aria-label={`Filter ${level}, ${solved} of ${total} solved`}
            onClick={() => onSelect(level)}><span>{level}</span><strong><span data-count={solved}>{solved}</span> / {total}</strong></button>)}
        </div>
      </section>
    </>
  );
}
