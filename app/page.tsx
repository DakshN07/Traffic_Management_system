'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  RefreshCw, 
  Play, 
  StopCircle,
  AlertCircle,
  BarChart3,
  Clock,
  Gauge,
  Timer,
  TrafficCone as TrafficLightIcon
} from 'lucide-react';
import { TrafficLightStatus, TrafficData, Intersection } from '@/types/traffic';
import { TrafficMapClient } from '@/components/traffic-map-client';
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  LineChart as RechartsLineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line
} from 'recharts';

interface ExtendedTrafficData extends TrafficData {
  chartData: Array<{
    name: string;
    before: number;
    after: number;
  }>;
}

const initialData: ExtendedTrafficData = {
  intersections: [
    {
      id: '1',
      name: 'Main St & 1st Ave',
      status: 'red',
      queueLength: 8,
      position: [12.9716, 77.5946], // [lat, lng] for Bangalore
      lastUpdated: new Date().toISOString()
    },
    {
      id: '2',
      name: '2nd St & Oak Ave',
      status: 'yellow',
      queueLength: 5,
      position: [12.9750, 77.6050], // Slightly east of first point
      lastUpdated: new Date().toISOString()
    },
    {
      id: '3',
      name: '3rd St & Pine St',
      status: 'green',
      queueLength: 2,
      position: [12.9680, 77.6050], // South of second point
      lastUpdated: new Date().toISOString()
    }
  ],
  metrics: {
    averageCommuteTime: 12.5,
    baselineCommuteTime: 18.2,
    averageWaitingTime: 45.8,
    reductionPercentage: 31.3,
    updatedAt: new Date().toISOString(),
  },
  isSimulationRunning: false,
  isRLControl: true,
  chartData: [
    { name: 'Mon', before: 30, after: 20 },
    { name: 'Tue', before: 32, after: 21 },
    { name: 'Wed', before: 28, after: 18 },
    { name: 'Thu', before: 29, after: 19 },
    { name: 'Fri', before: 31, after: 22 },
    { name: 'Sat', before: 25, after: 16 },
    { name: 'Sun', before: 22, after: 15 },
  ],
};

const stats = [
  {
    id: 1,
    title: 'Average Commute',
    value: `${initialData.metrics.averageCommuteTime}m`,
    change: -Math.round(initialData.metrics.reductionPercentage),
    icon: Clock,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600'
  },
  {
    id: 2,
    title: 'Time Saved',
    value: `${(initialData.metrics.baselineCommuteTime - initialData.metrics.averageCommuteTime).toFixed(1)}m`,
    change: Math.round(initialData.metrics.reductionPercentage),
    icon: Timer,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600'
  },
  {
    id: 3,
    title: 'Efficiency',
    value: `${initialData.metrics.reductionPercentage}%`,
    change: 5,
    icon: Gauge,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600'
  },
  {
    id: 4,
    title: 'Active Intersections',
    value: initialData.intersections.length,
    change: 0,
    icon: TrafficLightIcon,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600'
  }
];

export default function Dashboard() {
  const [trafficState, setTrafficState] = useState<ExtendedTrafficData>(initialData);
  const [isSimulationRunning, setIsSimulationRunning] = useState<boolean>(false);
  const [selectedIntersectionId, setSelectedIntersectionId] = useState<string | null>(null);
  const [timeAgo, setTimeAgo] = useState<string>('just now');

  const selectedIntersection = trafficState.intersections.find(
    i => i.id === selectedIntersectionId
  ) || trafficState.intersections[0];

  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = Math.floor((new Date().getTime() - new Date(trafficState.metrics.updatedAt).getTime()) / 1000);
      
      if (seconds < 60) {
        setTimeAgo(seconds <= 1 ? 'just now' : `${seconds}s ago`);
      } else {
        const minutes = Math.floor(seconds / 60);
        setTimeAgo(minutes <= 1 ? '1m ago' : `${minutes}m ago`);
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [trafficState.metrics.updatedAt]);

  useEffect(() => {
    if (!isSimulationRunning) return;

    const interval = setInterval(() => {
      setTrafficState((prevState) => {
        const newIntersections = prevState.intersections.map((intersection) => {
          const statuses: TrafficLightStatus[] = ['red', 'yellow', 'green'];
          const currentIndex = statuses.indexOf(intersection.status);
          const nextIndex = (currentIndex + 1) % statuses.length;
          const queueChange = Math.floor(Math.random() * 5) - 2;
          const newQueueLength = Math.max(0, intersection.queueLength + queueChange);
          
          return {
            ...intersection,
            status: statuses[nextIndex],
            queueLength: newQueueLength,
            lastUpdated: new Date().toISOString()
          };
        });

        const totalQueue = newIntersections.reduce((sum, curr) => sum + curr.queueLength, 0);
        const avgQueue = totalQueue / newIntersections.length;
        
        return {
          ...prevState,
          intersections: newIntersections,
          metrics: {
            ...prevState.metrics,
            averageWaitingTime: parseFloat(avgQueue.toFixed(1)),
            averageCommuteTime: parseFloat((avgQueue * 0.45).toFixed(1)),
            updatedAt: new Date().toISOString(),
            reductionPercentage: Math.min(50, Math.max(10, Math.floor(Math.random() * 41))),
          },
          chartData: prevState.chartData.map((item, i) => ({
            ...item,
            before: Math.max(15, Math.min(40, item.before + (Math.random() * 4 - 2))),
            after: Math.max(10, Math.min(30, item.after + (Math.random() * 4 - 2)))
          }))
        };
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isSimulationRunning]);

  const toggleSimulation = () => {
    setIsSimulationRunning(prev => !prev);
  };

  const refreshData = () => {
    setTrafficState(initialData);
    setSelectedIntersectionId(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">AI Traffic Management System</h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${isSimulationRunning ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-600">
                  {isSimulationRunning ? 'Simulation Running' : 'Simulation Stopped'}
                </span>
              </div>
              <Button 
                onClick={toggleSimulation}
                variant={isSimulationRunning ? 'destructive' : 'default'}
                size="sm"
                className="flex items-center gap-1"
              >
                {isSimulationRunning ? (
                  <>
                    <StopCircle className="h-4 w-4" />
                    <span>Stop Simulation</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Start Simulation</span>
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center gap-1"
                onClick={refreshData}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Refresh</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-5 mt-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-full ${stat.iconBg} ${stat.iconColor}`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">
                    {stat.change >= 0 ? `+${stat.change}% ` : `${stat.change}% `}
                    from last hour
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Traffic Map */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Traffic Overview</CardTitle>
                      <CardDescription className="mt-1">
                        Real-time traffic flow and congestion levels
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
                        <span className="text-xs text-gray-500">Free</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                        <span className="text-xs text-gray-500">Moderate</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                        <span className="text-xs text-gray-500">Congested</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-[500px] w-full relative">
                    <TrafficMapClient 
                      intersections={trafficState.intersections}
                      selectedIntersectionId={selectedIntersectionId}
                      onSelectIntersection={setSelectedIntersectionId}
                      className="absolute inset-0"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Selected Intersection Details */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Intersection Details</CardTitle>
                  <CardDescription>
                    {selectedIntersection?.name || 'Select an intersection'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedIntersection ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Status</span>
                        <div className="flex items-center">
                          <div className={`w-3 h-3 rounded-full mr-2 ${
                            selectedIntersection.status === 'green' ? 'bg-emerald-500' :
                            selectedIntersection.status === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}></div>
                          <span className="capitalize">{selectedIntersection.status}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Queue Length</span>
                        <span>{selectedIntersection.queueLength} vehicles</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Last Updated</span>
                        <span>{timeAgo}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Select an intersection to view details</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Traffic Alerts</CardTitle>
                  <CardDescription>Recent notifications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="p-1 rounded-full bg-yellow-100 text-yellow-600">
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Moderate traffic on Main St</p>
                        <p className="text-xs text-gray-500">2m ago</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="p-1 rounded-full bg-green-100 text-green-600">
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Traffic flowing normally</p>
                        <p className="text-xs text-gray-500">15m ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Charts Section */}
          <div className="mt-8">
            <Tabs defaultValue="commute" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="commute">Commute Times</TabsTrigger>
                <TabsTrigger value="waiting">Waiting Times</TabsTrigger>
                <TabsTrigger value="efficiency">Efficiency</TabsTrigger>
              </TabsList>
              
              <TabsContent value="commute">
                <Card>
                  <CardHeader>
                    <CardTitle>Commute Time Comparison</CardTitle>
                    <CardDescription>Before and after optimization</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={trafficState.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="before" fill="#8884d8" name="Before Optimization" />
                        <Bar dataKey="after" fill="#82ca9d" name="After Optimization" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="waiting">
                <Card>
                  <CardHeader>
                    <CardTitle>Waiting Time Trends</CardTitle>
                    <CardDescription>Average waiting time per day</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsLineChart data={trafficState.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="before" 
                          stroke="#8884d8" 
                          name="Before" 
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="after" 
                          stroke="#82ca9d" 
                          name="After"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="efficiency">
                <Card>
                  <CardHeader>
                    <CardTitle>Traffic Efficiency</CardTitle>
                    <CardDescription>Improvements over time</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsLineChart data={trafficState.chartData.map(d => ({
                        ...d,
                        efficiency: ((1 - d.after / d.before) * 100).toFixed(1)
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="efficiency" 
                          stroke="#8884d8" 
                          name="Efficiency %"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            <p>Smart India Hackathon - AI Traffic Management System</p>
            <p className="mt-1">v1.0.0 - Last updated: {timeAgo}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
