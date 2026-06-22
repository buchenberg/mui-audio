// Storybook 10 type re-export for main.ts.
// In Storybook 9.x+, this is auto-generated. We declare a minimal shim
// so the config compiles without depending on a generated types file.
import type { FrameworkOptions } from '@storybook/react-vite';

export type StorybookConfig = {
  stories: string[];
  addons?: string[];
  framework: {
    name: '@storybook/react-vite';
    options: FrameworkOptions;
  };
};
