import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import { clamp, lerp, type AudioParameter } from '../types';

export interface MuiAudioKnobProps extends AudioParameter {
  /** Knob pixel size (width = height). Default 64. */
  size?: number;
  /**
   * Degrees of rotation across the full range. 270° is classic audio-knob feel.
   * The arc spans ±`arcSpan/2` from the top (12 o'clock).
   */
  arcSpan?: number;
  /** Knob color (thumb + progress arc). Falls back to `theme.palette.primary.main`. */
  color?: string;
  /** Show the numeric value below the knob. Default true. */
  showValue?: boolean;
  /** Vertical drag distance (px) for a full 0→1 sweep. Smaller = more sensitive. Default 150. */
  dragSensitivity?: number;
  sx?: SxProps<Theme>;
}

/**
 * A rotary knob for audio parameters. Pointer-drag (vertical) to change value,
 * double-click to reset to midpoint, wheel to fine-tune.
 *
 * Pure presentational + pointer interaction — no backend coupling.
 */
export function MuiAudioKnob({
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0,
  label,
  formatValue,
  size = 64,
  arcSpan = 270,
  color,
  showValue = true,
  dragSensitivity = 150,
  sx,
}: MuiAudioKnobProps) {
  const dragState = useRef<{ startY: number; startT: number; pointerId: number } | null>(null);
  const range = max - min;

  // Normalize / denormalize between actual value and [0,1]
  const t = clamp((value - min) / (range || 1), 0, 1);
  const quantize = useCallback(
    (raw: number) => (step > 0 ? Math.round(raw / step) * step : raw),
    [step],
  );

  const setFromT = useCallback(
    (newT: number) => {
      const clamped = clamp(newT, 0, 1);
      onChange(quantize(lerp(min, max, clamped)));
    },
    [min, max, onChange, quantize],
  );

  // --- Pointer drag (vertical) ---
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = { startY: e.clientY, startT: t, pointerId: e.pointerId };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const ds = dragState.current;
    if (!ds || ds.pointerId !== e.pointerId) return;
    const delta = ds.startY - e.clientY; // up = increase
    setFromT(ds.startT + delta / dragSensitivity);
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragState.current?.pointerId === e.pointerId) {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      dragState.current = null;
    }
  };

  // --- Double-click resets to midpoint ---
  const onDoubleClick = () => setFromT(0.5);

  // --- Wheel fine-tune ---
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const dir = e.deltaY < 0 ? 1 : -1;
    setFromT(t + dir * 0.02);
  };

  // --- SVG arc geometry ---
  const radius = size / 2;
  const stroke = Math.max(4, size * 0.08);
  const trackRadius = radius - stroke / 2 - 2;
  const halfArc = arcSpan / 2;
  const startAngle = -90 - halfArc; // left end of arc
  const valueAngle = startAngle + arcSpan * t;

  // SVG arc path helper
  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const a = ((angleDeg - 0) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const describeArc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const start = polarToCartesian(cx, cy, r, a0);
    const end = polarToCartesian(cx, cy, r, a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    // sweep flag 1 = clockwise
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`;
  };

  const displayValue = formatValue ? formatValue(value) : value.toFixed(2);

  return (
    <Box
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        userSelect: 'none',
        touchAction: 'none',
        cursor: 'grab',
        '&:active': { cursor: 'grabbing' },
        ...sx,
      }}
    >
      <Box
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={displayValue}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={onDoubleClick}
        onWheel={onWheel}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); setFromT(t + (step || 0.01)); }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); setFromT(t - (step || 0.01)); }
          if (e.key === 'Home') { e.preventDefault(); setFromT(0); }
          if (e.key === 'End') { e.preventDefault(); setFromT(1); }
        }}
        sx={{ outline: 'none', '&:focus-visible': { '& svg': { filter: 'drop-shadow(0 0 4px currentColor)' } } }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
          <path
            d={describeArc(radius, radius, trackRadius, startAngle, startAngle + arcSpan)}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.2}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d={describeArc(radius, radius, trackRadius, startAngle, valueAngle)}
            fill="none"
            stroke={color ?? 'currentColor'}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          {/* Indicator line */}
          <line
            x1={radius}
            y1={radius}
            x2={polarToCartesian(radius, radius, trackRadius - stroke / 2 - 1, valueAngle).x}
            y2={polarToCartesian(radius, radius, trackRadius - stroke / 2 - 1, valueAngle).y}
            stroke={color ?? 'currentColor'}
            strokeWidth={Math.max(2, stroke * 0.5)}
            strokeLinecap="round"
          />
        </svg>
      </Box>
      {label && (
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
          {label}
        </Typography>
      )}
      {showValue && (
        <Typography variant="caption" sx={{ lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          {displayValue}
        </Typography>
      )}
    </Box>
  );
}
