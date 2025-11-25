import React, { Component, ErrorInfo, ReactNode } from 'react';
import { errorReporter } from '@/lib/errorReporter';
import { ErrorFallback } from './ErrorFallback';
import { Button } from './ui/button';
interface Props {
  children: ReactNode;
  userRole?: string; // Add userRole for context
}
interface State {
  hasError: boolean;
  error: Error | null;
}
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };
  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    errorReporter.report({
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      source: 'react-error-boundary',
      error: error,
      level: "error",
      // Include user role in error report for better context
      context: { userRole: this.props.userRole || 'unknown' }
    });
  }
  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };
  public render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title="Something went wrong"
          message="An unexpected application error occurred. Please try again."
          error={this.state.error}
          statusMessage="Application-level error detected"
        >
          <Button onClick={this.handleRetry} className="mt-4">
            Retry
          </Button>
        </ErrorFallback>
      );
    }
    return this.props.children;
  }
}