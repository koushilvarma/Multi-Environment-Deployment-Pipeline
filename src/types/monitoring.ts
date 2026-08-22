export type TimeRange = '15m' | '1h' | '6h' | '24h' | '7d';

export interface MetricDataPoint {
  timestamp: string;
  timeLabel: string;
  value: number;
}

export interface MetricSeries {
  id: string;
  name: string;
  color: string;
  unit: string;
  data: MetricDataPoint[];
}

export interface SystemMetrics {
  cpuUsage: {
    currentPercentage: number;
    trend: number;
    series: MetricDataPoint[];
  };
  memoryUsage: {
    currentPercentage: number;
    usedBytes: number;
    totalBytes: number;
    series: MetricDataPoint[];
  };
  requestRate: {
    currentRps: number;
    trend: number;
    series: MetricDataPoint[];
  };
  responseLatency: {
    p50Ms: number;
    p95Ms: number;
    p99Ms: number;
    series: MetricDataPoint[];
  };
  errorRate: {
    percentage: number;
    trend: number;
    series: MetricDataPoint[];
  };
  podHealth: {
    ready: number;
    total: number;
    restarts: number;
    pods: Array<{
      name: string;
      status: 'Running' | 'Pending' | 'Failed' | 'CrashLoopBackOff';
      restarts: number;
      age: string;
      cpu: string;
      memory: string;
    }>;
  };
}
