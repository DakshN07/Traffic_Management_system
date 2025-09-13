'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Intersection } from '@/types/traffic';
import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => {
    const { Marker } = mod;
    return function CustomMarker(props: any) {
      return <Marker {...props} />;
    };
  }),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

// Marker styling constants
const MARKER_STYLES = {
  size: 24,
  anchor: 12,
  popupOffset: [0, -24] as [number, number],
};

interface TrafficMapProps {
  intersections: Intersection[];
  selectedIntersectionId?: string | null;
  onSelectIntersection?: (id: string) => void;
  className?: string;
}

// Default coordinates for Bangalore, India
const DEFAULT_CENTER: [number, number] = [12.9716, 77.5946];
const DEFAULT_ZOOM = 12;

// Helper function to merge class names
function cn(...classes: (string | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

const TrafficMap: React.FC<TrafficMapProps> = ({
  intersections,
  selectedIntersectionId,
  onSelectIntersection,
  className,
}) => {
  const mapRef = React.useRef(null);
  const [mapReady, setMapReady] = React.useState(false);

  React.useEffect(() => {
    // Set map as ready after component mounts
    setMapReady(true);
  }, []);

  const handleNodeClick = React.useCallback((id: string) => {
    onSelectIntersection?.(id);
  }, [onSelectIntersection]);

  // Get color based on status
  const getStatusColor = (status: string) => {
    return {
      'green': 'bg-emerald-500',
      'yellow': 'bg-yellow-500',
      'red': 'bg-red-500',
    }[status] || 'bg-gray-500';
  };

  useEffect(() => {
    // Fix for Leaflet's default icon issue in Next.js
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }, []);

  if (typeof window === 'undefined' || !mapReady) {
    return (
      <div className={cn(
        'relative w-full h-[500px] bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center',
        className
      )}>
        <div className="animate-pulse text-gray-500">Loading map...</div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-[500px] rounded-xl overflow-hidden bg-white", className)} style={{ zIndex: 1 }}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: '100%', width: '100%', zIndex: 10 }}
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {intersections.map((intersection) => {
          const [lat, lng] = intersection.position;
          const color = getStatusColor(intersection.status);
          const isSelected = intersection.id === selectedIntersectionId;
          
          return (
            <Marker 
              key={intersection.id}
              position={[lat, lng]}
              eventHandlers={{
                click: () => handleNodeClick(intersection.id),
              }}
              icon={L.divIcon({
                html: `
                  <div class="relative ${isSelected ? 'ring-2 ring-blue-500' : ''}">
                    <div class="w-6 h-6 ${color} rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg border-2 border-white">
                      ${intersection.queueLength}
                    </div>
                    <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-t-white border-l-transparent border-r-transparent"></div>
                  </div>
                `,
                className: 'custom-marker',
                iconSize: [MARKER_STYLES.size, MARKER_STYLES.size],
                iconAnchor: [MARKER_STYLES.anchor, MARKER_STYLES.size],
                popupAnchor: MARKER_STYLES.popupOffset,
              })}
            >
              <Popup>
                <div className="text-sm font-medium">
                  <div className="font-bold">{intersection.name}</div>
                  <div>Queue: {intersection.queueLength} vehicles</div>
                  <div className="capitalize">Status: {intersection.status}</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      <div className="absolute bottom-4 right-4 bg-white p-2 rounded-lg shadow-md z-20 text-xs">
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
          <span>Free Flow</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
          <span>Moderate</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
          <span>Congested</span>
        </div>
      </div>
    </div>
  );
};

export default TrafficMap;
