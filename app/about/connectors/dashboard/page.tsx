import { Suspense } from 'react';
import ConnectorDashboard from './ConnectorDashboard';

export default function ConnectorDashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f5f3ee]" aria-label="Loading connector dashboard" />}>
      <ConnectorDashboard />
    </Suspense>
  );
}
