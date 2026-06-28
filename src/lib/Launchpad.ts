import { LaunchpadColor } from "../types";

export type LaunchpadMessageCallback = (x: number, y: number, velocity: number, isTopRow: boolean) => void;

export class LaunchpadEngine {
  private midiAccess: WebMidi.MIDIAccess | null = null;
  private input: WebMidi.MIDIInput | null = null;
  private output: WebMidi.MIDIOutput | null = null;
  private messageCallback: LaunchpadMessageCallback | null = null;
  private connectionCallback: (connected: boolean) => void = () => {};

  public isConnected = false;

  constructor() {}

  async initialize(onConnect: (connected: boolean) => void) {
    this.connectionCallback = onConnect;
    try {
      this.midiAccess = await navigator.requestMIDIAccess();
      this.midiAccess.onstatechange = this.handleStateChange.bind(this);
      this.detectLaunchpad();
    } catch (err) {
      console.error("WebMIDI not supported or access denied.", err);
      this.connectionCallback(false);
    }
  }

  private handleStateChange(event: WebMidi.MIDIConnectionEvent) {
    this.detectLaunchpad();
  }

  private detectLaunchpad() {
    if (!this.midiAccess) return;

    let foundInput = null;
    let foundOutput = null;

    for (const input of this.midiAccess.inputs.values()) {
      if (input.name?.toLowerCase().includes("launchpad")) {
        foundInput = input;
        break;
      }
    }

    for (const output of this.midiAccess.outputs.values()) {
      if (output.name?.toLowerCase().includes("launchpad")) {
        foundOutput = output;
        break;
      }
    }

    if (foundInput && foundOutput) {
      if (!this.isConnected) {
        this.input = foundInput;
        this.output = foundOutput;
        this.input.onmidimessage = this.handleMidiMessage.bind(this);
        this.isConnected = true;
        this.reset();
        this.connectionCallback(true);
      }
    } else {
      if (this.isConnected) {
        this.isConnected = false;
        this.input = null;
        this.output = null;
        this.connectionCallback(false);
      }
    }
  }

  public setCallback(callback: LaunchpadMessageCallback) {
    this.messageCallback = callback;
  }

  private handleMidiMessage(event: WebMidi.MIDIMessageEvent) {
    if (!this.messageCallback || !event.data) return;
    
    const [status, note, velocity] = event.data;
    
    const isNoteOn = status === 144; // 0x90
    const isNoteOff = status === 128; // 0x80
    const isCC = status === 176; // 0xB0

    const effectiveVelocity = isNoteOff ? 0 : velocity;

    if (isNoteOn || isNoteOff) {
      // Main grid and right column
      // y = row (0-7), x = col (0-8)
      const y = Math.floor(note / 16);
      const x = note % 16;
      if (x <= 8 && y <= 7) {
        this.messageCallback(x, y, effectiveVelocity, false);
      }
    } else if (isCC) {
      // Top row (104 - 111)
      if (note >= 104 && note <= 111) {
        const x = note - 104;
        this.messageCallback(x, -1, effectiveVelocity, true);
      }
    }
  }

  public reset() {
    if (!this.output) return;
    // Reset mapping (CC 0, value 0)
    this.output.send([176, 0, 0]);
  }

  // Calculate MK1 Velocity Byte
  public static getColorVelocity(red: number, green: number, flags: number = 12): number {
    const r = Math.min(3, Math.max(0, red));
    const g = Math.min(3, Math.max(0, green));
    return (g * 16) + r + flags;
  }

  public setLed(x: number, y: number, color: LaunchpadColor) {
    if (!this.output) return;
    
    const velocity = LaunchpadEngine.getColorVelocity(color.red, color.green);
    
    if (y === -1) {
      // Top row (CC)
      if (x >= 0 && x <= 7) {
        this.output.send([176, 104 + x, velocity]);
      }
    } else {
      // Main grid + Right col
      if (x >= 0 && x <= 8 && y >= 0 && y <= 7) {
        const note = (y * 16) + x;
        this.output.send([144, note, velocity]);
      }
    }
  }

  public clearGrid() {
    if (!this.output) return;
    for (let y = -1; y < 8; y++) {
      for (let x = 0; x <= 8; x++) {
        if (y === -1 && x === 8) continue;
        this.setLed(x, y, { red: 0, green: 0 });
      }
    }
  }
}

export const launchpad = new LaunchpadEngine();
