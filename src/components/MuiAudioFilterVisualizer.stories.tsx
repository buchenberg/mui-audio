import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MuiAudioFilterVisualizer, type FilterBand } from './MuiAudioFilterVisualizer';
import { MuiAudioKnob } from './MuiAudioKnob';

const meta: Meta<typeof MuiAudioFilterVisualizer> = {
  title: 'Components/MuiAudioFilterVisualizer',
  component: MuiAudioFilterVisualizer,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Lowpass: Story = {
  render: () => (
    <MuiAudioFilterVisualizer
      bands={[{ id: 'lp', type: 'lowpass', frequency: 1000, q: 0.707 }]}
      width={480}
      height={160}
    />
  ),
};

export const HighShelfBoost: Story = {
  render: () => (
    <MuiAudioFilterVisualizer
      bands={[{ id: 'hs', type: 'highshelf', frequency: 4000, gain: 9 }]}
      width={480}
      height={160}
    />
  ),
};

export const PeakEQ: Story = {
  render: () => (
    <MuiAudioFilterVisualizer
      bands={[{ id: 'peak', type: 'peak', frequency: 250, gain: -6, q: 1.4 }]}
      width={480}
      height={160}
    />
  ),
};

/** Interactive: adjust frequency & Q with knobs, watch the curve update. */
export const Interactive: Story = {
  render: () => {
    const [freq, setFreq] = useState(0.5); // 0..1 → 20Hz..20kHz (log)
    const [q, setQ] = useState(0.4);
    const actualFreq = 20 * Math.pow(1000, freq); // 20 → 20000
    const bands: FilterBand[] = [
      { id: 'lp', type: 'lowpass', frequency: actualFreq, q: 0.5 + q * 10 },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <MuiAudioFilterVisualizer bands={bands} width={480} height={160} />
        <div style={{ display: 'flex', gap: 32 }}>
          <MuiAudioKnob
            value={freq}
            onChange={setFreq}
            label="Cutoff"
            formatValue={() => `${actualFreq >= 1000 ? (actualFreq / 1000).toFixed(2) + 'k' : actualFreq.toFixed(0)}Hz`}
          />
          <MuiAudioKnob value={q} onChange={setQ} label="Resonance" />
        </div>
      </div>
    );
  },
};
