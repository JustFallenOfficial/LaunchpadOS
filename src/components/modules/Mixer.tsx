import { useEffect, useState } from "react";
import { LaunchpadColor } from "../../types";

interface MixerProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function MixerModule({ updateGrid }: MixerProps) {
  const [volumes, setVolumes] = useState<number[]>(Array(8).fill(4));

  useEffect(() => {
    const handleDown = (e: any) => {
      const { x, y } = e.detail;
      
      if (y >= 0 && y <= 7 && x < 8) {
        // y=0 is top (max volume), y=7 is bottom (min volume)
        const newVolume = 7 - y;
        setVolumes(prev => {
          const next = [...prev];
          next[x] = newVolume;
          return next;
        });
      }
    };

    window.addEventListener('virtual-midi-down', handleDown);
    return () => window.removeEventListener('virtual-midi-down', handleDown);
  }, []);

  useEffect(() => {
    // Draw mixer
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 7) {
            const vol = 7 - y;
            const currentVol = volumes[x];
            
            if (vol <= currentVol) {
               // Draw bar
               let r: 0|1|2|3 = 0, g: 0|1|2|3 = 0;
               if (vol > 5) r = 3;
               else if (vol > 3) { r = 3; g = 3; }
               else g = 3;
               updateGrid(x, y, { red: r, green: g });
            } else {
               updateGrid(x, y, { red: 0, green: 0 });
            }
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [volumes, updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Mixer</h2>
        <p className="text-zinc-500 text-sm">8-channel volume faders.</p>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col justify-end gap-2">
         <div className="flex gap-4 h-full">
           {volumes.map((vol, i) => (
             <div key={i} className="flex-1 bg-zinc-900 rounded-lg relative overflow-hidden">
               <div 
                 className="absolute bottom-0 left-0 right-0 bg-emerald-500 transition-all duration-100"
                 style={{ height: `${(vol / 7) * 100}%` }}
               />
               <div className="absolute bottom-2 w-full text-center text-xs font-bold text-black mix-blend-overlay">
                 CH {i+1}
               </div>
             </div>
           ))}
         </div>
      </div>
    </div>
  );
}
