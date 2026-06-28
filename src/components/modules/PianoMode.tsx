import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import { LaunchpadColor } from "../../types";

interface PianoModeProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

// Chromatic scale starting from C2
const CHROMATIC_SCALE = [
  "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"
];

export function PianoModeModule({ updateGrid }: PianoModeProps) {
  const synthRef = useRef<Tone.PolySynth | null>(null);
  
  useEffect(() => {
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sine" },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 1 }
    }).toDestination();
    
    // Draw piano layout
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (y >= 0 && y <= 7 && x < 8) {
             const noteIndex = (7 - y) * 8 + x;
             const noteName = CHROMATIC_SCALE[noteIndex % 12];
             const isBlackKey = noteName.includes("#");
             
             if (isBlackKey) {
               updateGrid(x, y, { red: 1, green: 0 }); // Red for black keys
             } else {
               updateGrid(x, y, { red: 0, green: 1 }); // Green for white keys
             }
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
      
      if (y >= 0 && y <= 7 && x < 8) {
        const noteIndex = (7 - y) * 8 + x;
        const octave = Math.floor(noteIndex / 12) + 2;
        const noteName = CHROMATIC_SCALE[noteIndex % 12];
        const note = `${noteName}${octave}`;
        
        synthRef.current?.triggerAttack(note);
        updateGrid(x, y, { red: 3, green: 3 }); // Amber on press
      }
    };

    const handleUp = (e: any) => {
      const { x, y } = e.detail;
      if (y >= 0 && y <= 7 && x < 8) {
        const noteIndex = (7 - y) * 8 + x;
        const octave = Math.floor(noteIndex / 12) + 2;
        const noteName = CHROMATIC_SCALE[noteIndex % 12];
        const note = `${noteName}${octave}`;
        const isBlackKey = noteName.includes("#");
        
        synthRef.current?.triggerRelease(note);
        updateGrid(x, y, { red: isBlackKey ? 1 : 0, green: isBlackKey ? 0 : 1 });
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
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Piano Mode</h2>
        <p className="text-zinc-500 text-sm">Chromatic layout across the entire grid.</p>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex items-center justify-center">
         <div className="text-center">
            <div className="text-6xl font-black text-zinc-800 mb-4">PIANO</div>
            <p className="text-zinc-500">Green = White Keys, Red = Black Keys.</p>
         </div>
      </div>
    </div>
  );
}
