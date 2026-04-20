import React, { type ErrorInfo, type ReactNode } from 'react';
import { recordRenderError } from '../../otel';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class OtelErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    recordRenderError(error, info.componentStack ?? '');
  }

  render(): ReactNode {
    const { children, fallback } = this.props;
    const { hasError } = this.state;
    return hasError ? fallback ?? null : children;
  }
}
