import { LaunchpadColor } from "../types";
import { cn } from "../lib/utils";

interface VirtualLaunchpadProps {
  grid: LaunchpadColor[][]; // 9x9 grid, where [y][x] is y=0-8, x=0-8. 
                           // y=0 is top row. y=1-8 is main grid.
  onPadDown?: (x: number, y: number) => void;
  onPadUp?: (x: number, y: number) => void;
}

export function VirtualLaunchpad({ grid, onPadDown, onPadUp }: VirtualLaunchpadProps) {
  
  // Maps ColorLevel (0-3) to CSS variables or classes
  const getColorStyle = (color?: LaunchpadColor) => {
    if (!color) return "bg-zinc-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]";
    
    const { red, green } = color;
    if (red === 0 && green === 0) return "bg-zinc-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]";
    
    // Simple heuristic for mapping MK1 color combos to CSS
    if (red > 0 && green === 0) {
      if (red === 1) return "bg-red-900/50 border-red-900/50 shadow-[0_0_8px_rgba(220,38,38,0.2)]";
      if (red === 2) return "bg-red-600 border-red-500 shadow-[0_0_12px_rgba(220,38,38,0.5)]";
      return "bg-red-500 border-red-400 shadow-[0_0_16px_rgba(239,68,68,0.8)]";
    }
    
    if (green > 0 && red === 0) {
      if (green === 1) return "bg-emerald-900/50 border-emerald-900/50 shadow-[0_0_8px_rgba(16,185,129,0.2)]";
      if (green === 2) return "bg-emerald-600 border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]";
      return "bg-emerald-500 border-emerald-400 shadow-[0_0_16px_rgba(34,197,94,0.8)]";
    }
    
    // Amber (Both)
    if (red > 0 && green > 0) {
      if (red === 3 && green === 3) return "bg-amber-400 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.8)]";
      return "bg-amber-600 border-amber-500 shadow-[0_0_12px_rgba(217,119,6,0.5)]";
    }

    return "bg-zinc-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]";
  };

  // Render top row (y = -1 in LaunchpadEngine terms, mapped to y=0 here)
  // Render main grid (y = 1-8 here, mapped to y=0-7 in LaunchpadEngine terms)
  // Right column is x = 8.
  
  return (
    <div className="bg-zinc-950 p-6 md:p-10 rounded-2xl border border-zinc-800 shadow-2xl flex flex-col gap-4 select-none">
      
      {/* Top Row */}
      <div className="flex gap-2 mb-2">
        {Array.from({ length: 8 }).map((_, x) => {
          const color = grid[0]?.[x];
          return (
            <button
              key={`top-${x}`}
              onMouseDown={() => onPadDown?.(x, -1)}
              onMouseUp={() => onPadUp?.(x, -1)}
              onMouseLeave={() => onPadUp?.(x, -1)}
              className={cn(
                "w-10 h-10 md:w-14 md:h-14 rounded-full transition-colors duration-75 border border-transparent flex-shrink-0",
                getColorStyle(color)
              )}
            />
          );
        })}
        {/* Placeholder for top-right corner to keep alignment */}
        <div className="w-10 h-10 md:w-14 md:h-14 flex-shrink-0 opacity-0 pointer-events-none" />
      </div>

      {/* Main Grid 8x8 + 1 Right Column */}
      <div className="flex flex-col gap-2">
        {Array.from({ length: 8 }).map((_, y) => (
          <div key={`row-${y}`} className="flex gap-2">
            {/* 8 Grid pads */}
            {Array.from({ length: 8 }).map((_, x) => {
               const color = grid[y + 1]?.[x];
               return (
                 <button
                   key={`pad-${x}-${y}`}
                   onMouseDown={() => onPadDown?.(x, y)}
                   onMouseUp={() => onPadUp?.(x, y)}
                   onMouseLeave={() => onPadUp?.(x, y)}
                   className={cn(
                     "w-10 h-10 md:w-14 md:h-14 rounded-sm transition-colors duration-75 border border-transparent flex-shrink-0",
                     getColorStyle(color)
                   )}
                 />
               );
            })}
            
            {/* Right column button (circular) */}
            <button
               onMouseDown={() => onPadDown?.(8, y)}
               onMouseUp={() => onPadUp?.(8, y)}
               onMouseLeave={() => onPadUp?.(8, y)}
               className={cn(
                 "w-10 h-10 md:w-14 md:h-14 rounded-full transition-colors duration-75 border border-transparent ml-2 flex-shrink-0",
                 getColorStyle(grid[y + 1]?.[8])
               )}
            />
          </div>
        ))}
      </div>
      <div className="text-right text-zinc-600 font-bold tracking-widest text-sm uppercase mt-2">
        Launchpad Mini
      </div>
    </div>
  );
}
