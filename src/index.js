import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App';
import { installRequestTracing } from './services/trace';
import { initFaro } from './services/faro';

// Attach X-Request-ID to every outbound call so dashboard traces can follow a
// user action from the browser through the API and the Wakilibot agent.
installRequestTracing(axios);

// Browser telemetry to Grafana (no-op unless REACT_APP_FARO_URL is set).
initFaro({
  appName: 'web',
  traceUrls: [process.env.REACT_APP_BACKEND_URL, process.env.REACT_APP_AGENT_URL],
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);