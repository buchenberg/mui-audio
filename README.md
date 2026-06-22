# MUI Audio

MUI Audio is a React component library that provides audio application UI components built with [Material-UI](https://mui.com/), for use in web UI based [JUCE](https://juce.com/) framework applications or other web applications.

## Components

- **`MuiAudioKnob`** — A rotary knob for controlling audio parameters, with pointer-drag, double-click reset, wheel fine-tune, and keyboard support. Built with a custom SVG arc and MUI typography.
- **`MuiAudioSlider`** — A slider for audio parameters wrapping MUI Slider, with horizontal/vertical orientations (mixer-channel-strip friendly), formatted value display, and custom thumb styling.
- **`MuiAudioFilterVisualizer`** — An SVG frequency-response curve visualizer that renders one or more filter bands (lowpass, highpass, bandpass, notch, lowshelf, highshelf, peak) with composable magnitude curves.

## Getting Started

### Prerequisites

- React 18 or 19
- Material-UI v6+ (v7/v8/v9 supported)
- Emotion (peer dependency of MUI)

### Installation

```bash
pnpm add mui-audio @mui/material @emotion/react @emotion/styled react react-dom
```

### Quick Start

```tsx
import { MuiAudioKnob, MuiAudioSlider } from 'mui-audio';
import { useState } from 'react';

function MyPlugin() {
  const [gain, setGain] = useState(0.5);
  const [cutoff, setCutoff] = useState(0.3);

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <MuiAudioKnob
        value={gain}
        onChange={setGain}
        label="Gain"
        formatValue={(v) => `${(v * 100).toFixed(0)}%`}
      />
      <MuiAudioSlider
        value={cutoff}
        onChange={setCutoff}
        label="Cutoff"
        min={0}
        max={1}
      />
    </div>
  );
}
```

## Architecture

All components are **pure presentational** — they are driven entirely by React props (`value` / `onChange`) with no backend coupling. This makes them equally usable in:

- JUCE WebBrowserComponent UIs (wire `onChange` to your parameter bridge)
- Web Audio API applications
- Standalone React web apps
- Storybook development and testing

The shared [`AudioParameter`](./src/types.ts) interface defines the common contract: `value`, `onChange`, `min`, `max`, `step`, `label`, and `formatValue`.

## Development

```bash
pnpm install          # Install dependencies
pnpm dev              # Start Storybook (http://localhost:6006)
pnpm test             # Run unit tests (Vitest + Testing Library)
pnpm test:watch       # Run tests in watch mode
pnpm build            # Build the library (ESM + CJS + .d.ts)
pnpm build:storybook  # Build static Storybook site
pnpm lint             # Type-check without emitting
```

### Tech Stack

| Tool | Purpose |
|------|---------|
| [Vite](https://vite.dev/) 8 | Library build (ESM + CJS) |
| [TypeScript](https://www.typescriptlang.org/) 6 | Type-safe components |
| [Vitest](https://vitest.dev/) 4 | Unit testing with jsdom |
| [Storybook](https://storybook.js.org/) 10 | Component playground |
| [Testing Library](https://testing-library.com/) | DOM-based component testing |
| [vite-plugin-dts](https://github.com/qmhc/vite-plugin-dts) | TypeScript declaration generation |

## License

[MIT](./LICENSE)
