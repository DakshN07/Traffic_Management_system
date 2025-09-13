'use client';

import dynamic from 'next/dynamic';
import { Intersection } from '@/types/traffic';
import { Suspense, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface TrafficMapClientProps {
  intersections: Intersection[];
  selectedIntersectionId?: string | null;
  onSelectIntersection?: (id: string) => void;
  className?: string;
}

// Dynamically import the TrafficMap component with SSR disabled
const TrafficMap = dynamic(
  () => import('./traffic-map').then(mod => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-gray-100 animate-pulse rounded-lg flex items-center justify-center">
        <div className="text-gray-500">Loading map...</div>
      </div>
    ),
  }
);

export function TrafficMapClient({
  intersections,
  selectedIntersectionId,
  onSelectIntersection,
  className = 'h-[600px]', // Default height if not provided
}: TrafficMapClientProps) {
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component is mounted before rendering to avoid hydration issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className={cn("bg-gray-100 rounded-lg flex items-center justify-center", className)}>
        <div className="text-gray-500">Initializing map...</div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-full", className)}>
      <Suspense 
        fallback={
          <div className="h-full w-full bg-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-gray-500">Loading traffic data...</div>
          </div>
        }
      >
        <TrafficMap
          intersections={intersections}
          selectedIntersectionId={selectedIntersectionId}
          onSelectIntersection={onSelectIntersection}
          className="h-full w-full rounded-lg overflow-hidden"
        />
      </Suspense>
    </div>
  );
}
