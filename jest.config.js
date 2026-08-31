module.exports = {
  transform: {
    '^.+\\.(js|ts|tsx)$': 'babel-jest',
  },
  moduleNameMapper: {
    '^react-native$': '<rootDir>/src/__mocks__/react-native.js',
    '^@react-native-async-storage/async-storage$': '<rootDir>/src/__mocks__/async-storage.js',
    '^@react-native-community/netinfo$': '<rootDir>/src/__mocks__/netinfo.js',
  },
  testEnvironment: 'node',
  setupFiles: [],
  setupFilesAfterEnv: [],
};
