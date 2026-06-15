import { Component, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: unknown) {
    // eslint-disable-next-line no-console
    console.error('[App error]', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen grid place-items-center bg-ivory-50 px-6 py-12 relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-radial-blush" />
          <div className="max-w-xl w-full card-luxe-hairline p-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 text-rose-600 px-3 py-1 text-[10px] uppercase tracking-[0.32em] border border-rose-100">
              <AlertTriangle className="h-3 w-3" />
              Unexpected Error
            </div>
            <h1 className="mt-4 font-serif text-[28px] text-graphite-900 tracking-editorial">Something went wrong</h1>
            <p className="mt-2 text-[13.5px] text-graphite-500">
              The app crashed while rendering. Open the browser console for the full stack trace.
            </p>
            <pre className="mt-5 rounded-xl bg-graphite-900 text-ivory-50 p-4 text-[11.5px] overflow-x-auto max-h-64 font-mono">
              {this.state.error.message}
              {this.state.error.stack ? `\n\n${this.state.error.stack}` : ''}
            </pre>
            <button onClick={() => location.reload()} className="btn-primary mt-6">
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
