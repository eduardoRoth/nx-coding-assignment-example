const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');

// These options were migrated by @nx/webpack:convert-to-inferred from
// the project.json file and merged with the options in this file
const configValues = {
  build: {
    default: {
      outputPath: '../dist/server',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      assets: ['./src/assets'],
      target: 'node',
      compiler: 'tsc',
      // The inferred build runs with NODE_ENV=production, which would turn these on.
      // Pin the removed executor's defaults so the output stays an unhashed main.js.
      optimization: false,
      outputHashing: 'none',
      sourceMap: false,
    },
    production: {
      optimization: true,
      extractLicenses: true,
      inspect: false,
      fileReplacements: [],
    },
  },
};

// Determine the correct configValue to use based on the configuration
const configuration = process.env.NX_TASK_TARGET_CONFIGURATION || 'default';

const buildOptions = {
  ...configValues.build.default,
  ...configValues.build[configuration],
};

/**
 * @type{import('webpack').WebpackOptionsNormalized}
 */
module.exports = () => ({
  plugins: [new NxAppWebpackPlugin(buildOptions)],
});
