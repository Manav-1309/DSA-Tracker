"use client";

import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import { FiCheck, FiList, FiTrendingUp, FiUser } from "react-icons/fi";

import { siteName } from "./brand";

import type { MouseEvent } from "react";

export function TrackerPageMenu({ dashboard, navigate }: { dashboard: boolean; navigate: (path: string) => void }) {
  const switchTo = (path: string) => (event: MouseEvent) => {
    event.preventDefault();
    navigate(path);
  };
  return <DropdownMenu
    button={{ label: "Switch tracker page", icon: <FiUser aria-hidden="true" />, isIconOnly: true, variant: "ghost" }}
    items={[
      { label: siteName, href: "/", onClick: switchTo("/"), icon: <FiList aria-hidden="true" />,
        endContent: !dashboard ? <FiCheck aria-label="Current page" /> : undefined },
      { label: "Dashboard", href: "/dashboard", onClick: switchTo("/dashboard"), icon: <FiTrendingUp aria-hidden="true" />,
        endContent: dashboard ? <FiCheck aria-label="Current page" /> : undefined },
    ]}
  />;
}
