import { useEffect, useState, useRef } from "react";
import * as Tone from "tone";
import { LaunchpadColor } from "../../types";

interface SynthProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

// Map Launchpad grid to notes (scale)
// E.g., C minor pentatonic
const SCALE = ["C3", "Eb3", "F3", "G3", "Bb3", "C4", "Eb4", "F4", "G4", "Bb4", "C5", "Eb5"];

export function SynthModule({ updateGrid }: SynthProps) {
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const [activeNotes, setActiveNotes] = useState<Set<number>>(new Set());
  
  useEffect(() => {
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.05, decay: 0.1, sustain: 0.3, release: 1 }
    }).toDestination();
    
    // Setup grid visually
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (y >= 0 && y <= 3 && x < 8) {
             // Playable keys
             updateGrid(x, y, { red: 0, green: 1 });
         } else {
             updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }

    return () => {
      synthRef.current?.dispose();
    };
  }, [updateGrid]);

  useEffect(() => {
    const handleDown = async (e: any) => {
      await Tone.start();
      const { x, y } = e.detail;
      
      if (y >= 0 && y <= 3 && x < 8) {
        const noteIndex = (3 - y) * 8 + x; // Bottom row is lower notes? No, y=0 is top. 
        // Let's make y=3 lowest notes.
        const note = SCALE[noteIndex % SCALE.length];
        
        synthRef.current?.triggerAttack(note);
        
        setActiveNotes(prev => {
          const next = new Set(prev);
          next.add(noteIndex);
          return next;
        });
        
        // Highlight active key
        updateGrid(x, y, { red: 3, green: 3 }); // Amber
      }
    };

    const handleUp = (e: any) => {
      const { x, y } = e.detail;
      if (y >= 0 && y <= 3 && x < 8) {
        const noteIndex = (3 - y) * 8 + x;
        const note = SCALE[noteIndex % SCALE.length];
        
        synthRef.current?.triggerRelease(note);
        
        setActiveNotes(prev => {
          const next = new Set(prev);
          next.delete(noteIndex);
          return next;
        });
        
        // Reset key color
        updateGrid(x, y, { red: 0, green: 1 });
      }
    };

    window.addEventListener('virtual-midi-down', handleDown);
    window.addEventListener('virtual-midi-up', handleUp);
    
    return () => {
      window.removeEventListener('virtual-midi-down', handleDown);
      window.removeEventListener('virtual-midi-up', handleUp);
    };
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Polyphonic Synth</h2>
        <p className="text-zinc-500 text-sm">Play the Launchpad grid like a keyboard. Top 4 rows are mapped to C minor pentatonic.</p>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex items-center justify-center">
         <div className="text-center">
            <div className="text-6xl font-black text-zinc-800 mb-4">SYNTH</div>
            <p className="text-zinc-500">Press the grid pads to play notes.</p>
         </div>
      </div>
    </div>
  );
}
