"use client";

import { Component, type ReactNode } from "react";

export class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <p className="scene-message" role="status">The 3D preview is unavailable.</p>;
    return this.props.children;
  }
}
