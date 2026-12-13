import { describe, it, expect } from "vitest";
import { nextSessionName, fillMissingGroups, normalizeStoredConfig } from "./useSessionManager";
import type { SerialSession } from "./useSessionManager";

function session(id: string, groupId?: string): SerialSession {
  return {
    id,
    name: id,
    config: {
      path: "", baudRate: 115200, dataBits: "8", parity: "none", stopBits: "1",
      flowControl: "none", rts: false, dtr: false, connectionType: "serial",
      tcpHost: "", tcpPort: 23, tcpProtocol: "rfc2217",
    },
    groupId,
  };
}

describe("fillMissingGroups", () => {
  it("seeds a binding that only exists in the settings mirror", () => {
    const result = fillMissingGroups([session("a"), session("b")], { b: "prompts-b.yaml" });
    expect(result.changed).toBe(true);
    expect(result.sessions[0].groupId).toBeUndefined();
    expect(result.sessions[1].groupId).toBe("prompts-b.yaml");
  });

  it("never overwrites a live binding", () => {
    const result = fillMissingGroups([session("a", "prompts-live.yaml")], { a: "prompts-old.yaml" });
    expect(result.changed).toBe(false);
    expect(result.sessions[0].groupId).toBe("prompts-live.yaml");
  });

  it("returns the original array when nothing changes", () => {
    const sessions = [session("a", "prompts-a.yaml")];
    const result = fillMissingGroups(sessions, { zzz: "prompts-z.yaml" });
    expect(result.changed).toBe(false);
    expect(result.sessions).toBe(sessions);
  });
});

describe("nextSessionName", () => {
  it("starts at 串口1", () => {
    expect(nextSessionName([])).toBe("串口1");
  });

  it("fills the first free slot", () => {
    expect(nextSessionName(["串口1"])).toBe("串口2");
    expect(nextSessionName(["串口2"])).toBe("串口1");
  });

  it("reuses a freed slot instead of colliding", () => {
    // 串口2 was closed; adding should reuse "串口2", not duplicate "串口3".
    expect(nextSessionName(["串口1", "串口3"])).toBe("串口2");
  });

  it("ignores names that are not the default pattern", () => {
    expect(nextSessionName(["My Port", "串口1"])).toBe("串口2");
  });

  it("does not collide when all default slots are taken", () => {
    const taken = ["串口1", "串口2", "串口3", "串口4"];
    const name = nextSessionName(taken);
    expect(taken).not.toContain(name);
  });
});

describe("normalizeStoredConfig", () => {
  it("keeps a recognised encoding so the tab stays readable", () => {
    const config = normalizeStoredConfig({
      path: "/dev/tty.usb0", baudRate: 9600, dataBits: "8", parity: "none",
      stopBits: "1", flowControl: "none", rts: false, dtr: false,
      connectionType: "serial", tcpHost: "", tcpPort: 23, tcpProtocol: "rfc2217",
      receiveEncoding: "gb18030", sendEncoding: "shift_jis",
    });
    expect(config.receiveEncoding).toBe("gb18030");
    expect(config.sendEncoding).toBe("shift_jis");
    expect(config.baudRate).toBe(9600);
  });

  it("drops an unrecognised value so the legacy global setting still applies", () => {
    const config = normalizeStoredConfig({
      path: "", baudRate: 115200, dataBits: "8", parity: "none", stopBits: "1",
      flowControl: "none", rts: false, dtr: false, connectionType: "serial",
      tcpHost: "", tcpPort: 23, tcpProtocol: "rfc2217",
      // 手改 localStorage 或者将来删掉某个编码后的残留值
      receiveEncoding: "koi8-r" as never,
    });
    expect(config.receiveEncoding).toBeUndefined();
  });

  it("leaves encodings absent when the tab predates per-session encodings", () => {
    const config = normalizeStoredConfig({
      path: "", baudRate: 115200, dataBits: "8", parity: "none", stopBits: "1",
      flowControl: "none", rts: false, dtr: false, connectionType: "serial",
      tcpHost: "", tcpPort: 23, tcpProtocol: "rfc2217",
    });
    expect(config.receiveEncoding).toBeUndefined();
    expect(config.sendEncoding).toBeUndefined();
    // 其它字段照旧有默认值，缺字段的半截配置也不会 crash
    expect(config.baudRate).toBe(115200);
  });
});
