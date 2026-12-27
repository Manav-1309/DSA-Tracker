import { Link } from "@astryxdesign/core/Link";
import { FiExternalLink } from "react-icons/fi";
import { SiLeetcode } from "react-icons/si";
import { FaYoutube } from "react-icons/fa";
import type problems from "@/data/problems.json";
import { problemResources } from "@/lib/problem-resources";

export type Problem = (typeof problems)[number];

export function ProblemLinks({ problem }: { problem: Problem }) {
  const { practice, solution } = problemResources(problem);
  const { title } = problem;

  return (
    <section className="problem-links">
      {practice && (
        <Link className="resource practice-link" href={practice.href} target="_blank" rel="noopener noreferrer"
          label={`Practice ${title} on ${practice.provider}${practice.similar ? " (similar problem)" : ""}`}>
          {practice.provider === "LeetCode" ? <SiLeetcode aria-hidden="true" /> : <FiExternalLink aria-hidden="true" />}
          {practice.similar && <span className="qualifier">Similar</span>}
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
