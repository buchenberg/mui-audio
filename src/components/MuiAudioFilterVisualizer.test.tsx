import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MuiAudioFilterVisualizer, type FilterBand } from './MuiAudioFilterVisualizer';

const theme = createTheme();

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe('MuiAudioFilterVisualizer', () => {
  const bands: FilterBand[] = [
    { id: 'lp', type: 'lowpass', frequency: 1000, q: 0.707 },
  ];

  it('renders an SVG with the expected dimensions', () => {
    const { container } = renderWithTheme(
      <MuiAudioFilterVisualizer bands={bands} width={400} height={150} />,
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('width')).toBe('400');
    expect(svg?.getAttribute('height')).toBe('150');
  });

  it('renders grid lines by default', () => {
    const { container } = renderWithTheme(
      <MuiAudioFilterVisualizer bands={bands} width={400} height={120} />,
    );
    // Grid lines are <line> elements inside <g> elements with a text label
    const texts = container.querySelectorAll('svg text');
    expect(texts.length).toBeGreaterThan(0);
  });

  it('hides grid when showGrid=false', () => {
    const { container } = renderWithTheme(
      <MuiAudioFilterVisualizer bands={bands} width={400} height={120} showGrid={false} />,
    );
    const texts = container.querySelectorAll('svg text');
    expect(texts.length).toBe(0);
  });

  it('renders a curve path', () => {
    const { container } = renderWithTheme(
      <MuiAudioFilterVisualizer bands={bands} width={400} height={120} />,
    );
    const paths = container.querySelectorAll('svg path');
    // At least one path for the curve (fill may add another)
    expect(paths.length).toBeGreaterThanOrEqual(1);
  });

  it('renders a fill path when fill=true (default)', () => {
    const { container } = renderWithTheme(
      <MuiAudioFilterVisualizer bands={bands} width={400} height={120} />,
    );
    const filledPaths = Array.from(container.querySelectorAll('svg path')).filter(
      (p) => p.getAttribute('fill') && p.getAttribute('fill') !== 'none',
    );
    expect(filledPaths.length).toBeGreaterThan(0);
  });
});
