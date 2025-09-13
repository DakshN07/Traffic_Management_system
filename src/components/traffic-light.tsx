import * as React from 'react';
import { cn } from '@/lib/utils';

export type TrafficLightStatus = 'red' | 'yellow' | 'green';

interface TrafficLightProps extends React.HTMLAttributes<HTMLDivElement> {
  status: TrafficLightStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  pulseActive?: boolean;
}

const sizeClasses = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
} as const;

const containerSizeClasses = {
  sm: 'p-1 space-y-1',
  md: 'p-1.5 space-y-1.5',
  lg: 'p-2 space-y-2',
} as const;

const activeColorMap = {
  red: 'bg-red-500 shadow-[0_0_8px_1px_rgba(239,68,68,0.7)]',
  yellow: 'bg-yellow-500 shadow-[0_0_8px_1px_rgba(234,179,8,0.7)]',
  green: 'bg-green-500 shadow-[0_0_8px_1px_rgba(34,197,94,0.7)]',
} as const;

const labelMap = {
  red: 'Stop',
  yellow: 'Caution',
  green: 'Go',
} as const;

export function TrafficLight({
  status,
  size = 'md',
  className,
  showLabels = false,
  pulseActive = true,
  ...props
}: TrafficLightProps) {
  const baseClasses = 'rounded-full border border-gray-200 transition-all duration-300';
  const inactiveClass = 'bg-gray-100 opacity-40';
  const pulseClass = 'animate-pulse';

  const getLightClasses = (light: TrafficLightStatus) => {
    const isActive = status === light;
    const activeClass = isActive ? activeColorMap[light] : inactiveClass;
    const shouldPulse = pulseActive && isActive;
    
    return cn(
      baseClasses,
      sizeClasses[size],
      activeClass,
      shouldPulse && pulseClass
    );
  };

  return (
    <div 
      className={cn(
        'inline-flex flex-col items-center justify-center rounded-lg bg-gray-50 shadow-sm',
        containerSizeClasses[size],
        className
      )}
      role="status"
      aria-label={`Traffic light showing ${status}`}
      {...props}
    >
      <div className="flex flex-col items-center">
        <div className={getLightClasses('red')} aria-label="Red light" />
        {showLabels && (
          <span className="text-[8px] font-medium text-gray-500 mt-0.5">
            {status === 'red' ? labelMap.red : ''}
          </span>
        )}
      </div>
      <div className="flex flex-col items-center">
        <div className={getLightClasses('yellow')} aria-label="Yellow light" />
        {showLabels && (
          <span className="text-[8px] font-medium text-gray-500 mt-0.5">
            {status === 'yellow' ? labelMap.yellow : ''}
          </span>
        )}
      </div>
      <div className="flex flex-col items-center">
        <div className={getLightClasses('green')} aria-label="Green light" />
        {showLabels && (
          <span className="text-[8px] font-medium text-gray-500 mt-0.5">
            {status === 'green' ? labelMap.green : ''}
          </span>
        )}
      </div>
    </div>
  );
}
