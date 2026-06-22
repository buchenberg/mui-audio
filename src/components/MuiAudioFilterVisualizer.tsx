import { useMemo } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import { clamp } from '../types';

/** A single filter band shown on the visualizer curve. */
export interface FilterBand {
  id: string;
  /** Filter type. */
  type: 'lowpass' | 'highpass' | 'bandpass' | 'notch' | 'lowshelf' | 'highshelf' | 'peak';
  /** Cutoff / center frequency in Hz. */
  frequency: number;
  /** Gain in dB (shelf / peak only). */
  gain?: number;
  /** Quality factor. */
  q?: number;
  /** Curve / fill color. Falls back to theme palette. */
  color?: string;
}

export interface MuiAudioFilterVisualizerProps {
  /** The bands to render. Bands are composited (summed) into one curve. */
  bands: FilterBand[];
  /** Frequency axis range. Default 20–20000. */
  minFreq?: number;
  maxFreq?: number;
  /** Plot height in px. Default 120. */
  height?: number;
  /** Plot width in px. If omitted, fills container width. */
  width?: number;
  /** Background fill under the curve. Pass `false` to disable. Default true. */
  fill?: boolean;
  /** Show frequency grid lines (50Hz, 100Hz, 1kHz, 10kHz). Default true. */
  showGrid?: boolean;
  sx?: SxProps<Theme>;
}

const MIN_DB = -24;
const MAX_DB = 24;

/** Map frequency (Hz) to X position using log scale. */
function freqToX(freq: number, width: number, minF: number, maxF: number): number {
  const t = (Math.log(freq) - Math.log(minF)) / (Math.log(maxF) - Math.log(minF));
  return t * width;
}

/** Approximate magnitude response (dB) of a single band at frequency f. */
function bandMagnitudeDb(band: FilterBand, f: number): number {
  const { type, frequency: fc, q = 0.707, gain = 0 } = band;
  // Normalized frequency ratio (avoid div-by-zero)
  const ratio = f / fc;

  switch (type) {
    case 'lowpass': {
      // -24 dB/oct slope approximation (Q adds resonance peak near fc)
      const pole = ratio >= 1 ? -12 * Math.log2(ratio) : 0;
      const resonance = ratio > 0.5 && ratio < 2 ? q * 6 * Math.exp(-((Math.log2(ratio)) ** 2) * 2) : 0;
      return pole + resonance;
    }
    case 'highpass': {
      const pole = ratio <= 1 ? 12 * Math.log2(1 / ratio) : 0;
      const resonance = ratio > 0.5 && ratio < 2 ? q * 6 * Math.exp(-((Math.log2(ratio)) ** 2) * 2) : 0;
      return pole + resonance;
    }
    case 'bandpass': {
      const dist = Math.abs(Math.log2(ratio));
      return -dist * (12 * q);
    }
    case 'notch': {
      const dist = Math.abs(Math.log2(ratio));
      return dist < 0.1 ? -60 : -Math.max(0, 12 - dist * 24);
    }
    case 'lowshelf': {
      return ratio <= 1 ? gain : gain * (1 / (1 + Math.pow(ratio, 2)));
    }
    case 'highshelf': {
      return ratio >= 1 ? gain : gain * (ratio * ratio) / (1 + ratio * ratio);
    }
    case 'peak': {
      // Bell curve centered on fc, width determined by Q
      const sigma = 1 / (2 * q);
      const dist = Math.log2(ratio);
      return gain * Math.exp(-((dist * dist) / (2 * sigma * sigma)));
    }
    default:
      return 0;
  }
}

/** Sum all bands' magnitude at frequency f. */
function compositeMagnitudeDb(bands: FilterBand[], f: number): number {
  return bands.reduce((sum, b) => sum + bandMagnitudeDb(b, f), 0);
}

/** Build an SVG path string for the composite curve. */
function buildCurvePath(
  bands: FilterBand[],
  width: number,
  height: number,
  minF: number,
  maxF: number,
  samples = 256,
): string {
  const yScale = height / (MAX_DB - MIN_DB);
  const midY = height / 2;

  const points: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const tx = i / samples;
    const freq = minF * Math.pow(maxF / minF, tx); // log-spaced
    const db = compositeMagnitudeDb(bands, freq);
    const x = tx * width;
    const y = midY - db * yScale;
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${clamp(y, 0, height).toFixed(2)}`);
  }
  return points.join(' ');
}

/**
 * Renders an SVG frequency-response curve for one or more filter bands.
 * Magnitudes are summed across bands. The curve uses an approximate analog
 * filter model — accurate enough for visualization, not for coefficient design.
 */
export function MuiAudioFilterVisualizer({
  bands,
  minFreq = 20,
  maxFreq = 20000,
  height = 120,
  width,
  fill = true,
  showGrid = true,
  sx,
}: MuiAudioFilterVisualizerProps) {
  const plotWidth = width ?? 320;
  const curvePath = useMemo(
    () => buildCurvePath(bands, plotWidth, height, minFreq, maxFreq),
    [bands, plotWidth, height, minFreq, maxFreq],
  );
  const fillPath = fill ? `${curvePath} L ${plotWidth} ${height} L 0 ${height} Z` : undefined;

  // Grid line frequencies
  const gridFreqs = [50, 100, 1000, 10000];
  const grid = showGrid ? gridFreqs.map((f) => ({
    f,
    x: freqToX(f, plotWidth, minFreq, maxFreq),
  })) : [];

  return (
    <Box sx={{ display: 'inline-block', ...sx }} role="img" aria-label="Filter frequency response">
      <svg width={plotWidth} height={height} viewBox={`0 0 ${plotWidth} ${height}`}>
        {/* Grid */}
        {grid.map(({ f, x }) => (
          <g key={f}>
            <line x1={x} y1={0} x2={x} y2={height} stroke="currentColor" strokeOpacity={0.1} />
            <text x={x + 2} y={height - 4} fontSize={9} fillOpacity={0.5}>
              {f >= 1000 ? `${f / 1000}k` : f}
            </text>
          </g>
        ))}
        {/* Center line (0 dB) */}
        <line x1={0} y1={height / 2} x2={plotWidth} y2={height / 2} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="2 2" />

        {/* Curve fill */}
        {fillPath && (
          <path d={fillPath} fill="currentColor" fillOpacity={0.12} />
        )}
        {/* Curve stroke */}
        <path d={curvePath} fill="none" stroke="currentColor" strokeWidth={1.5} />
      </svg>
    </Box>
  );
}


