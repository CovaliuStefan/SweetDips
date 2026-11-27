import React from 'react';

// A crash in one component shows a message instead of a blank page.
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error('UI error:', error, info.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem' }}>Ceva nu a mers bine</h1>
          <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>Pagina a întâmpinat o eroare. De obicei o reîncărcare o rezolvă.</p>
          <button type="button" className="btn" onClick={() => window.location.assign('/')}>Înapoi la prima pagină</button>
        </div>
      </div>
    );
  }
}
