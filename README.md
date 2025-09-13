# AI Traffic Management Dashboard

A modern, responsive dashboard for monitoring and managing traffic flow using AI-powered optimization.

## Features

- 🗺️ Interactive map view with traffic intersections
- 🚦 Real-time traffic light status visualization
- 📊 Performance metrics and analytics
- 🔄 Simulation mode for testing different scenarios
- 🎨 Clean, modern UI with dark/light mode support
- 📱 Fully responsive design

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Maps**: Leaflet
- **Type Safety**: TypeScript

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd traffic-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn
   # or
   pnpm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open [http://localhost:3000](http://localhost:3000) in your browser**

## Project Structure

```
/src
  /app               # App router pages and layouts
  /components        # Reusable UI components
    /ui             # shadcn/ui components
  /lib              # Utility functions and helpers
  /public           # Static assets
```

## Configuration

Environment variables can be added to `.env.local`:

```bash
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here
```

## Scripts

- `dev` - Start development server
- `build` - Build for production
- `start` - Start production server
- `lint` - Run ESLint

## License

MIT
