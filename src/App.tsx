import { useEffect, useState, useRef, useCallback } from "react";
import { Sidebar } from "./components/Sidebar";
import { VirtualLaunchpad } from "./components/VirtualLaunchpad";
import { launchpad } from "./lib/Launchpad";
import { ModuleType, LaunchpadColor } from "./types";
import { VisualizerModule } from "./components/modules/Visualizer";
import { SequencerModule } from "./components/modules/Sequencer";
import { SynthModule } from "./components/modules/Synth";
import { GameModule } from "./components/modules/Game";
import { DrumMachineModule } from "./components/modules/DrumMachine";
import { PianoModeModule } from "./components/modules/PianoMode";
import { MixerModule } from "./components/modules/Mixer";
import { LooperModule } from "./components/modules/Looper";
import { ChordModeModule, DJModeModule, EffectsModule, PerformanceModule, SamplerModule, ArpeggiatorModule, StepEditorModule, SettingsModule } from "./components/modules/ExtraModules";

// Helper to create empty grid 9x9 (row 0 is top row, rows 1-8 are main grid, col 8 is right row)
function createEmptyGrid(): LaunchpadColor[][] {
  return Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => ({ red: 0, green: 0 }))
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleType>("VISUALIZER");
  const [midiConnected, setMidiConnected] = useState(false);
  const [grid, setGrid] = useState<LaunchpadColor[][]>(createEmptyGrid());

  // We use a ref for the grid to allow modules to update it rapidly without causing
  // full React re-renders on the parent layout if we want to optimize, 
  // but for now state is fine for the virtual view.
  const updateGrid = useCallback((x: number, y: number, color: LaunchpadColor) => {
    // y in Launchpad space: -1 is top row, 0-7 is main grid.
    // y in State space: 0 is top row, 1-8 is main grid.
    const stateY = y + 1;
    setGrid(prev => {
      const newGrid = [...prev];
      if (!newGrid[stateY]) return prev;
      newGrid[stateY] = [...newGrid[stateY]];
      newGrid[stateY][x] = color;
      return newGrid;
    });
    
    // Send to physical Launchpad
    if (launchpad.isConnected) {
      launchpad.setLed(x, y, color);
    }
  }, []);

  useEffect(() => {
    launchpad.initialize((connected) => {
      setMidiConnected(connected);
      if (connected) {
        // Clear grid on connect
        for (let x = 0; x <= 8; x++) {
          for (let y = -1; y < 8; y++) {
            updateGrid(x, y, { red: 0, green: 0 });
          }
        }
      }
    });

    launchpad.setCallback((x, y, velocity, isTopRow) => {
      if (velocity > 0) {
        window.dispatchEvent(new CustomEvent('virtual-midi-down', { detail: { x, y } }));
      } else {
        window.dispatchEvent(new CustomEvent('virtual-midi-up', { detail: { x, y } }));
      }
    });

    return () => {
      launchpad.clearGrid();
    };
  }, [updateGrid]);

  return (
    <div className="flex h-screen bg-black text-white font-sans overflow-hidden">
      <Sidebar 
        activeModule={activeModule} 
        setActiveModule={setActiveModule}
        midiConnected={midiConnected}
      />
      
      <div className="flex-1 flex flex-col relative">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-5xl flex gap-12 items-center justify-center xl:flex-row flex-col">
            
            {/* Virtual Launchpad View */}
            <div className="flex-shrink-0">
               <VirtualLaunchpad 
                  grid={grid} 
                  onPadDown={(x, y) => {
                    // Route virtual pad clicks to the active module
                    // We'll emit a custom event that modules can listen to
                    window.dispatchEvent(new CustomEvent('virtual-midi-down', { detail: { x, y } }));
                  }}
                  onPadUp={(x, y) => {
                    window.dispatchEvent(new CustomEvent('virtual-midi-up', { detail: { x, y } }));
                  }}
               />
            </div>
            
            {/* Module Controls Area */}
            <div className="flex-1 w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 h-[600px] overflow-y-auto">
               {activeModule === "VISUALIZER" && <VisualizerModule updateGrid={updateGrid} />}
               {activeModule === "SEQUENCER" && <SequencerModule updateGrid={updateGrid} />}
               {activeModule === "SYNTH" && <SynthModule updateGrid={updateGrid} />}
               {activeModule === "GAMES" && <GameModule updateGrid={updateGrid} />}
               {activeModule === "DRUM_MACHINE" && <DrumMachineModule updateGrid={updateGrid} />}
               {activeModule === "PIANO_MODE" && <PianoModeModule updateGrid={updateGrid} />}
               {activeModule === "MIXER" && <MixerModule updateGrid={updateGrid} />}
               {activeModule === "LOOPER" && <LooperModule updateGrid={updateGrid} />}
               {activeModule === "CHORD_MODE" && <ChordModeModule updateGrid={updateGrid} />}
               {activeModule === "DJ_MODE" && <DJModeModule updateGrid={updateGrid} />}
               {activeModule === "EFFECTS" && <EffectsModule updateGrid={updateGrid} />}
               {activeModule === "PERFORMANCE" && <PerformanceModule updateGrid={updateGrid} />}
               {activeModule === "SAMPLER" && <SamplerModule updateGrid={updateGrid} />}
               {activeModule === "ARPEGGIATOR" && <ArpeggiatorModule updateGrid={updateGrid} />}
               {activeModule === "STEP_EDITOR" && <StepEditorModule updateGrid={updateGrid} />}
               {activeModule === "SETTINGS" && <SettingsModule updateGrid={updateGrid} />}
               {![
                 "VISUALIZER", "SEQUENCER", "SYNTH", "GAMES", 
                 "DRUM_MACHINE", "PIANO_MODE", "MIXER", "LOOPER",
                 "CHORD_MODE", "DJ_MODE", "EFFECTS", "PERFORMANCE",
                 "SAMPLER", "ARPEGGIATOR", "STEP_EDITOR", "SETTINGS"
               ].includes(activeModule) && (
                 <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                    <h2 className="text-xl font-bold mb-2 tracking-widest text-zinc-400">
                      {activeModule.replace("_", " ")}
                    </h2>
                    <p className="text-sm">Module implementation in progress...</p>
                 </div>
               )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
