module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Les dépendances livrées en ESM (React Navigation, Expo, Zustand…) doivent
  // être transformées, contrairement au réglage par défaut du preset React Native.
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|expo|@expo|zustand|use-latest-callback|react-freeze|nanoid))',
  ],
};
