const { defineConfig } = require('cypress');

module.exports = defineConfig({
  defaultCommandTimeout: 15000,
  video: false,
  e2e: {
    baseUrl: 'https://practicesoftwaretesting.com',
    testIsolation: true,
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.js',
  },
});
