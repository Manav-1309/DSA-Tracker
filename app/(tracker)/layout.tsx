import type { ReactNode } from "react";
import problems from "@/data/problems.json";
import { loadTracker } from "@/lib/tracker-data";
import { TrackerWorkspace } from "../tracker-workspace";

export default async function TrackerLayout({ children }: { children: ReactNode }) {
  const { userId, progress } = await loadTracker();
  return (
    <TrackerWorkspace key={userId} userId={userId} problems={problems} initialProgress={progress}>
      {children}
    </TrackerWorkspace>
  );
}
