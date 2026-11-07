import React from 'react';
import { ShieldAlert, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[TRUSTORA UI ErrorBoundary Caught]:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F8FA] flex items-center justify-center p-6 text-[#171717]">
          <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-[#E3E3E7] shadow-card text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#FDF0EE] text-[#D9534F] border border-[#F8CBC8] flex items-center justify-center mx-auto shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#171717]">Workspace Interface Refresh Required</h2>
            <p className="text-xs text-[#666666] leading-relaxed">
              TRUSTORA encountered a temporary rendering condition while updating the brand interface. You can retry immediately or refresh the application.
            </p>
            {this.state.error?.message && (
              <div className="p-2.5 rounded-lg bg-[#F8F8FA] border border-[#E3E3E7] text-[11px] font-mono text-[#D9534F] text-left break-words max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button
                onClick={this.handleRetry}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#7764B8] hover:bg-[#6653A5] text-white text-xs font-semibold shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#171717] text-xs font-semibold shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Page</span>
              </button>
              <a
                href="/dashboard"
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F8FA] border border-[#E3E3E7] text-[#666666] hover:text-[#171717] text-xs font-semibold shadow-subtle flex items-center justify-center space-x-1.5 transition-all"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

