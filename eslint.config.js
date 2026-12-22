const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  { ignores: ['dist/*', 'coverage/*'] },
  expoConfig,
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'react/prop-types': 'off',
      // axios.create is the documented way
      'import/no-named-as-default-member': 'off',
    },
  },
  { files: ['tests/**'], languageOptions: { globals: globals.jest } },
]);
