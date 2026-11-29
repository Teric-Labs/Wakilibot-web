import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { installRequestTracing } from './services/trace';

// Attach X-Request-ID to every outbound call so dashboard traces can follow a
// user action from the browser through the API and the Wakilibot agent.
installRequestTracing();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);