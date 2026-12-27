import striverSolutions from "../data/striver-solutions.json" with { type: "json" };
import neetcodeResources from "../data/neetcode-resources.json" with { type: "json" };

type ResourceFields = {
  id: string;
  title: string;
  leetcodeUrl: string | null;
  leetcodePremium: boolean;
  leetcodeMatch: string | null;
  neetcodeUrl: string | null;
  striverUrl: string | null;
  youtubeUrl: string | null;
  youtubeSource: string | null;
};

const striverById: Partial<Record<string, string>> = striverSolutions;
const neetcodeById: Partial<Record<string, { practice?: string; video?: string }>> = neetcodeResources;

export function problemResources(problem: ResourceFields) {
  const leetcode = problem.leetcodePremium ? null : problem.leetcodeUrl;
  const neetcode = neetcodeById[problem.id];
  const neetcodePractice = problem.neetcodeUrl ?? neetcode?.practice;
  const practice = leetcode
    ? { href: leetcode, provider: "LeetCode", similar: problem.leetcodeMatch === "similar" }
    : neetcodePractice
      ? { href: neetcodePractice, provider: "NeetCode" }
      : problem.striverUrl
        ? { href: problem.striverUrl, provider: "Take U Forward" }
        : null;

  const striverVideo = striverById[problem.id] ??
    (problem.youtubeSource === "striver" ? problem.youtubeUrl : null);
  const neetcodeSolution = neetcode?.video ??
    (problem.youtubeSource === "neetcode" ? problem.youtubeUrl : null) ??
    neetcodePractice?.replace(/\/question(?=\/|\?|$)/, "/solution");
  const solution = striverVideo
    ? { href: striverVideo, provider: "Take U Forward" }
    : neetcodeSolution
      ? { href: neetcodeSolution, provider: "NeetCode" }
      : null;
  return { practice, solution };
}
