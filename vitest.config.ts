import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      '**/vite.config.{mjs,js,ts,mts}',
      '**/vitest.config.{mjs,js,ts,mts}',
      // client has both configs; vitest.config.ts is the one Vitest uses there.
      '!client/vite.config.ts',
      // Keep this aggregator config from being picked up as a project itself.
      '!vitest.config.ts',
    ],
  },
});
