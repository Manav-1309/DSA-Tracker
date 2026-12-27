import type { Problem } from "../problem-links";

export const starColors = { Easy: "#00B8A3", Medium: "#FFC01E", Hard: "#EF4743" };

export function galaxyTopics(problems: Problem[]) {
  const groups = new Map<string, Problem[]>();
  for (const problem of problems) {
    const group = groups.get(problem.topic);
    if (group) group.push(problem);
    else groups.set(problem.topic, [problem]);
  }
  return Array.from(groups, ([name, problems]) => ({ name, problems }));
}

export type GalaxyTopic = ReturnType<typeof galaxyTopics>[number];
