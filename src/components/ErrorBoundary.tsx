import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="paper-grid flex min-h-screen items-center justify-center p-4 text-[#111318]">
          <div className="ink-card max-w-md rounded-2xl p-6 text-center">
            <h1 className="font-display text-2xl font-extrabold">Something went sideways</h1>
            <p className="mt-2 text-sm text-slate-600">
              The game caught a runtime error instead of crashing silently. Your saved progress is safe.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="ink-btn mt-5 rounded-xl bg-[#1D4ED8] px-6 py-3 font-display text-base font-extrabold text-white"
            >
              Recover Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
