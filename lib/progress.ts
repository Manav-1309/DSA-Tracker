export type Progress = {
  problem_id: string;
  solved: boolean;
  solved_at: string | null;
  revise: boolean;
  my_note: string;
};

export type ProgressChange =
  | { field: "solved" | "revise"; value: boolean }
  | { field: "my_note"; value: string };

export const maxNoteLength = 5000;
export const progressColumns = "problem_id, solved, solved_at, revise, my_note";

export type ProgressByProblem = Partial<Record<string, Progress>>;

export function emptyProgress(problemId: string): Progress {
  return { problem_id: problemId, solved: false, solved_at: null, revise: false, my_note: "" };
}
