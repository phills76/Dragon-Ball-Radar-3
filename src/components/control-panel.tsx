'use client';

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Loader2, Ruler, Map, Layers } from "lucide-react";

interface ControlPanelProps {
  satelliteRange: string;
  onRangeChange: (range: string) => void;
  onScan: () => void;
  isScanning: boolean;
  collectRadius: number;
  zoomLevel: number;
  isMapView: boolean;
}

const rangeOptions = ["1", "10", "100", "1000"];

function formatDistance(distance: number): string {
  if (distance < 1000) {
    return `${Math.round(distance)} m`;
  }
  return `${(distance / 1000).toFixed(0)} km`;
}


const zoomLevelsConfig: Record<string, number[]> = {
  '1': [500, 200, 50],
  '10': [5000, 1000, 200],
  '100': [50000, 10000, 1000],
  '1000': [500000, 100000, 10000],
};


export function ControlPanel({
  satelliteRange,
  onRangeChange,
  onScan,
  isScanning,
  collectRadius,
  zoomLevel,
  isMapView,
}: ControlPanelProps) {

  const zoomDistances = zoomLevelsConfig[satelliteRange];
  const currentZoomDistance = isMapView ? null : zoomDistances[zoomLevel];
  
  return (
    <div className="w-full p-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col gap-4">
      {/* 1. Stats Bar */}
      <div className="flex justify-between items-center px-2">
        <div className="font-headline-alt font-black text-slate-200/50 text-sm">
          SCAN: {satelliteRange} KM
        </div>
         <div className="flex items-center gap-2 rounded-full bg-black/40 border border-emerald-500/50 px-3 py-1 text-sm">
          {isMapView ? (
            <>
              <Map className="h-4 w-4 text-emerald-500" />
              <span className="font-mono text-emerald-400">VUE TACTIQUE</span>
            </>
          ) : (
             <>
              <Layers className="h-4 w-4 text-emerald-500" />
              <span className="font-mono text-emerald-400">ZOOM: {currentZoomDistance ? formatDistance(currentZoomDistance) : 'N/A'}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 rounded-full bg-black/40 border border-emerald-500/50 px-3 py-1 text-sm">
          <Ruler className="h-4 w-4 text-emerald-500" />
          <span className="font-mono text-emerald-400">COLLECTE: {collectRadius}m</span>
        </div>
      </div>

      {/* 2. Range Grid */}
      <div className="grid grid-cols-4 gap-2">
        {rangeOptions.map((range) => (
          <Button
            key={range}
            variant="outline"
            onClick={() => onRangeChange(range)}
            disabled={isScanning}
            className={cn(
              "backdrop-blur-md h-16 text-lg font-bold transition-all",
              satelliteRange === range
                ? "bg-white/10 border-primary text-white"
                : "bg-black/20 border-white/10 text-slate-400/60 hover:bg-white/5"
            )}
          >
            {range} KM
          </Button>
        ))}
      </div>

      {/* 3. Power Action Button */}
      <Button
        onClick={onScan}
        disabled={isScanning}
        className={cn(
            "w-full h-16 text-lg font-bold text-white tracking-[0.4em] bg-gradient-to-b from-[#ff851a] to-[#ff7700] border-b-4 border-orange-900/80 hover:from-[#ff9033] hover:to-[#ff851a] transition-all duration-300 transform active:scale-[0.98] active:border-b-2",
            isScanning ? "animate-pulse" : "shadow-[0_0_20px_rgba(255,119,0,0.5)]"
        )}
      >
        {isScanning ? (
          <Loader2 className="w-8 h-8 animate-spin" />
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 mr-4"><path d="M21.22 12.35 16.5 9.5l-2.52-4.36a1 1 0 0 0-1.73-.5L2.3 20.3a1 1 0 0 0 1.25 1.45l18-9.9a1 1 0 0 0 .67-1.5Z"></path><path d="m16.5 9.5-3 5.5"></path></svg>
            BALAYAGE SECTEUR
          </>
        )}
      </Button>
    </div>
  );
}
