import { Component } from "react";
import Alert from "./Alert";
import Button from "./Button";
import Text from "./Text";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Alert className="m-6 space-y-3 p-6">
        <Text variant="title">Something went wrong</Text>
        <Text>{this.state.error.message}</Text>
        <Button variant="danger" onClick={() => window.location.reload()}>
          Reload Page
        </Button>
      </Alert>
    );
  }
}
