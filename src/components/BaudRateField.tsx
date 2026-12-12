import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { t } from "../i18n.ts";
import type { Lang } from "../i18n.ts";

/** Sentinel option that flips the field into free-text mode. */
const CUSTOM = "__custom__";
/** Anything above this is almost certainly a typo, not a real UART clock. */
const MAX_BAUD = 20_000_000;

/** Closest preset, used when leaving custom mode with an off-list value. */
export function nearestRate(value: number, rates: number[]): number {
  if (rates.length === 0) return 115200;
  return rates.reduce(
    (best, r) => (Math.abs(r - value) < Math.abs(best - value) ? r : best),
    rates[0],
  );
}

type BaudRateFieldProps = {
  value: number;
  rates: number[];
  onChange: (value: number) => void;
  disabled?: boolean;
  lang: Lang;
  /** Shared input/select styling so both layouts keep their own width. */
  className: string;
  title?: string;
};

/**
 * Baud rate picker: a short preset list plus a typed escape hatch.
 *
 * The presets are deliberately limited to common rates (issue #63). Anything
 * else — 76800, 3.5M, or a rate restored from an older config — is reachable
 * by typing, so trimming the list never makes a rate unusable.
 */
export function BaudRateField({
  value,
  rates,
  onChange,
  disabled,
  lang,
  className,
  title,
}: BaudRateFieldProps) {
  const [customMode, setCustomMode] = useState(false);
  // An off-list value (old config, typed rate) has no matching <option>; show
  // it as text instead of an empty select.
  const isCustom = customMode || !rates.includes(value);
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
    if (rates.includes(value)) setCustomMode(false);
  }, [value, rates]);

  if (!isCustom) {
    return (
      <select
        className={className}
        value={String(value)}
        title={title}
        disabled={disabled}
        onChange={(e) => {
          const raw = e.currentTarget.value;
          if (raw === CUSTOM) {
            setCustomMode(true);
            return;
          }
          onChange(Number(raw));
        }}
      >
        {rates.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
        <option value={CUSTOM}>{t("baud_custom", lang)}</option>
      </select>
    );
  }

  return (
    <div className="relative">
      <input
        className={`${className} pr-6`}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        title={title}
        disabled={disabled}
        onChange={(e) => {
          const digits = e.currentTarget.value.replace(/[^0-9]/g, "");
          setDraft(digits);
          const next = Number(digits);
          if (next > 0 && next <= MAX_BAUD) onChange(next);
        }}
        onBlur={() => {
          if (!draft) setDraft(String(value));
        }}
      />
      <button
        type="button"
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-40"
        title={t("baud_preset", lang)}
        disabled={disabled}
        onClick={() => {
          setCustomMode(false);
          // Leaving custom mode with an off-list value would leave the select
          // with nothing selected, so snap to the nearest preset.
          if (!rates.includes(value)) onChange(nearestRate(value, rates));
        }}
      >
        <RotateCcw size={11} />
      </button>
    </div>
  );
}
