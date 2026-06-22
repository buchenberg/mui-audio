/**
 * Normalized parameter value map: the contract between React UI and any
 * audio backend. Consumers drive these props from whatever state store
 * they use (JUCE parameter bridge, Web Audio API, plain React state, etc.).
 */
export interface AudioParameter {
  /** Normalized value in [0, 1] unless `min`/`max` override the range. */
  value: number;
  onChange: (value: number) => void;
  /** Display range. Defaults to 0..1. */
  min?: number;
  max?: number;
  /** Steps the value snaps to. `0` = continuous. */
  step?: number;
  /** Human-readable label shown next to / under the control. */
  label?: string;
  /** Current value formatted for display, e.g. "-3.2 dB". */
  formatValue?: (value: number) => string;
}

/** Linear interpolation helper. */
export function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}

/** Inverse lerp: returns t in [0, 1] for a value between min and max. */
export function unlerp(min: number, max: number, value: number): number {
  return max === min ? 0 : (value - min) / (max - min);
}

/** Clamp value to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
