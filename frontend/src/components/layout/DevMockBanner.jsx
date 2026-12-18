import { useEffect, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { subscribeMockedEndpoints } from '../../services/api';

export function DevMockBanner() {
  const [endpoints, setEndpoints] = useState([]);

  useEffect(() => {
    return subscribeMockedEndpoints(setEndpoints);
  }, []);

  if (endpoints.length === 0) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-medium text-amber-900"
    >
      <FlaskConical className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <span>
        <strong>DEV MODE:</strong> using mock data for{' '}
        <span className="font-mono font-semibold">{endpoints.join(', ')}</span>
      </span>
    </div>
  );
}
