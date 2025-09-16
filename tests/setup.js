/**
 * Jest Setup for WhatsApp Shuttle Bot Tests
 */

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.WHATSAPP_SESSION_PATH = './test-session';
process.env.AZURE_OPENAI_ENDPOINT = 'https://test.openai.azure.com/';
process.env.AZURE_OPENAI_API_KEY = 'test-api-key';
process.env.AZURE_OPENAI_DEPLOYMENT_NAME = 'test-deployment';

// Mock WhatsApp Baileys connection for tests
global.mockBaileysConnection = {
  sendMessage: () => Promise.resolve({ status: 'success' }),
  ev: {
    on: () => {},
    removeAllListeners: () => {}
  },
  user: {
    id: 'test@s.whatsapp.net'
  },
  ws: {
    readyState: 1
  }
};

// Global test utilities (will be set up in beforeEach of each test)
global.testUtils = {
  mockUser: {
    number: '+91-9876543210',
    name: 'Test User'
  },
  
  mockAdmin: {
    number: '+91-9876543211',
    name: 'Test Admin'
  }
};

// Global error handler for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});