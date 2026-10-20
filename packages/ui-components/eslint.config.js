import eslintReact from '@eslint-react/eslint-plugin';
import { defineConfig } from 'eslint/config';
import storybook from 'eslint-plugin-storybook';

import baseConfig from '../../eslint.config.js';

export default defineConfig([
  ...baseConfig,
  eslintReact.configs['recommended-typescript'],
  ...storybook.configs['flat/recommended'],
]);
