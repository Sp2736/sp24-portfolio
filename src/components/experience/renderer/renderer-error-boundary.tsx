"use client";

import { Component, type ReactNode } from "react";

export type RendererErrorBoundaryProps = {
  attempt: number;
  fallback: ReactNode;
  onError: (error: Error) => void;
  children: ReactNode;
};

type RendererErrorBoundaryState = {
  hasError: boolean;
};

export class RendererErrorBoundary extends Component<
  RendererErrorBoundaryProps,
  RendererErrorBoundaryState
> {
  state: RendererErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RendererErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: RendererErrorBoundaryProps): void {
    if (prevProps.attempt !== this.props.attempt && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error): void {
    this.props.onError(error);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
