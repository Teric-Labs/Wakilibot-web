/**
 * End-to-end request tracing for the public web app.
 *
 * Every axios/fetch request gets an X-Request-ID. The backend and agent echo
 * the same ID in the response header, so a user-visible failure can be traced
 * in the dashboard's System Health page by pasting the ID into the log search.
 * The last ID is also kept in memory for error screens/debugging.
 */
const HEADER = 'X-Request-ID';

let lastRequestId = null;
let installed = false;

export const newRequestId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  }
  return `web-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
};

export const rememberRequestId = (requestId) => {
  if (requestId) lastRequestId = requestId;
  return requestId;
};

export const getLastRequestId = () => lastRequestId;

// The axios instance is passed in by the caller (src/index.js) rather than
// required here: CRA's webpack treats axios's `.cjs` build as a static asset,
// so `require('axios')` returns a file URL string, and a top-level import
// would pull axios's ESM build into component tests that import this module.
export const installRequestTracing = (axios) => {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  if (axios && axios.interceptors) installAxiosTracing(axios);
  installFetchTracing();
};

const installAxiosTracing = (axios) => {
  axios.interceptors.request.use((config) => {
    config.headers = config.headers || {};
    if (!config.headers[HEADER]) config.headers[HEADER] = newRequestId();
    return config;
  });

  axios.interceptors.response.use(
    (response) => {
      rememberRequestId(
        response.headers?.['x-request-id'] || response.config?.headers?.[HEADER]
      );
      return response;
    },
    (error) => {
      const requestId =
        error.response?.headers?.['x-request-id'] || error.config?.headers?.[HEADER];
      rememberRequestId(requestId);
      if (requestId) {
        console.error(`[trace] request failed (${requestId}):`, error.message);
      }
      return Promise.reject(error);
    }
  );
};

const installFetchTracing = () => {
  if (typeof window.fetch === 'function') {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
      const baseHeaders = init.headers || (input instanceof Request ? input.headers : undefined);
      const headers = new Headers(baseHeaders);
      if (!headers.has(HEADER)) headers.set(HEADER, newRequestId());
      const requestId = headers.get(HEADER);
      try {
        const response = await originalFetch(input, { ...init, headers });
        const responseId = response.headers.get('x-request-id') || requestId;
        rememberRequestId(responseId);
        if (!response.ok) {
          console.error(`[trace] request failed (${responseId}):`, response.status, response.url);
        }
        return response;
      } catch (error) {
        rememberRequestId(requestId);
        console.error(`[trace] network error (${requestId}):`, error.message);
        throw error;
      }
    };
  }
};

const trace = {
  newRequestId,
  rememberRequestId,
  getLastRequestId,
  installRequestTracing,
};

export default trace;
