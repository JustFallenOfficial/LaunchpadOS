export type ColorLevel = 0 | 1 | 2 | 3;

export interface LaunchpadColor {
  red: ColorLevel;
  green: ColorLevel;
}

export type GridState = LaunchpadColor[][];

export type ModuleType =
  | "PERFORMANCE"
  | "LOOPER"
  | "SYNTH"
  | "DRUM_MACHINE"
  | "SAMPLER"
  | "SEQUENCER"
  | "VISUALIZER"
  | "MIXER"
  | "EFFECTS"
  | "ARPEGGIATOR"
  | "PIANO_MODE"
  | "CHORD_MODE"
  | "STEP_EDITOR"
  | "DJ_MODE"
  | "GAMES"
  | "SETTINGS";
