import React from 'react';
import { logError } from '../utils/errorLogger.js';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    logError('ErrorBoundary', error, {
      componentStack: info?.componentStack || '',
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: '#fff4e2',
            color: '#6d2f24',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '480px' }}>
            <h1 style={{ marginBottom: '0.5rem' }}>Something went wrong</h1>
            <p style={{ color: '#59483d', marginBottom: '1.25rem' }}>
              {this.state.message}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
