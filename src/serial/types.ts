import type { PortInfo } from "tauri-plugin-serialplugin-api";

// ── Send / Receive modes ──

export type SendMode = "ascii" | "hex";
export type ReceiveMode = "ascii" | "hex";

// ── Logging ──

export type SerialLogDirection = "sent" | "received";
export type LogSource = "serial" | "tcp-client" | "tcp-server";
export type LogDisplayMode = "card" | "text" | "hex";

export type SerialLogEntry = {
  id: string;
  direction: SerialLogDirection;
  source?: LogSource;
  mode: SendMode | ReceiveMode;
  payload: string;
  /**
   * Exact transport bytes for lossless persistence/diagnostics.
   *
   * Uint8Array rather than number[]: a JS number array costs ~10x the bytes it
   * describes, and the live view can hold thousands of entries. Persistence
   * still writes a plain array so older crash logs stay readable.
   */
  rawBytes?: Uint8Array;
  /** 结尾符字节的 hex 表示（如 "0D 0A"）。仅 TX 且带结尾符时设置。 */
  terminator?: string;
  timestamp: string;
  /** Server-side timestamp embedded in TCP data stream, parsed for display */
  serverTs?: string;
  seq: number;
  /** Transport transfer id for TX lifecycle events. */
  transferId?: number;
  /** Complete lines end in LF; incomplete entries are snapshots/drains only. */
  complete?: boolean;
  /** Raw byte range in the serial event journal. */
  journalSeqStart?: number;
  journalSeqEnd?: number;
};

// ── Port ──

export type PortSummary = {
  path: string;
  label: string;
  detail: PortInfo;
};

export type SelectOption<T extends string> = {
  label: string;
  value: T;
};

// ── Serial config ──

export type SerialConfig = {
  path: string;
  baudRate: number;
  dataBits: "5" | "6" | "7" | "8";
  parity: "none" | "odd" | "even";
  stopBits: "1" | "1.5" | "2";
  flowControl: "none" | "software" | "hardware";
  rts: boolean;
  dtr: boolean;
};

// ── Constants ──

/**
 * Dropdown presets only — the baud field also accepts a typed value, so an
 * uncommon rate is never unreachable. Kept short on purpose (issue #63): a
 * 40-entry list puts near-miss values such as 76800 next to 115200, and
 * picking one still opens the port successfully, so the mistake only shows up
 * as garbage on the wire.
 */
export const BAUD_RATES = [
  1200, 2400, 4800, 9600, 14400, 19200, 28800, 38400,
  56000, 57600, 115200, 128000,
  230400, 256000, 460800, 512000, 921600,
  1000000, 1152000, 1500000, 2000000,
];

export const DATA_BITS_OPTIONS: SelectOption<SerialConfig["dataBits"]>[] = [
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "7", value: "7" },
  { label: "8", value: "8" },
];

export const PARITY_OPTIONS: SelectOption<SerialConfig["parity"]>[] = [
  { label: "无", value: "none" },
  { label: "奇校验", value: "odd" },
  { label: "偶校验", value: "even" },
];

export const STOP_BITS_OPTIONS: SelectOption<SerialConfig["stopBits"]>[] = [
  { label: "1", value: "1" },
  { label: "1.5", value: "1.5" },
  { label: "2", value: "2" },
];

export const FLOW_CONTROL_OPTIONS: SelectOption<SerialConfig["flowControl"]>[] = [
  { label: "无", value: "none" },
  { label: "软件 (XON/XOFF)", value: "software" },
  { label: "硬件 (RTS/CTS)", value: "hardware" },
];
