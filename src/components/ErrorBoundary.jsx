import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="p-4 bg-error/10 border border-error/30 rounded-lg">
        <h2 className="text-error font-semibold mb-2">Something went wrong</h2>
        <p className="text-error">{this.state.error.message}</p>
        <button
          type="button"
          className="mt-4 px-4 py-2 bg-error text-on-accent rounded hover:bg-error/90"
          onClick={() => window.location.reload()}
        >
          Reload Page
        </button>
      </div>
    );
  }
}
