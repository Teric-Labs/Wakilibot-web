import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App';
import { installRequestTracing } from './services/trace';

// Attach X-Request-ID to every outbound call so dashboard traces can follow a
// user action from the browser through the API and the Wakilibot agent.
installRequestTracing(axios);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);