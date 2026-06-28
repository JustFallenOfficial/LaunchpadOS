import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";
import { LaunchpadColor } from "../../types";

interface GenericModuleProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function ChordModeModule({ updateGrid }: GenericModuleProps) {
  const synthRef = useRef<Tone.PolySynth | null>(null);

  useEffect(() => {
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.05, decay: 0.1, sustain: 0.3, release: 1 }
    }).toDestination();
    
    // Draw grid
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 3) {
             updateGrid(x, y, { red: 3, green: 1 }); // Amber for chords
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
        // Simple chords
        const rootNote = 60 + x + (3 - y) * 5; // MIDI note
        const chord = [
          Tone.Frequency(rootNote, "midi").toNote(),
          Tone.Frequency(rootNote + 4, "midi").toNote(),
          Tone.Frequency(rootNote + 7, "midi").toNote()
        ];
        
        synthRef.current?.triggerAttack(chord);
        updateGrid(x, y, { red: 0, green: 3 }); // Green on press
      }
    };

    const handleUp = (e: any) => {
      const { x, y } = e.detail;
      if (y >= 0 && y <= 3 && x < 8) {
        const rootNote = 60 + x + (3 - y) * 5;
        const chord = [
          Tone.Frequency(rootNote, "midi").toNote(),
          Tone.Frequency(rootNote + 4, "midi").toNote(),
          Tone.Frequency(rootNote + 7, "midi").toNote()
        ];
        
        synthRef.current?.triggerRelease(chord);
        updateGrid(x, y, { red: 3, green: 1 }); // Back to amber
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
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Chord Mode</h2>
        <p className="text-zinc-500 text-sm">One-finger major chords.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex items-center justify-center">
         <div className="text-center">
            <div className="text-6xl font-black text-zinc-800 mb-4">CHORDS</div>
            <p className="text-zinc-500">Press top 4 rows to trigger chords.</p>
         </div>
      </div>
    </div>
  );
}

export function DJModeModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    // Draw 2 decks
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (y >= 0 && y <= 7 && x < 8) {
            if (x < 4) updateGrid(x, y, { red: 0, green: 2 }); // Deck A
            else updateGrid(x, y, { red: 2, green: 0 }); // Deck B
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">DJ Mode</h2>
        <p className="text-zinc-500 text-sm">Dual decks with FX and EQ controls.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex items-center justify-center gap-8">
         <div className="w-48 h-48 rounded-full border-4 border-emerald-500 flex items-center justify-center font-bold text-zinc-600">DECK A</div>
         <div className="w-48 h-48 rounded-full border-4 border-red-500 flex items-center justify-center font-bold text-zinc-600">DECK B</div>
      </div>
    </div>
  );
}

export function EffectsModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 3) {
            updateGrid(x, y, { red: 3, green: 0 }); // Effects pads
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Effect Rack</h2>
        <p className="text-zinc-500 text-sm">Master effects routing.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 grid grid-cols-4 gap-4">
         {['Reverb', 'Delay', 'Chorus', 'Phaser', 'Distortion', 'Bitcrusher', 'Filter', 'EQ'].map((fx) => (
            <div key={fx} className="bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center text-sm font-bold text-red-500 uppercase tracking-widest">
               {fx}
            </div>
         ))}
      </div>
    </div>
  );
}

export function PerformanceModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    // Fill grid with performance pads (colorful)
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 7) {
            updateGrid(x, y, { red: (x % 3 + 1) as 0|1|2|3, green: (y % 3 + 1) as 0|1|2|3 });
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Performance</h2>
        <p className="text-zinc-500 text-sm">Main live performance layout.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex items-center justify-center">
         <div className="text-6xl font-black text-zinc-800 tracking-widest">LIVE</div>
      </div>
    </div>
  );
}

export function SamplerModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    // 4x4 top right, 4x4 bottom left
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 7) {
            if (x < 4 && y < 4) updateGrid(x, y, { red: 3, green: 0 }); // Red bank
            else if (x >= 4 && y >= 4) updateGrid(x, y, { red: 0, green: 3 }); // Green bank
            else updateGrid(x, y, { red: 1, green: 1 });
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Sampler</h2>
        <p className="text-zinc-500 text-sm">Sample banks and slicing.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col items-center justify-center gap-4">
         <div className="text-6xl font-black text-zinc-800 tracking-widest">SAMPLER</div>
         <p className="text-zinc-500">Drag & drop audio files here to load to pads.</p>
      </div>
    </div>
  );
}

export function ArpeggiatorModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 7) {
            if (y === Math.abs(4 - x)) updateGrid(x, y, { red: 3, green: 3 }); // Arp pattern
            else updateGrid(x, y, { red: 0, green: 1 });
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Arpeggiator</h2>
        <p className="text-zinc-500 text-sm">Draw ARP patterns on the grid.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col items-center justify-center">
         <div className="text-6xl font-black text-zinc-800 tracking-widest">ARP</div>
      </div>
    </div>
  );
}

export function StepEditorModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         if (x < 8 && y >= 0 && y <= 7) {
            updateGrid(x, y, { red: (x%2===0)?2:0, green: (y%2===0)?2:0 });
         } else {
            updateGrid(x, y, { red: 0, green: 0 });
         }
      }
    }
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Step Editor</h2>
        <p className="text-zinc-500 text-sm">Detailed pattern editing.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col items-center justify-center">
         <div className="text-6xl font-black text-zinc-800 tracking-widest">EDITOR</div>
      </div>
    </div>
  );
}

export function SettingsModule({ updateGrid }: GenericModuleProps) {
  useEffect(() => {
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
         updateGrid(x, y, { red: 0, green: 0 });
      }
    }
    // Draw some gear shape or basic lights
    updateGrid(3, 3, {red:3, green:3});
    updateGrid(4, 3, {red:3, green:3});
    updateGrid(3, 4, {red:3, green:3});
    updateGrid(4, 4, {red:3, green:3});
  }, [updateGrid]);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Settings</h2>
        <p className="text-zinc-500 text-sm">MIDI routing and app preferences.</p>
      </div>
      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 flex-1 flex flex-col items-center justify-center gap-4">
         <div className="flex items-center gap-4">
            <span className="text-zinc-400 font-bold">MIDI INPUT PORT:</span>
            <span className="text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded">Launchpad Mini MK1</span>
         </div>
         <div className="flex items-center gap-4">
            <span className="text-zinc-400 font-bold">MIDI OUTPUT PORT:</span>
            <span className="text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded">Launchpad Mini MK1</span>
         </div>
      </div>
    </div>
  );
}
