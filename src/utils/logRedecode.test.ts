import { describe, expect, it } from "vitest";
import { redecodeReceivedEntries } from "./logRedecode.ts";
import type { SerialLogEntry } from "../serial/types.ts";

function entry(over: Partial<SerialLogEntry> = {}): SerialLogEntry {
  return {
    id: "1",
    direction: "received",
    mode: "ascii",
    payload: "",
    timestamp: "[00:00:00.000]",
    seq: 1,
    ...over,
  };
}

// "中文" 的 GB18030 字节。在 UTF-8 下这四个字节全部非法，会被无损解码器
// 输出成 \xD6\xD0\xCE\xC4 —— 正是 #38 里用户看到的样子。
const ZH_GB_BYTES = Uint8Array.from([0xd6, 0xd0, 0xce, 0xc4]);

describe("redecodeReceivedEntries", () => {
  it("re-decodes a received ASCII line from its raw bytes", () => {
    const log = entry({ payload: "\\xD6\\xD0\\xCE\\xC4", rawBytes: ZH_GB_BYTES });
    const { entries, changed } = redecodeReceivedEntries([log], "gb18030");
    expect(changed).toBe(true);
    expect(entries[0].payload).toBe("中文");
    // 原始字节不动：HEX 视图与落盘仍然按设备真实发出的字节走。
    expect(entries[0].rawBytes).toBe(ZH_GB_BYTES);
  });

  it("returns the same array when nothing would change", () => {
    const log = entry({ payload: "中文", rawBytes: ZH_GB_BYTES });
    const input = [log];
    const { entries, changed } = redecodeReceivedEntries(input, "gb18030");
    expect(changed).toBe(false);
    expect(entries).toBe(input);
    expect(entries[0]).toBe(log);
  });

  it("leaves HEX-view rows alone", () => {
    const log = entry({ mode: "hex", payload: "D6 D0 CE C4", rawBytes: ZH_GB_BYTES });
    const { entries, changed } = redecodeReceivedEntries([log], "gb18030");
    expect(changed).toBe(false);
    expect(entries[0].payload).toBe("D6 D0 CE C4");
  });

  it("leaves sent rows alone: they are the text the user typed", () => {
    const log = entry({
      direction: "sent",
      payload: "中文",
      rawBytes: ZH_GB_BYTES,
    });
    const { changed } = redecodeReceivedEntries([log], "utf-8");
    expect(changed).toBe(false);
  });

  it("keeps pre-upgrade rows that carry no raw bytes", () => {
    const log = entry({ payload: "\\xD6\\xD0" });
    const { changed } = redecodeReceivedEntries([log], "gb18030");
    expect(changed).toBe(false);
  });

  it("round-trips: gb18030 → utf-8 restores the escapes", () => {
    const log = entry({ payload: "中文", rawBytes: ZH_GB_BYTES });
    const back = redecodeReceivedEntries([log], "utf-8");
    expect(back.entries[0].payload).toBe("\\xD6\\xD0\\xCE\\xC4");
  });
});
