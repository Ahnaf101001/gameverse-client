import { Component } from "react";
import PropTypes from "prop-types";

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl">GameVerse hit a problem</h1>
        <p className="muted">Reload the page to continue. Your cart is saved.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}

ErrorBoundary.propTypes = { children: PropTypes.node };

export default ErrorBoundary;
