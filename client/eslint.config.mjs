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
];

export default eslintConfig;
