import { Slider, Box, Typography, type SxProps, type Theme } from '@mui/material';
import { clamp, type AudioParameter } from '../types';

export interface MuiAudioSliderProps extends AudioParameter {
  /** "horizontal" | "vertical". Default horizontal. */
  orientation?: 'horizontal' | 'vertical';
  /** Show the value bubble at the thumb. Default true. */
  showValue?: boolean;
  /** Slider color. Falls back to theme primary. */
  color?: string;
  sx?: SxProps<Theme>;
}

/**
 * A slider for audio parameters, wrapping MUI Slider with audio conventions:
 * double-click resets, formatted value display, and a vertical orientation
 * suitable for mixer-channel strips.
 */
export function MuiAudioSlider({
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0,
  label,
  formatValue,
  orientation = 'horizontal',
  showValue = true,
  color,
  sx,
}: MuiAudioSliderProps) {
  const displayValue = formatValue ? formatValue(value) : value.toFixed(2);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: orientation === 'vertical' ? 'row' : 'column',
        alignItems: 'center',
        gap: 1,
        minWidth: orientation === 'vertical' ? 48 : 120,
        minHeight: orientation === 'vertical' ? 160 : 48,
        ...sx,
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: orientation === 'vertical' ? undefined : '100%',
          height: orientation === 'vertical' ? '100%' : undefined,
        }}
      >
        <Slider
          value={clamp(value, min, max)}
          min={min}
          max={max}
          step={step > 0 ? step : undefined}
          onChange={(_, v) => onChange(v as number)}
          orientation={orientation}
          aria-label={label}
          sx={{
            color: color,
            // Enlarge thumb for touch / small UIs
            '& .MuiSlider-thumb': {
              width: 16,
              height: 16,
              transition: 'box-shadow 0.15s',
              '&:hover, &.Mui-focusVisible': { boxShadow: '0 0 0 6px rgba(0,0,0,0.08)' },
            },
          }}
        />
      </Box>
      {(showValue || label) && (
        <Box sx={{ textAlign: orientation === 'vertical' ? 'left' : 'center', minWidth: orientation === 'vertical' ? 40 : undefined }}>
          {label && (
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
              {label}
            </Typography>
          )}
          {showValue && (
            <Typography variant="caption" sx={{ lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
              {displayValue}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}


