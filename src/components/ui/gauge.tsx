import * as React from "react"
import { cn } from "@/lib/utils"

interface GaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  size?: "small" | "medium" | "large"
  showValue?: boolean
  label?: string
}

const Gauge = React.forwardRef<HTMLDivElement, GaugeProps>(
  ({
    className,
    value,
    size = "medium",
    showValue = true,
    label,
    ...props
  }, ref) => {
    const sizeClasses = {
      small: "h-2 w-32",
      medium: "h-3 w-48",
      large: "h-4 w-64",
    }

    const clampedValue = Math.min(100, Math.max(0, value))
    const percentage = `${clampedValue}%`

    // Determine color based on value
    let colorClass = "bg-green-500"
    if (clampedValue < 30) {
      colorClass = "bg-red-500"
    } else if (clampedValue < 70) {
      colorClass = "bg-yellow-500"
    }

    return (
      <div className={cn("w-full", className)} ref={ref} {...props}>
        {label && <div className="text-sm font-medium mb-1">{label}</div>}
        <div className="flex items-center gap-2">
          <div className={cn("flex-1 bg-gray-200 rounded-full overflow-hidden", sizeClasses[size])}>
            <div 
              className={cn("h-full rounded-full transition-all duration-500 ease-in-out", colorClass)}
              style={{ width: percentage }}
            />
          </div>
          {showValue && (
            <span className="text-sm font-medium min-w-[40px] text-right">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      </div>
    )
  }
)
Gauge.displayName = "Gauge"

export { Gauge }
