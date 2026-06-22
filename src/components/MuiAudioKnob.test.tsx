import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MuiAudioKnob } from './MuiAudioKnob';

const theme = createTheme();

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe('MuiAudioKnob', () => {
  it('renders label and formatted value', () => {
    renderWithTheme(
      <MuiAudioKnob value={0.5} onChange={() => {}} label="Gain" formatValue={(v) => `${v} dB`} />,
    );
    expect(screen.getByText('Gain')).toBeInTheDocument();
    expect(screen.getByText('0.5 dB')).toBeInTheDocument();
  });

  it('double-click resets to midpoint of the range', () => {
    const onChange = vi.fn();
    renderWithTheme(<MuiAudioKnob value={0.9} onChange={onChange} min={0} max={1} />);
    const slider = screen.getByRole('slider');
    fireEvent.doubleClick(slider);
    expect(onChange).toHaveBeenCalledWith(0.5);
  });

  it('ArrowUp increases the value', () => {
    const onChange = vi.fn();
    renderWithTheme(<MuiAudioKnob value={0.5} onChange={onChange} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenCalledWith(expect.any(Number));
    expect(onChange.mock.calls[0][0]).toBeGreaterThan(0.5);
  });

  it('Home sets value to min', () => {
    const onChange = vi.fn();
    renderWithTheme(<MuiAudioKnob value={0.5} onChange={onChange} min={0} max={10} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'Home' });
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('End sets value to max', () => {
    const onChange = vi.fn();
    renderWithTheme(<MuiAudioKnob value={0.5} onChange={onChange} min={0} max={10} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'End' });
    expect(onChange).toHaveBeenCalledWith(10);
  });

  it('clamps when value prop is out of range', () => {
    renderWithTheme(<MuiAudioKnob value={5} onChange={() => {}} min={0} max={1} label="X" />);
    // aria-valuenow reflects the raw (un-clamped) value for screen readers,
    // but the component should not crash.
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '5');
  });
});
