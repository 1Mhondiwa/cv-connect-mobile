module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['./tests/setup.js'],
  // The first screen of a file loads the whole app, which takes a while on a cold start
  testTimeout: 30_000,
  testMatch: ['**/tests/**/*.test.js?(x)'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  // Jest leaves packages as they are, but these are published as untranslated source
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-webrtc))'],
};
