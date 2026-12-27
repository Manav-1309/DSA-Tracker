"use client";

import Link from "next/link";
import { FiTerminal } from "react-icons/fi";
import { SiLeetcode } from "react-icons/si";
import { Button } from "@astryxdesign/core/Button";
import { signOut } from "./progress-actions";
import { TrackerPageMenu } from "./tracker-page-menu";

export function TrackerHeader({ dashboard, navigate }: { dashboard: boolean; navigate: (path: string) => void }) {
  return (
    <>
      <a className="skip-link" href="#tracker-main">Skip to main content</a>
      <header className="masthead">
        <div className="masthead-inner">
          <Link href="/" onNavigate={(event) => { event.preventDefault(); navigate("/"); }}
            className="tracker-brand" aria-label="DSA Tracker problem sheet">
            <span className="brand-mark" aria-hidden="true"><FiTerminal /></span>
            <span className="brand-name">DSA Tracker</span>
          </Link>
          <nav className="tracker-nav" aria-label="Tracker navigation">
            <a className="tracker-nav-link potd-link" href="/potd" target="_blank" rel="noopener noreferrer"
              aria-label="LeetCode Problem of the Day"><SiLeetcode aria-hidden="true" /><span>Daily problem</span></a>
            <TrackerPageMenu dashboard={dashboard} navigate={navigate} />
            <form action={signOut}><Button label="Sign out" variant="ghost" type="submit" size="sm" /></form>
          </nav>
        </div>
      </header>
    </>
  );
}
