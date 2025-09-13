export type TrafficLightStatus = 'red' | 'yellow' | 'green';
export type TrafficLevel = 'low' | 'medium' | 'high';

export interface Intersection {
  id: number;
  name: string;
  status: TrafficLightStatus;
  waitTime: number;
  trafficLevel: TrafficLevel;
  lat?: number;
  lng?: number;
}

export interface TrafficStats {
  averageCommuteTime: number;
  averageWaitTime: number;
  reductionPercentage: number;
  baselineCommuteTime: number;
}

export interface ChartDataPoint {
  name: string;
  before: number;
  after: number;
}

export interface TrafficData {
  intersections: Intersection[];
  stats: TrafficStats;
  chartData: ChartDataPoint[];
}
