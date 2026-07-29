// ErrorBoundary.js
// Catches React errors gracefully and shows a fallback UI

import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontFamily: "'Inter', sans-serif",
          background: '#f0f2f5',
          padding: '20px',
          textAlign: 'center',
        }}>
          <div style={{
            width: 64,
            height: 64,
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #E53E3E, #FC8181)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            color: '#fff',
            marginBottom: '20px',
          }}>
            !
          </div>
          <h2 style={{ color: '#2d3748', margin: '0 0 8px 0' }}>Something went wrong</h2>
          <p style={{ color: '#718096', fontSize: '14px', maxWidth: '400px', margin: '0 0 20px 0' }}>
            An unexpected error occurred. Please try refreshing the page.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              fontWeight: 600,
              color: '#fff',
              background: 'linear-gradient(135deg, #4A90D9, #357ABD)',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Refresh Page
          </button>
          {this.state.error && (
            <details style={{ marginTop: '16px', maxWidth: '600px' }}>
              <summary style={{ fontSize: '12px', color: '#a0aec0', cursor: 'pointer' }}>Error details</summary>
              <pre style={{
                fontSize: '11px',
                color: '#E53E3E',
                background: '#FFF5F5',
                padding: '12px',
                borderRadius: '8px',
                textAlign: 'left',
                overflowX: 'auto',
                marginTop: '8px',
              }}>
                {this.state.error.toString()}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;