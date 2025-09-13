export type TrafficLightStatus = 'red' | 'yellow' | 'green';

export interface Intersection {
  id: string;
  name: string;
  status: TrafficLightStatus;
  queueLength: number;
  position: [number, number]; // [lat, lng] for Leaflet compatibility
  lastUpdated: string;
}

export interface TrafficMetrics {
  averageCommuteTime: number;
  baselineCommuteTime: number;
  averageWaitingTime: number;
  reductionPercentage: number;
  updatedAt: string;
}

export interface TrafficData {
  intersections: Intersection[];
  metrics: TrafficMetrics;
  isSimulationRunning: boolean;
  isRLControl: boolean;
}
