"use client";

import { Component, type ReactNode } from "react";

/**
 * Renders `fallback` when a child throws, for example when a texture or font
 * file has not been added yet and its loader 404s.
 */
export class AssetBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
