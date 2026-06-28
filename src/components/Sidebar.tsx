import { 
  Activity, Circle, Disc, Drum, Layers, 
  LayoutGrid, Mic, Music, Play, Settings, 
  Sliders, SquareActivity, AudioLines, Keyboard, Piano, Gamepad2
} from "lucide-react";
import { ModuleType } from "../types";
import { cn } from "../lib/utils";

interface SidebarProps {
  activeModule: ModuleType;
  setActiveModule: (m: ModuleType) => void;
  midiConnected: boolean;
}

const MENU_ITEMS: { id: ModuleType; label: string; icon: any }[] = [
  { id: "VISUALIZER", label: "Visualizer", icon: Activity },
  { id: "SYNTH", label: "Synthesizer", icon: AudioLines },
  { id: "SEQUENCER", label: "Sequencer", icon: LayoutGrid },
  { id: "DRUM_MACHINE", label: "Drum Machine", icon: Drum },
  { id: "LOOPER", label: "Loop Station", icon: Circle },
  { id: "PIANO_MODE", label: "Piano Mode", icon: Piano },
  { id: "CHORD_MODE", label: "Chord Mode", icon: Keyboard },
  { id: "GAMES", label: "Games", icon: Gamepad2 },
  { id: "MIXER", label: "Mixer", icon: Sliders },
  { id: "EFFECTS", label: "Effect Rack", icon: SquareActivity },
  { id: "DJ_MODE", label: "DJ Mode", icon: Disc },
  { id: "PERFORMANCE", label: "Performance", icon: Play },
  { id: "SETTINGS", label: "Settings", icon: Settings },
];

export function Sidebar({ activeModule, setActiveModule, midiConnected }: SidebarProps) {
  return (
    <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen text-zinc-300">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-6 h-6 text-emerald-500" />
          <h1 className="font-bold text-zinc-100 tracking-tight">OS MK1</h1>
        </div>
      </div>
      
      <div className="px-4 py-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
        <div className={cn("w-2 h-2 rounded-full", midiConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500")} />
        {midiConnected ? "MIDI Connected" : "MIDI Offline"}
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <div className="space-y-0.5 px-2">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-zinc-800 text-emerald-400 shadow-sm" 
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-emerald-500" : "text-zinc-500")} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
      
      <div className="p-4 border-t border-zinc-800 flex flex-col gap-3">
        <a 
          href={`data:text/html;charset=utf-8,${encodeURIComponent(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Launchpad OS MK1 - Source Code Info</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #000; color: #10b981; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; padding: 2rem; }
    .box { background: #18181b; padding: 2.5rem; border-radius: 1rem; border: 1px solid #27272a; max-width: 600px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    h1 { margin-top: 0; font-size: 2rem; color: #fff; }
    p { color: #a1a1aa; line-height: 1.6; font-size: 1.1rem; }
    .highlight { color: #10b981; font-weight: bold; background: #042f2e; padding: 0.2rem 0.6rem; border-radius: 0.25rem; border: 1px solid #064e3b; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Launchpad OS MK1</h1>
    <p>To download the <b>FULL functional source code</b> of this application (React, Vite, Tailwind, Tone.js, WebMIDI), you need to use the native AI Studio export feature.</p>
    <p>Look at the top right corner of the AI Studio interface, click on the <span class="highlight">Share</span> or settings menu, and select <span class="highlight">Export to Code (ZIP)</span> or <span class="highlight">Export to GitHub</span>.</p>
    <p style="margin-top: 2rem; font-size: 0.9rem; color: #71717a;"><i>Note: The app requires Node.js to build and run locally.</i></p>
  </div>
</body>
</html>`)}`}
          download="Launchpad-OS-MK1.html"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-sm rounded-md transition-colors text-center"
        >
          Download App (HTML)
        </a>
        <div className="text-xs text-zinc-600 text-center font-mono">
          LAUNCHPAD ULTIMATE
        </div>
      </div>
    </div>
  );
}
