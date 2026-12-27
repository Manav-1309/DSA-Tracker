import type { CSSProperties } from "react";

export type TopicProgress = { topic: string; solved: number; total: number };

const shortLabels: Record<string, string> = {
  "Arrays & hashing": "Arrays",
  "Stacks & queues": "Stacks",
  "Binary trees & BSTs": "Trees",
  "Heaps & priority queues": "Heaps",
  "Recursion & backtracking": "Backtracking",
  "Graphs: traversal & connectivity": "Graph traversal",
  "Graphs: paths & spanning trees": "Graph paths",
  "Greedy & intervals": "Greedy",
  "Math & geometry": "Math",
  "Bit manipulation": "Bit",
  "String matching": "Strings",
};

const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function dustShadows(layer: number) {
  return Array.from({ length: 140 }, (_, star) => {
    const index = star * 3 + layer;
    const distance = 0.12 + ((index * 139) % 421) / 500;
    const angle = distance * 11 + (index % 3) * Math.PI * 2 / 3;
    const drift = ((index * 53) % 131 - 65) / 65;
    const x = Math.cos(angle + drift * 0.44) * distance * 41;
    const y = Math.sin(angle + drift * 0.28) * distance * 112 + drift * 17;
    return `${x.toFixed(2)}cqw ${y.toFixed(1)}px 0 var(--dust-color)`;
  }).join(", ");
}

const dust = [0, 1, 2].map(dustShadows);

export function ConstellationBar({ topics, selected, onSelect }: {
  topics: TopicProgress[];
  selected: string;
  onSelect: (topic: string) => void;
}) {
  return (
    <div className="constellation-banner">
      <div className="constellation-dust" aria-hidden="true">
        {dust.map((boxShadow, index) => <i key={index} style={{ boxShadow }} />)}
      </div>
      <nav className="constellation" aria-label="Filter by topic">
        <ul className="constellation-track">
          {topics.map(({ topic, solved, total }, index) => {
            const starCount = Math.min(15, total);
            const litStars = Math.ceil(solved / total * starCount);
            return (
              <li key={topic} style={{ "--cluster-hue": 193 + Math.min(index * 8, 134) } as CSSProperties}>
                <button type="button" className="constellation-topic" title={topic}
                  aria-label={`${topic}, ${solved} of ${total} solved`}
                  aria-pressed={selected === topic} onClick={() => onSelect(topic)}>
                  <span className="constellation-cluster" aria-hidden="true">
                    {Array.from({ length: starCount }, (_, star) => {
                      const angle = star * goldenAngle + index * 2.05;
                      const distance = 27 * Math.sqrt((star + 0.65) / starCount);
                      return <i key={star} data-lit={star < litStars} style={{
                        "--star-x": `${(Math.cos(angle) * distance).toFixed(2)}px`,
                        "--star-y": `${(Math.sin(angle) * distance * 0.74).toFixed(2)}px`,
                        "--star-size": `${3 + (star * 13 + index * 7) % 3}px`,
                      } as CSSProperties} />;
                    })}
                  </span>
                  <span className="constellation-label" aria-hidden="true">{shortLabels[topic] ?? topic}</span>
                  <span className="constellation-count" aria-hidden="true">{solved}/{total}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
