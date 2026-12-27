import { Link } from "@astryxdesign/core/Link";
import { FiExternalLink } from "react-icons/fi";
import { SiLeetcode } from "react-icons/si";
import { FaYoutube } from "react-icons/fa";
import type problems from "@/data/problems.json";
import { problemResources } from "@/lib/problem-resources";

export type Problem = (typeof problems)[number];

export function ProblemLinks({ problem, showProvider = false }: { problem: Problem; showProvider?: boolean }) {
  const { practice, solution } = problemResources(problem);
  const { title } = problem;

  const practiceIcon = practice?.provider === "LeetCode" ? <SiLeetcode aria-hidden="true" /> : <FiExternalLink aria-hidden="true" />;
  const qualifier = practice?.similar && <span className="qualifier">Similar</span>;

  return (
    <section className="problem-links">
      {practice && (
        <Link className="resource practice-link" href={practice.href} target="_blank" rel="noopener noreferrer"
          label={`Practice ${title} on ${practice.provider}${practice.similar ? " (similar problem)" : ""}`}>
          {showProvider ? <span className="practice-content">
            {practiceIcon}<span className="practice-provider">{practice.provider}</span>{qualifier}
          </span> : <>{practiceIcon}{qualifier}</>}
        </Link>
      )}
      {solution ? (
        <Link className="resource video-link" href={solution.href} target="_blank" rel="noopener noreferrer"
          label={`${solution.provider} solution for ${title}`}>
          <FaYoutube aria-hidden="true" />
        </Link>
      ) : <span className="resource video-link resource-fallback" role="img"
        aria-label={`No verified video solution for ${title}`} title="No verified video solution">
        <FaYoutube aria-hidden="true" />
      </span>}
    </section>
  );
}
