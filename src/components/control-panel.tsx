'use client';

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Loader2, Ruler, Zap } from "lucide-react";

interface ControlPanelProps {
  satelliteRange: string;
  onRangeChange: (range: string) => void;
  onScan: () => void;
  isScanning: boolean;
  collectRadius: number;
}

const rangeOptions = ["1", "10", "100", "1000"];

export function ControlPanel({
  satelliteRange,
  onRangeChange,
  onScan,
  isScanning,
  collectRadius,
}: ControlPanelProps) {
  return (
    <div className="w-full p-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col gap-4">
      {/* 1. Stats Bar */}
      <div className="flex justify-between items-center px-2">
        <div className="font-headline-alt font-black text-slate-200/50 text-sm">
          PORTÉE SCAN: {satelliteRange} KM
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
            <Zap className="h-6 w-6 mr-4" />
            BALAYAGE SECTEUR
          </>
        )}
      </Button>
    </div>
  );
}
