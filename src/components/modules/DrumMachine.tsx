import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import { LaunchpadColor } from "../../types";

interface DrumMachineProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function DrumMachineModule({ updateGrid }: DrumMachineProps) {
  const synthsRef = useRef<Tone.Synth[]>([]);
  const metalSynthRef = useRef<Tone.MetalSynth | null>(null);
  const membraneSynthRef = useRef<Tone.MembraneSynth | null>(null);

  const [activePads, setActivePads] = useState<Set<number>>(new Set());

  useEffect(() => {
    // Basic drum synthesis
    membraneSynthRef.current = new Tone.MembraneSynth().toDestination();
    metalSynthRef.current = new Tone.MetalSynth({
      frequency: 200,
      envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5
    }).toDestination();

    synthsRef.current = Array.from({ length: 4 }, () => new Tone.Synth().toDestination());

    // Setup grid: 4x4 drum rack bottom left
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
        if (x < 4 && y >= 4) {
          updateGrid(x, y, { red: 1, green: 0 }); // Low red for drum pads
        } else {
          updateGrid(x, y, { red: 0, green: 0 });
        }
      }
    }

    return () => {
      membraneSynthRef.current?.dispose();
      metalSynthRef.current?.dispose();
      synthsRef.current.forEach(s => s.dispose());
    };
  }, [updateGrid]);

  useEffect(() => {
    const handleDown = async (e: any) => {
      await Tone.start();
      const { x, y } = e.detail;

      if (x < 4 && y >= 4) {
        const padIndex = (y - 4) * 4 + x;
        setActivePads(prev => new Set(prev).add(padIndex));
        updateGrid(x, y, { red: 3, green: 1 }); // Flash amber/red

        if (padIndex === 12) membraneSynthRef.current?.triggerAttackRelease("C1", "8n"); // Kick
        else if (padIndex === 13) synthsRef.current[1]?.triggerAttackRelease("G2", "16n"); // Snare-ish
        else if (padIndex === 14) metalSynthRef.current?.triggerAttackRelease("16n"); // Hi-hat
        else if (padIndex === 15) metalSynthRef.current?.triggerAttackRelease("8n"); // Open-hat
        else synthsRef.current[0]?.triggerAttackRelease(200 + padIndex * 20, "16n"); // Toms/Percussion
      }
    };

    const handleUp = (e: any) => {
      const { x, y } = e.detail;
      if (x < 4 && y >= 4) {
        const padIndex = (y - 4) * 4 + x;
        setActivePads(prev => {
          const next = new Set(prev);
          next.delete(padIndex);
          return next;
        });
        updateGrid(x, y, { red: 1, green: 0 });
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
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Drum Machine</h2>
        <p className="text-zinc-500 text-sm">16-pad drum rack on the bottom-left of the grid.</p>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col items-center justify-center gap-4">
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`w-16 h-16 rounded-md border flex items-center justify-center font-bold text-xs transition-colors ${
                activePads.has(i)
                  ? "bg-red-500 text-white border-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                  : "bg-zinc-900 border-zinc-800 text-zinc-600"
              }`}
            >
              {i === 12 ? "KICK" : i === 13 ? "SNARE" : i === 14 ? "CH" : i === 15 ? "OH" : `PAD ${i+1}`}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
