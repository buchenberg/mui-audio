import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MuiAudioKnob } from './MuiAudioKnob';

const meta: Meta<typeof MuiAudioKnob> = {
  title: 'Components/MuiAudioKnob',
  component: MuiAudioKnob,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [v, setV] = useState(0.5);
    return <MuiAudioKnob value={v} onChange={setV} label="Gain" formatValue={(x) => `${(x * 100).toFixed(0)}%`} />;
  },
};

export const BipolarRange: Story = {
  render: () => {
    const [v, setV] = useState(0);
    return (
      <MuiAudioKnob
        value={v}
        onChange={setV}
        min={-12}
        max={12}
        label="Pan"
        formatValue={(x) => `${x > 0 ? '+' : ''}${x.toFixed(1)}`}
        size={80}
      />
    );
  },
};

export const Small: Story = {
  render: () => {
    const [v, setV] = useState(0.7);
    return <MuiAudioKnob value={v} onChange={setV} size={40} />;
  },
};

export const Large: Story = {
  render: () => {
    const [v, setV] = useState(0.3);
    return <MuiAudioKnob value={v} onChange={setV} size={120} arcSpan={300} label="Cutoff" />;
  },
};

export const KnobBank: Story = {
  render: () => {
    const [vals, setVals] = useState([0.2, 0.5, 0.8, 0.4]);
    const labels = ['Attack', 'Decay', 'Sustain', 'Release'];
    return (
      <div style={{ display: 'flex', gap: 24 }}>
        {vals.map((v, i) => (
          <MuiAudioKnob
            key={i}
            value={v}
            onChange={(nv) => setVals((prev) => prev.map((p, j) => (j === i ? nv : p)))}
            label={labels[i]}
            formatValue={(x) => `${(x * 1000).toFixed(0)}ms`}
          />
        ))}
      </div>
    );
  },
};
