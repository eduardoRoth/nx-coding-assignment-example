import baseConfig from '../eslint.config.mjs';
import nx from '@nx/eslint-plugin';
import playwright from 'eslint-plugin-playwright';

const eslintConfig = [
  ...baseConfig,
  ...nx.configs['flat/react'],
  playwright.configs['flat/recommended'],
  {
    files: ['e2e/**/*.{ts,js,tsx,jsx}'],
    // Override or add rules here
    rules: {},
  },
  {
    files: ['src/**/*.{spec,test}.{ts,js,tsx,jsx}'],
    rules: {
      // Reported after the flat config / ESLint v10 migration on the Vitest unit tests, which the
      // Playwright preset does not recognize as test blocks. Still enforced for the e2e tests.
      'playwright/no-standalone-expect': 'off',
    },
  },
];

export default eslintConfig;
