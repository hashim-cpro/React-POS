import { Component } from "react";
import { captureError } from "../../engine";
import Alert from "./Alert";
import Button from "./Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    captureError(error, { area: "page", context: { componentStack: info?.componentStack?.slice(0, 1500) ?? "" } });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="m-6 flex max-w-xl flex-col items-start gap-3">
        <Alert>
          <p className="font-semibold">This page stopped working.</p>
          <p>Your data is kept on this device. {this.state.error.message}</p>
          <p>A report was saved in Settings, under Reports.</p>
        </Alert>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    );
  }
}
