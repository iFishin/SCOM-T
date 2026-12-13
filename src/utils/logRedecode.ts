import type { SerialLogEntry } from "../serial/types.ts";
import { decodeBytes } from "./textDecoding.ts";
import type { TextEncoding } from "./encoding.ts";

/**
 * 换字符集后，把屏幕上已有的接收行按新编码重解一遍。
 *
 * `rawBytes` 才是设备真正发出的字节，`payload` 只是当初那次解码的结果。
 * 不重解的话，用户把 UTF-8 改成 GB18030 之后，新数据是对的、旧行还是乱码，
 * 看起来像设置没生效。
 *
 * 只处理 ASCII 视图的接收行：
 * - HEX 视图的 payload 是十六进制文本，不经过解码；
 * - 发送行是用户自己敲的原文，换接收编码不该改写它；
 * - 没有 rawBytes 的旧日志（升级前恢复出来的）无从重解，保持原样。
 */
export function redecodeReceivedEntries(
  entries: SerialLogEntry[],
  encoding: TextEncoding,
): { entries: SerialLogEntry[]; changed: boolean } {
  let changed = false;
  const next = entries.map((entry) => {
    if (entry.direction !== "received" || entry.mode !== "ascii") return entry;
    if (!entry.rawBytes || entry.rawBytes.length === 0) return entry;
    const payload = decodeBytes(entry.rawBytes, encoding);
    if (payload === entry.payload) return entry;
    changed = true;
    return { ...entry, payload };
  });
  return { entries: changed ? next : entries, changed };
}
