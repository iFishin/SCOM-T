import { useCallback, useState } from "react";
import type { SerialConfig } from "./useSerialPort.ts";
import { DEFAULT_CONFIG_FILE } from "../utils/sessionConfigFile.ts";
import { DEFAULT_ENCODING, isTextEncoding } from "../utils/encoding.ts";

const MAX_SESSIONS = 4;
const STORAGE_KEY = "scom_t_sessions";

export type SerialSession = {
  id: string;
  name: string;
  config: SerialConfig;
  /**
   * 该标签页所属的指令组（issue #60）。同组的标签页共用一套指令与进度；
   * 当前 1 个组 = 1 个配置文件，所以这个值同时是 yaml 文件名，空/缺失时
   * 取全局默认 "prompts.yaml"。
   */
  groupId?: string;
};

/** 0.3.92 及以前把组存在这个字段上，读取时兜底，保证升级不丢绑定。 */
type StoredSession = SerialSession & { activeConfigFile?: string };

function defaultConfig(): SerialConfig {
  return {
    path: "",
    baudRate: 115200,
    dataBits: "8",
    parity: "none",
    stopBits: "1",
    flowControl: "none",
    rts: false,
    dtr: false,
    connectionType: "serial",
    tcpHost: "",
    tcpPort: 23,
    tcpProtocol: "rfc2217",
    // 编码跟着标签页走（0.3.94）：新标签页从 UTF-8 起，改了只影响自己。
    receiveEncoding: DEFAULT_ENCODING,
    sendEncoding: DEFAULT_ENCODING,
  };
}

function generateId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Smallest "串口N" not already in use, so closing + re-adding never collides. */
export function nextSessionName(existingNames: string[]): string {
  const taken = new Set(existingNames);
  for (let n = 1; n <= MAX_SESSIONS + 1; n++) {
    const name = `串口${n}`;
    if (!taken.has(name)) return name;
  }
  return `串口${existingNames.length + 1}`;
}

/**
 * Fill in group bindings that only exist in the settings mirror (written by a
 * version that kept the binding outside this hook). Missing entries only — a
 * live selection is never overwritten.
 */
export function fillMissingGroups(
  sessions: SerialSession[],
  byId: Record<string, string>,
): { sessions: SerialSession[]; changed: boolean } {
  let changed = false;
  const next = sessions.map((s) => {
    if (s.groupId) return s;
    const groupId = byId[s.id];
    if (!groupId) return s;
    changed = true;
    return { ...s, groupId };
  });
  return { sessions: changed ? next : sessions, changed };
}

/**
 * Stored configs may predate per-session encodings, or carry a hand-edited
 * value that no longer parses. Keep a recognised encoding; a missing/unknown
 * one stays `undefined` so the legacy global setting still applies instead of
 * silently forcing UTF-8 on devices that were readable before the upgrade.
 */
export function normalizeStoredConfig(config: SerialConfig | undefined): SerialConfig {
  const { receiveEncoding, sendEncoding, ...rest } = config ?? ({} as SerialConfig);
  return {
    ...defaultConfig(),
    ...rest,
    receiveEncoding: isTextEncoding(receiveEncoding) ? receiveEncoding : undefined,
    sendEncoding: isTextEncoding(sendEncoding) ? sendEncoding : undefined,
  };
}

function loadSessions(): SerialSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredSession[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, MAX_SESSIONS).map((s) => {
          const { activeConfigFile, ...rest } = s;
          return {
            ...rest,
            config: normalizeStoredConfig(s.config),
            // Corrupt/hand-edited storage must not put a non-string where the
            // group id is expected; old entries only have `activeConfigFile`.
            groupId:
              typeof s.groupId === "string" && s.groupId
                ? s.groupId
                : typeof activeConfigFile === "string" && activeConfigFile
                  ? activeConfigFile
                  : undefined,
          };
        });
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function saveSessions(sessions: SerialSession[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // ignore
  }
}

export function useSessionManager(onSessionsChange?: (sessions: SerialSession[]) => void) {
  const [sessions, setSessions] = useState<SerialSession[]>(() => {
    const loaded = loadSessions();
    if (loaded.length === 0) {
      return [{ id: generateId(), name: "串口1", config: defaultConfig() }];
    }
    return loaded;
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => sessions[0]?.id ?? "");

  const persist = useCallback((next: SerialSession[]) => {
    setSessions(next);
    saveSessions(next);
    onSessionsChange?.(next);
  }, [onSessionsChange]);

  /**
   * @param groupId 新标签页所属的指令组；缺省沿用全局默认，
   *   SessionManager 新建标签页时会先派生一份独立配置再传进来。
   */
  function createSession(groupId?: string) {
    if (sessions.length >= MAX_SESSIONS) return;
    const newSession: SerialSession = {
      id: generateId(),
      name: nextSessionName(sessions.map((s) => s.name)),
      config: defaultConfig(),
      groupId: groupId || DEFAULT_CONFIG_FILE,
    };
    const next = [...sessions, newSession];
    persist(next);
    setActiveSessionId(newSession.id);
  }

  /** Bind a tab to another prompt group (its shared config file). */
  const setSessionGroup = useCallback((id: string, groupId: string) => {
    const next = sessions.map((s) =>
      s.id === id ? { ...s, groupId } : s
    );
    persist(next);
  }, [sessions, persist]);

  /**
   * Fill in bindings that only exist in the mirrored settings (written by an
   * older version, before this hook owned the group). Only missing entries are
   * touched, so a live selection is never overwritten.
   */
  const hydrateGroups = useCallback((byId: Record<string, string>) => {
    const result = fillMissingGroups(sessions, byId);
    if (result.changed) persist(result.sessions);
  }, [sessions, persist]);

  function closeSession(id: string) {
    if (sessions.length <= 1) return;
    const next = sessions.filter((s) => s.id !== id);
    persist(next);
    if (activeSessionId === id) {
      setActiveSessionId(next[0]?.id ?? "");
    }
  }

  function renameSession(id: string, name: string) {
    const next = sessions.map((s) => (s.id === id ? { ...s, name } : s));
    persist(next);
  }

  function updateSessionConfig(id: string, config: Partial<SerialConfig>) {
    const next = sessions.map((s) =>
      s.id === id ? { ...s, config: { ...s.config, ...config } } : s
    );
    persist(next);
  }

  function setActive(id: string) {
    setActiveSessionId(id);
  }

  function reorderSession(draggedId: string, targetId: string) {
    if (draggedId === targetId) return;
    const from = sessions.findIndex((s) => s.id === draggedId);
    if (from < 0) return;
    const next = [...sessions];
    const [moved] = next.splice(from, 1);
    // Recompute the target's index *after* removal (rather than reusing its
    // pre-removal index) so the insertion point is consistent regardless of
    // drag direction — otherwise removing `from` shifts everything after it
    // left by one only when from < to, making forward/backward drags land on
    // opposite sides of the target.
    const to = next.findIndex((s) => s.id === targetId);
    if (to < 0) return;
    next.splice(to, 0, moved);
    persist(next);
  }

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];

  return {
    sessions,
    activeSessionId,
    activeSession,
    createSession,
    closeSession,
    renameSession,
    updateSessionConfig,
    setSessionGroup,
    hydrateGroups,
    setActive,
    reorderSession,
    maxSessions: MAX_SESSIONS,
  };
}