import { useEffect, useState, useRef, useCallback } from "react";
import * as Tone from "tone";
import { LaunchpadColor } from "../../types";

interface SequencerProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

export function SequencerModule({ updateGrid }: SequencerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempo, setTempo] = useState(120);
  
  // 4 tracks, 16 steps each
  const [pattern, setPattern] = useState<boolean[][]>(
    Array.from({ length: 4 }, () => Array(16).fill(false))
  );
  
  const currentStepRef = useRef(0);
  const synthsRef = useRef<Tone.Synth[]>([]);

  // Initialize Audio
  useEffect(() => {
    synthsRef.current = [
      new Tone.Synth({ oscillator: { type: "triangle" } }).toDestination(), // Kick-ish
      new Tone.Synth({ oscillator: { type: "square" }, envelope: { decay: 0.1 } }).toDestination(), // Snare-ish
      new Tone.Synth({ oscillator: { type: "sawtooth" }, envelope: { decay: 0.05 } }).toDestination(), // Hihat-ish
      new Tone.Synth({ oscillator: { type: "sine" } }).toDestination(), // Bass-ish
    ];
    
    // Notes for tracks
    const trackNotes = ["C2", "G2", "C4", "C3"];
    
    const loop = new Tone.Sequence(
      (time, step) => {
        currentStepRef.current = step;
        
        // Trigger sounds
        setPattern(currentPattern => {
          for (let track = 0; track < 4; track++) {
            if (currentPattern[track][step]) {
              synthsRef.current[track].triggerAttackRelease(trackNotes[track], "16n", time);
            }
          }
          return currentPattern;
        });

        // We dispatch an event so React can pick it up for the UI safely if needed,
        // but we'll also directly draw the playhead to the Launchpad grid here for low latency.
        window.dispatchEvent(new CustomEvent('sequencer-step', { detail: { step } }));
      },
      Array.from({ length: 16 }, (_, i) => i),
      "16n"
    );

    Tone.Transport.bpm.value = tempo;
    loop.start(0);

    return () => {
      loop.dispose();
      synthsRef.current.forEach(s => s.dispose());
    };
  }, []);

  // Update BPM
  useEffect(() => {
    Tone.Transport.bpm.value = tempo;
  }, [tempo]);

  // Handle Play/Stop
  const togglePlay = async () => {
    await Tone.start();
    if (isPlaying) {
      Tone.Transport.pause();
    } else {
      Tone.Transport.start();
    }
    setIsPlaying(!isPlaying);
  };

  // Launchpad Rendering & Interaction
  useEffect(() => {
    // Clear grid on mount
    for (let x = 0; x <= 8; x++) {
      for (let y = -1; y < 8; y++) {
        updateGrid(x, y, { red: 0, green: 0 });
      }
    }

    const handleMidiDown = (e: any) => {
      const { x, y } = e.detail;
      
      // Track 0-3 mapped to y 0-3. Steps 0-15 mapped to x 0-7, and y 4-7?
      // Let's map it simply: 
      // y=0: track 0 steps 0-7
      // y=1: track 0 steps 8-15
      // y=2: track 1 steps 0-7
      // y=3: track 1 steps 8-15... too complex.
      
      // Better: 
      // y=0: track 0, x=0-7 -> steps 0-7
      // y=1: track 1, x=0-7 -> steps 0-7
      // y=2: track 2, x=0-7 -> steps 0-7
      // y=3: track 3, x=0-7 -> steps 0-7
      
      if (y >= 0 && y <= 3 && x >= 0 && x <= 7) {
        const track = y;
        const step = x;
        setPattern(prev => {
          const next = [...prev];
          next[track] = [...next[track]];
          next[track][step] = !next[track][step];
          return next;
        });
      }
      
      // Right buttons to toggle play
      if (x === 8 && y === 0) {
        togglePlay();
      }
    };

    window.addEventListener('virtual-midi-down', handleMidiDown);
    return () => {
      window.removeEventListener('virtual-midi-down', handleMidiDown);
    };
  }, [updateGrid, isPlaying, togglePlay]);

  // Draw Grid loop
  useEffect(() => {
    let animationFrameId: number;
    
    const drawGrid = () => {
       const currentStep = currentStepRef.current;
       
       for (let track = 0; track < 4; track++) {
         for (let step = 0; step < 8; step++) {
           const isActive = pattern[track][step];
           const isPlayhead = currentStep === step; // we are only using 8 steps for visual simplicity right now
           
           let red: 0|1|2|3 = 0;
           let green: 0|1|2|3 = 0;
           
           if (isActive) {
             red = 3;
             if (isPlayhead) green = 3; // Amber if playhead is on active step
           } else {
             if (isPlayhead) green = 2; // Green playhead
           }
           
           updateGrid(step, track, { red, green });
         }
       }
       
       // Play button indicator (right col, row 0)
       updateGrid(8, 0, { red: isPlaying ? 0 : 3, green: isPlaying ? 3 : 0 });

       animationFrameId = requestAnimationFrame(drawGrid);
    };
    
    drawGrid();
    return () => cancelAnimationFrame(animationFrameId);
  }, [pattern, updateGrid, isPlaying]);


  return (
    <div className="flex flex-col h-full">
       <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-emerald-400 mb-1">Step Sequencer</h2>
          <p className="text-zinc-500 text-sm">4-track, 8-step sequencer mapped to the grid.</p>
        </div>
        
        <button 
          onClick={togglePlay}
          className={`px-6 py-2 rounded-full font-bold ${isPlaying ? 'bg-amber-500 text-black' : 'bg-emerald-500 text-black'}`}
        >
          {isPlaying ? 'PAUSE' : 'PLAY'}
        </button>
      </div>

      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800">
         <div className="flex items-center gap-4 mb-8">
            <span className="text-zinc-400 font-medium">TEMPO</span>
            <input 
              type="range" 
              min="60" max="200" 
              value={tempo} 
              onChange={(e) => setTempo(parseInt(e.target.value))}
              className="flex-1 accent-emerald-500"
            />
            <span className="text-emerald-400 font-mono w-12">{tempo}</span>
         </div>
         
         <div className="space-y-4">
            {pattern.map((track, trackIdx) => (
              <div key={trackIdx} className="flex gap-2">
                 <div className="w-16 flex items-center text-xs font-bold text-zinc-600">TRK {trackIdx + 1}</div>
                 {track.slice(0, 8).map((isActive, stepIdx) => (
                    <div 
                      key={stepIdx} 
                      className={`h-10 flex-1 rounded border transition-colors ${
                        isActive 
                          ? 'bg-red-500/20 border-red-500 shadow-[inset_0_0_10px_rgba(239,68,68,0.3)]' 
                          : 'bg-zinc-900 border-zinc-800'
                      }`}
                    />
                 ))}
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
