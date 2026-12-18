import { useCallback, useEffect, useRef, useState } from 'react';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export function useApi(fetcher, deps = [], options = {}) {
  const { immediate = true, showErrorToast = false, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const { toast } = useToast();

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current(...args);
      setData(result);
      return result;
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      if (showErrorToast) {
        toast.error('Request failed', message);
      }
      return null;
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return { data, setData, loading, error, refetch: execute };
}
