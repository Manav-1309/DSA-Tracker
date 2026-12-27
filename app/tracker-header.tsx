"use client";

import Link from "next/link";
import Image from "next/image";
import brandIcon from "./icon.svg";
import brandWordmark from "./brand-wordmark.svg";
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
            <Image className="brand-lockup" src={brandWordmark} alt="" sizes="180px" />
            <Image className="brand-symbol" src={brandIcon} alt="" sizes="32px" />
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
