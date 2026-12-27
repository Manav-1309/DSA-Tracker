import type { CSSProperties } from "react";

export const levels = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = typeof levels[number];

export function SolvedWheel({ counts, revising, onSelect }: {
  counts: { level: Difficulty; solved: number; total: number }[];
  revising: number;
  onSelect: (level: Difficulty) => void;
}) {
  const total = counts.reduce((sum, row) => sum + row.total, 0);
  const solved = counts.reduce((sum, row) => sum + row.solved, 0);
  const circumference = 2 * Math.PI * 84;

  return (
    <section className="galaxy-card galaxy-wheel-card" aria-labelledby="galaxy-wheel-title">
      <h2 id="galaxy-wheel-title">Solved problems</h2>
      <div className="galaxy-wheel-content">
        <div className="galaxy-wheel">
          <div className="galaxy-wheel-orbits" aria-hidden="true"><i /><i /></div>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {counts.map(({ level, solved, total: size }, index) => {
              if (!size) return null;
              const preceding = counts.slice(0, index).reduce((sum, row) => sum + row.total, 0);
              const length = Math.max(0, circumference * size / total - 8);
              const angle = -90 + 360 * preceding / total + 2.7;
              return <g key={level} data-level={level} transform={`rotate(${angle} 100 100)`}>
                <circle className="galaxy-wheel-track" cx="100" cy="100" r="84"
                  strokeDasharray={`${length} ${circumference}`} />
                <circle className="galaxy-wheel-fill" cx="100" cy="100" r="84"
                  style={{ "--orbit-circumference": circumference, "--orbit-progress": length * solved / size } as CSSProperties}
                  opacity={solved ? 1 : 0} />
              </g>;
            })}
          </svg>
          <div className="galaxy-wheel-label">
            <p><strong>{solved}</strong> / {total}</p>
            <span>Solved</span>
            <small>{revising} to revise</small>
          </div>
        </div>
        <div className="galaxy-wheel-levels">
          {counts.map(({ level, solved, total }) => <button type="button" key={level} data-level={level}
            aria-label={`Filter ${level}, ${solved} of ${total} solved`} onClick={() => onSelect(level)}>
            <span>{level}</span><strong>{solved} / {total}</strong>
          </button>)}
        </div>
      </div>
    </section>
  );
}
