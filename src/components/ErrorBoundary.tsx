import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Shardbound Hero runtime error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0e1418] p-6 text-center text-[#f3ede0]">
          <h1 className="font-display text-2xl font-bold text-[#f2c977]">Shardbound Hero</h1>
          <p className="mt-2 max-w-md text-xs text-[#cfc9b8]">
            Something interrupted the realm ({this.state.message}). Your saved progress in browser storage is safe.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xs bg-[#d4a24c] px-6 py-2.5 text-sm font-bold text-[#0e1418] hover:bg-[#f2c977]"
          >
            Reload Game
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
