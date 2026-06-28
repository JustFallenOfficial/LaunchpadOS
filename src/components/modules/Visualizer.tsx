import { useEffect, useState, useRef } from "react";
import { LaunchpadColor } from "../../types";

interface VisualizerProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function VisualizerModule({ updateGrid }: VisualizerProps) {
  const [mode, setMode] = useState<"MATRIX" | "WAVE" | "PULSE">("MATRIX");
  const requestRef = useRef<number>();
  const timeRef = useRef(0);

  useEffect(() => {
    // Clear grid on mount
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
        updateGrid(x, y, { red: 0, green: 0 });
      }
    }

    const animate = (time: number) => {
      timeRef.current = time / 1000;
      const t = timeRef.current;

      if (mode === "WAVE") {
        for (let x = 0; x < 8; x++) {
          for (let y = 0; y < 8; y++) {
            const distance = Math.sqrt(Math.pow(x - 3.5, 2) + Math.pow(y - 3.5, 2));
            const val = Math.sin(distance * 1.5 - t * 4);
            
            let r: 0|1|2|3 = 0;
            let g: 0|1|2|3 = 0;
            
            if (val > 0.5) g = 3;
            else if (val > 0.2) g = 1;
            else if (val < -0.5) r = 3;
            else if (val < -0.2) r = 1;

            updateGrid(x, y, { red: r, green: g });
          }
        }
      } else if (mode === "PULSE") {
        const beat = (Math.sin(t * Math.PI * 2) + 1) / 2; // 0 to 1
        const level = Math.floor(beat * 4) as 0|1|2|3;
        
        for (let x = 0; x < 8; x++) {
          for (let y = 0; y < 8; y++) {
             // Checkerboard pattern
             if ((x + y) % 2 === 0) {
               updateGrid(x, y, { red: level, green: 0 });
             } else {
               updateGrid(x, y, { red: 0, green: level });
             }
          }
        }
      } else if (mode === "MATRIX") {
        // Simple matrix rain simulation
        const dropSpeed = t * 15;
        for (let x = 0; x < 8; x++) {
           const offset = x * 1.3;
           for (let y = 0; y < 8; y++) {
              const dropY = (dropSpeed + offset) % 12;
              const dist = dropY - y;
              
              let g: 0|1|2|3 = 0;
              if (dist >= 0 && dist < 1) g = 3;
              else if (dist >= 1 && dist < 2) g = 2;
              else if (dist >= 2 && dist < 4) g = 1;
              
              updateGrid(x, y, { red: 0, green: g });
           }
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [mode, updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Visualizer</h2>
        <p className="text-zinc-500 text-sm">Real-time LED animations taking advantage of MK1 palette.</p>
      </div>

      <div className="flex gap-4">
        {["MATRIX", "WAVE", "PULSE"].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m as any)}
            className={`px-4 py-2 rounded-md text-sm font-bold uppercase tracking-wider transition-colors ${
              mode === m 
                ? "bg-emerald-500 text-black" 
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
            }`}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
