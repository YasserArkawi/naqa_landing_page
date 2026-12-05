import { useEffect, useState } from 'react';

type Endpoint = 'contact-information' | 'partners';

function publicApiUrl(endpoint: Endpoint) {
  const configuredUrl = import.meta.env.VITE_CONTACT_API_URL?.trim();
  const url = new URL(configuredUrl || 'https://app.naqa.me', window.location.origin);

  if (url.pathname === '/') url.pathname = '/api/contact-information';
  if (endpoint === 'partners') {
    const contactPath = url.pathname.replace(/\/$/, '');
    url.pathname = contactPath.endsWith('/contact-information')
      ? contactPath.replace(/contact-information$/, 'partners')
      : '/api/partners';
    url.search = '';
    url.hash = '';
  }

  return url;
}

export function usePublicApi<T>(endpoint: Endpoint, readData: (data: unknown) => T) {
  const [data, setData] = useState<T | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let activeRequest: AbortController | undefined;

    async function load() {
      activeRequest?.abort();
      const request = new AbortController();
      activeRequest = request;
      const timeout = window.setTimeout(() => request.abort(), 5000);
      try {
        const response = await fetch(publicApiUrl(endpoint), {
          signal: request.signal,
          credentials: 'omit',
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Public API request failed');
        const result = readData(await response.json());
        if (activeRequest === request) {
          setData(result);
          setUnavailable(false);
        }
      } catch {
        if (activeRequest === request) {
          setData(null);
          setUnavailable(true);
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void load();
    window.addEventListener('focus', load);
    return () => {
      window.removeEventListener('focus', load);
      const request = activeRequest;
      activeRequest = undefined;
      request?.abort();
    };
  }, [endpoint, readData]);

  return { data, unavailable };
}
