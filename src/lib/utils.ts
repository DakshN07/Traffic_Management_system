import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(num)
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  
  if (hours > 0) {
    return `${hours}h ${mins}m`
  }
  return `${mins}m`
}

export function getTrafficColor(level: string) {
  switch (level.toLowerCase()) {
    case 'high':
      return 'bg-red-500'
    case 'medium':
      return 'bg-yellow-500'
    case 'low':
    default:
      return 'bg-green-500'
  }
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'red':
      return 'text-red-600 bg-red-100'
    case 'yellow':
      return 'text-yellow-600 bg-yellow-100'
    case 'green':
      return 'text-green-600 bg-green-100'
    default:
      return 'text-gray-600 bg-gray-100'
  }
}

export function calculateEfficiency(commuteTime: number, baseline: number) {
  if (baseline <= 0) return 100
  const reduction = ((baseline - Math.max(0, commuteTime)) / baseline) * 100
  return Math.min(100, Math.max(0, Math.round(reduction * 10) / 10))
}
