import { Component, type ReactNode } from "react";

/** If the 3D scene throws (e.g. WebGL context lost), hide it and let the photo hero show. */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.warn("Hero 3D scene unavailable, showing photo instead.", error);
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
