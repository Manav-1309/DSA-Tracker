import type { CSSProperties } from "react";

function spiralDust(arm: number) {
  return Array.from({ length: 155 }, (_, index) => {
    const radius = 3 + ((index * 67 + arm * 13) % 151) / 3.4;
    const jitter = (((index * 71 + arm * 23) % 107) - 53) / 53;
    const angle = arm * 2 * Math.PI / 3 + radius * 0.112 + jitter * 0.32;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 0.48 - x * 0.26 + jitter * 1.3;
    return `${x.toFixed(2)}vmin ${y.toFixed(2)}vmin 0 var(--dust-ink)`;
  }).join(", ");
}

const spiral = [0, 1, 2].map(spiralDust);

export function LoginGalaxyDust() {
  return <div className="login-galaxy-dust" aria-hidden="true">
    {spiral.map((boxShadow, arm) => <i key={arm} style={{ boxShadow } as CSSProperties} />)}
  </div>;
}
