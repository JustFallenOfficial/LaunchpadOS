import { useEffect, useState } from "react";
import { LaunchpadColor } from "../../types";

interface LooperProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function LooperModule({ updateGrid }: LooperProps) {
  const [tracks, setTracks] = useState<{ state: 'empty' | 'recording' | 'playing' | 'stopped' }[]>(
    Array(8).fill({ state: 'empty' })
  );

  useEffect(() => {
    const handleDown = (e: any) => {
      const { x, y } = e.detail;
      
      if (y >= 0 && y <= 7) {
        const trackIdx = y;
        if (x === 0) {
          // Record/Play toggle
          setTracks(prev => {
            const next = [...prev];
            const current = next[trackIdx];
            if (current.state === 'empty' || current.state === 'stopped') {
              next[trackIdx] = { state: 'recording' };
            } else if (current.state === 'recording') {
              next[trackIdx] = { state: 'playing' };
            } else if (current.state === 'playing') {
              next[trackIdx] = { state: 'stopped' };
            }
            return next;
          });
        } else if (x === 1) {
          // Stop
          setTracks(prev => {
            const next = [...prev];
            if (next[trackIdx].state !== 'empty') {
               next[trackIdx] = { state: 'stopped' };
            }
            return next;
          });
        } else if (x === 2) {
          // Clear
          setTracks(prev => {
            const next = [...prev];
            next[trackIdx] = { state: 'empty' };
            return next;
          });
        }
      }
    };

    window.addEventListener('virtual-midi-down', handleDown);
    return () => window.removeEventListener('virtual-midi-down', handleDown);
  }, []);

  useEffect(() => {
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (y >= 0 && y <= 7) {
            const track = tracks[y];
            if (x === 0) {
               if (track.state === 'recording') updateGrid(x, y, { red: 3, green: 0 }); // Red
               else if (track.state === 'playing') updateGrid(x, y, { red: 0, green: 3 }); // Green
               else if (track.state === 'stopped') updateGrid(x, y, { red: 1, green: 3 }); // Amber-ish
               else updateGrid(x, y, { red: 0, green: 1 }); // Dim green
            } else if (x === 1) {
               updateGrid(x, y, track.state === 'empty' ? { red: 0, green: 0 } : { red: 3, green: 0 }); // Red to stop
            } else if (x === 2) {
               updateGrid(x, y, track.state === 'empty' ? { red: 0, green: 0 } : { red: 3, green: 3 }); // Amber to clear
            } else {
               updateGrid(x, y, { red: 0, green: 0 });
            }
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [tracks, updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Loop Station</h2>
        <p className="text-zinc-500 text-sm">8-track audio looper. Col 1: Rec/Play, Col 2: Stop, Col 3: Clear.</p>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col gap-2">
         {tracks.map((t, i) => (
            <div key={i} className="flex items-center gap-4 bg-zinc-900 p-3 rounded-lg border border-zinc-800">
               <div className="w-16 text-xs font-bold text-zinc-500">TRACK {i+1}</div>
               <div className="flex gap-2">
                  <div className={`px-3 py-1 text-xs font-bold rounded ${t.state === 'recording' ? 'bg-red-500 text-white animate-pulse' : t.state === 'playing' ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}>
                    {t.state.toUpperCase()}
                  </div>
               </div>
            </div>
         ))}
      </div>
    </div>
  );
}
