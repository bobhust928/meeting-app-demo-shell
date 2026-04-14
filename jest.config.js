module.exports = {
  roots: ['<rootDir>/src/meeting'],
  testEnvironment: 'jsdom',
  testMatch: ['**/__tests__/**/*.+(ts|tsx)'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/src/$1',
    '\\.(css)$': 'identity-obj-proxy',
    '\\.(svg|png|jpg|jpeg|gif|mp3)$': '<rootDir>/src/meeting/test/fileMock.ts',
  },
  setupFilesAfterEnv: ['<rootDir>/src/meeting/test/setup.ts'],
};
