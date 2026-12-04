// axios@1.8+ ships an ESM-only "main" entry that CRA's bundled Jest can't
// parse; mock it and pass the mock in, as src/index.js passes the real one.
import axios from 'axios';
import {
  getLastRequestId,
  installRequestTracing,
  newRequestId,
  rememberRequestId,
} from './trace';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

describe('request tracing', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('generates distinct, header-safe request ids', () => {
    const a = newRequestId();
    const b = newRequestId();
    expect(a).not.toEqual(b);
    expect(a).toMatch(/^[a-zA-Z0-9-]+$/);
  });

  it('remembers the latest request id', () => {
    rememberRequestId('abc123');
    expect(getLastRequestId()).toBe('abc123');
  });

  it('adds X-Request-ID to fetch calls and stores the server id', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      url: 'https://example.test/health',
      headers: new Headers({ 'x-request-id': 'server-id-1' }),
    });
    global.fetch = mockFetch;

    installRequestTracing(axios);
    expect(axios.interceptors.request.use).toHaveBeenCalledTimes(1);
    expect(axios.interceptors.response.use).toHaveBeenCalledTimes(1);
    await window.fetch('https://example.test/health');

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const init = mockFetch.mock.calls[0][1];
    expect(init.headers.get('X-Request-ID')).toBeTruthy();
    expect(getLastRequestId()).toBe('server-id-1');
  });
});
