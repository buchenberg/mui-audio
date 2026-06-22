import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MuiAudioSlider } from './MuiAudioSlider';

const meta: Meta<typeof MuiAudioSlider> = {
  title: 'Components/MuiAudioSlider',
  component: MuiAudioSlider,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: () => {
    const [v, setV] = useState(0.5);
    return <MuiAudioSlider value={v} onChange={setV} label="Volume" formatValue={(x) => `${(x * 100).toFixed(0)}%`} />;
  },
};

export const Vertical: Story = {
  render: () => {
    const [v, setV] = useState(0.7);
    return <MuiAudioSlider value={v} onChange={setV} orientation="vertical" label="Volume" />;
  },
};

export const MixerChannel: Story = {
  render: () => {
    const [g, setG] = useState(0.8);
    const [pan, setPan] = useState(0);
    const [send, setSend] = useState(0.3);
    return (
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
        <MuiAudioSlider value={g} onChange={setG} orientation="vertical" label="Gain" formatValue={(x) => `${x.toFixed(2)}`} />
        <MuiAudioSlider value={pan} onChange={setPan} orientation="vertical" label="Pan" min={-1} max={1} />
        <MuiAudioSlider value={send} onChange={setSend} orientation="vertical" label="Send" />
      </div>
    );
  },
};
