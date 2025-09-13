'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Intersection = {
  id: number;
  name: string;
  status: 'red' | 'yellow' | 'green';
  waitTime: number;
  trafficLevel: string;
  lat?: number;
  lng?: number;
};

const DEFAULT_CENTER: [number, number] = [51.505, -0.09];
const DEFAULT_ZOOM = 13;

// Define some sample intersection locations around the center
const getIntersectionLocation = (index: number, total: number): [number, number] => {
  const angle = (index / total) * Math.PI * 2;
  const radius = 0.02; // Degrees of latitude/longitude
  return [
    DEFAULT_CENTER[0] + Math.sin(angle) * radius,
    DEFAULT_CENTER[1] + Math.cos(angle) * radius
  ];
};

// Create custom markers for each traffic light status
const createCustomIcon = (status: string) => {
  return L.divIcon({
    html: `
      <div class="relative">
        <div class="w-6 h-6 bg-white rounded-full border-2 border-gray-600 flex items-center justify-center">
          <div class="w-4 h-4 rounded-full ${
            status === 'green' ? 'bg-green-500' : 
            status === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
          } shadow-[0_0_10px_1px_${
            status === 'green' ? 'rgba(34,197,94,0.7)' : 
            status === 'yellow' ? 'rgba(234,179,8,0.7)' : 'rgba(239,68,68,0.7)'
          }]"></div>
        </div>
      </div>
    `,
    className: 'bg-transparent border-none',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

// Create a polyline to represent roads between intersections
const createRoads = (intersections: Intersection[]) => {
  const points = intersections.map((_, index) => {
    const [lat, lng] = getIntersectionLocation(index, intersections.length);
    return [lat, lng] as [number, number];
  });
  
  // Close the loop by adding the first point at the end
  if (points.length > 0) {
    points.push([...points[0]]);
  }
  
  return points;
};

export const TrafficMap = ({ intersections }: { intersections: Intersection[] }) => {
  useEffect(() => {
    // Initialize the map
    const map = L.map('map', {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: false,
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add intersections with traffic light status
    intersections.forEach((intersection, index) => {
      const [lat, lng] = getIntersectionLocation(index, intersections.length);
      
      const marker = L.marker([lat, lng], {
        icon: createCustomIcon(intersection.status),
        zIndexOffset: 1000,
      }).addTo(map);
      
      // Add popup with intersection info
      marker.bindPopup(`
        <div class="text-sm">
          <div class="font-semibold">${intersection.name}</div>
          <div class="flex items-center mt-1">
            <span class="inline-block w-2 h-2 rounded-full ${
              intersection.trafficLevel === 'high' ? 'bg-red-500' : 
              intersection.trafficLevel === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
            } mr-1"></span>
            <span>Wait: ${intersection.waitTime}s</span>
          </div>
          <div>Status: <span class="font-medium ${
            intersection.status === 'green' ? 'text-green-600' : 
            intersection.status === 'yellow' ? 'text-yellow-600' : 'text-red-600'
          }">${intersection.status.toUpperCase()}</span></div>
        </div>
      `);
    });

    // Add roads between intersections
    if (intersections.length > 1) {
      const roadPoints = createRoads(intersections);
      L.polyline(roadPoints, {
        color: '#4b5563',
        weight: 4,
        opacity: 0.7,
        lineJoin: 'round',
      }).addTo(map);
    }

    // Fit bounds to show all markers
    if (intersections.length > 0) {
      const bounds = L.latLngBounds(
        intersections.map((_, index) => {
          const [lat, lng] = getIntersectionLocation(index, intersections.length);
          return [lat, lng] as [number, number];
        })
      );
      map.fitBounds(bounds.pad(0.2));
    }

    // Cleanup function
    return () => {
      map.remove();
    };
  }, [intersections]);

  return <div id="map" className="w-full h-full min-h-[300px] rounded-lg" />;
};
