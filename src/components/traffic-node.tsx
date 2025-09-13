import * as React from 'react';
import { TrafficLight, TrafficLightStatus } from './traffic-light';
import { cn } from '@/lib/utils';

interface TrafficNodeProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string;
  name: string;
  status: TrafficLightStatus;
  queueLength: number;
  position: {
    x: number;
    y: number;
  };
  isHighlighted?: boolean;
  onClick?: () => void;
}

export function TrafficNode({
  id,
  name,
  status,
  queueLength,
  position,
  isHighlighted = false,
  onClick,
  className,
  ...props
}: TrafficNodeProps) {
  const queueColor = React.useMemo(() => {
    if (queueLength > 10) return 'bg-red-100 text-red-800 border-red-200';
    if (queueLength > 5) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  }, [queueLength]);

  return (
    <div 
      className={cn(
        'absolute flex flex-col items-center transition-all duration-300',
        'transform -translate-x-1/2 -translate-y-1/2',
        isHighlighted ? 'z-10 scale-110' : 'z-0 scale-100 hover:scale-105',
        className
      )}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      {...props}
    >
      <div className="relative">
        <TrafficLight 
          status={status} 
          size="md"
          className={cn(
            'transition-transform duration-300',
            isHighlighted ? 'ring-2 ring-blue-500 ring-offset-2' : ''
          )}
          aria-label={`Traffic light at ${name} is ${status}`}
        />
        <div 
          className={cn(
            'absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border text-xs font-bold',
            queueColor,
            queueLength > 9 ? 'px-0.5' : 'px-1'
          )}
          aria-label={`${queueLength} vehicles waiting`}
        >
          {queueLength > 9 ? '9+' : queueLength}
        </div>
      </div>
      <div className={cn(
        'mt-1 text-xs font-medium text-center whitespace-nowrap',
        'bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm',
        isHighlighted ? 'font-semibold text-blue-700' : 'text-gray-700'
      )}>
        {name}
      </div>
    </div>
  );
}
