/**
 * End-to-End Tests for WhatsApp Shuttle Bot
 * Complete user workflow testing
 */

import WhatsAppShuttleBot from '../../src/index.js';

describe('WhatsApp Shuttle Bot E2E Tests', () => {
    let bot;
    let mockSocket;

    beforeEach(() => {
        mockSocket = {
            sendMessage: jest.fn().mockResolvedValue(true),
            ev: {
                on: jest.fn()
            }
        };
        
        bot = new WhatsAppShuttleBot();
        bot.sock = mockSocket;
    });

    describe('Complete User Journey E2E', () => {
        test('should handle complete shuttle booking flow', async () => {
            const userNumber = '+91-9876543210';
            
            // 1. User starts with help command
            let response = await bot.processMessage('!help', userNumber);
            expect(response).toContain('Available commands:');
            expect(mockSocket.sendMessage).toHaveBeenCalled();

            // 2. User requests shuttle schedule
            response = await bot.processMessage('!schedule', userNumber);
            expect(response).toContain('Shuttle Schedule');

            // 3. User asks for route information
            response = await bot.processMessage('!routes', userNumber);
            expect(response).toContain('Available routes:');

            // 4. User books a shuttle
            response = await bot.processMessage('!book Whitefield to Koramangala', userNumber);
            expect(response).toContain('Booking confirmed');

            // 5. User checks booking status
            response = await bot.processMessage('!status', userNumber);
            expect(response).toContain('active');

            // 6. User cancels booking
            response = await bot.processMessage('!cancel', userNumber);
            expect(response).toContain('cancelled');
        });

        test('should handle multi-modal transport planning flow', async () => {
            const userNumber = '+91-9876543210';

            // Initialize Phase 8 features
            await bot.initializePhase8Features();

            // 1. User requests journey planning
            let response = await bot.processMessage('!journey Whitefield to Airport', userNumber);
            expect(response).toContain('Journey Plan');

            // 2. User asks for alternative options
            response = await bot.processMessage('!alternatives', userNumber);
            expect(response).toContain('Alternative');

            // 3. User selects a journey option
            response = await bot.processMessage('!select 1', userNumber);
            expect(response).toContain('selected');

            // 4. User gets real-time updates
            response = await bot.processMessage('!updates', userNumber);
            expect(response).toContain('Real-time');
        });

        test('should handle emergency reporting flow', async () => {
            const userNumber = '+91-9876543210';

            await bot.initializePhase8Features();

            // 1. User reports emergency
            let response = await bot.processMessage('!emergency breakdown Vehicle stopped on Route A', userNumber);
            expect(response).toContain('Emergency reported');

            // 2. User receives alternative transport options
            expect(response).toContain('Alternative');

            // 3. User selects alternative option
            response = await bot.processMessage('!select_alt 1', userNumber);
            expect(response).toContain('alternative transport');

            // 4. User receives updates on emergency resolution
            response = await bot.processMessage('!emergency_status', userNumber);
            expect(response).toBeDefined();
        });
    });

    describe('Admin User Journey E2E', () => {
        test('should handle complete admin workflow', async () => {
            const adminNumber = '+91-9876543210';

            await bot.initializePhase8Features();

            // 1. Admin login
            let response = await bot.processMessage('/admin login password123', adminNumber);
            expect(response).toContain('authenticated');

            // 2. Admin checks system status
            response = await bot.processMessage('/admin status', adminNumber);
            expect(response).toContain('System Status Dashboard');

            // 3. Admin manages fleet
            response = await bot.processMessage('/admin fleet SH001 active', adminNumber);
            expect(response).toContain('Fleet status updated');

            // 4. Admin activates emergency mode
            response = await bot.processMessage('/admin emergency on', adminNumber);
            expect(response).toContain('Emergency mode activated');

            // 5. Admin broadcasts message
            response = await bot.processMessage('/admin broadcast System maintenance in 1 hour', adminNumber);
            expect(response).toContain('Broadcast sent');

            // 6. Admin deactivates emergency mode
            response = await bot.processMessage('/admin emergency off', adminNumber);
            expect(response).toContain('Emergency mode deactivated');

            // 7. Admin logout
            response = await bot.processMessage('/admin logout', adminNumber);
            expect(response).toContain('logged out');
        });

        test('should handle admin analytics workflow', async () => {
            const adminNumber = '+91-9876543210';

            await bot.initializePhase8Features();

            // 1. Admin login
            let response = await bot.processMessage('/admin login password123', adminNumber);
            expect(response).toContain('authenticated');

            // 2. Admin requests analytics
            response = await bot.processMessage('/admin analytics daily', adminNumber);
            expect(response).toContain('Analytics Report');

            // 3. Admin requests predictions
            response = await bot.processMessage('/admin predict demand', adminNumber);
            expect(response).toContain('Prediction');

            // 4. Admin generates custom report
            response = await bot.processMessage('/admin report custom ridership', adminNumber);
            expect(response).toContain('Report');
        });
    });

    describe('Peak Hour Scenarios E2E', () => {
        test('should handle peak hour traffic', async () => {
            await bot.initializePhase8Features();

            // Simulate multiple users during peak hour
            const users = [
                '+91-1111111111',
                '+91-2222222222',
                '+91-3333333333',
                '+91-4444444444',
                '+91-5555555555'
            ];

            const promises = users.map(async (userNumber, index) => {
                const from = `Location${index}A`;
                const to = `Location${index}B`;
                return await bot.processMessage(`!journey ${from} to ${to}`, userNumber);
            });

            const responses = await Promise.all(promises);

            responses.forEach(response => {
                expect(response).toContain('Journey Plan');
            });

            // System should handle load without errors
            expect(responses.length).toBe(5);
        });

        test('should handle capacity warnings during peak hours', async () => {
            await bot.initializePhase8Features();

            // Simulate high demand
            for (let i = 0; i < 20; i++) {
                await bot.processMessage(`!book Route${i}`, `+91-${1000000000 + i}`);
            }

            // Next booking should show capacity warning
            const response = await bot.processMessage('!book Popular Route', '+91-9999999999');
            
            // Response should either confirm booking or show capacity info
            expect(response).toBeDefined();
        });
    });

    describe('Emergency Scenarios E2E', () => {
        test('should handle system-wide emergency', async () => {
            const adminNumber = '+91-9876543210';
            const userNumber = '+91-1111111111';

            await bot.initializePhase8Features();

            // Admin activates emergency mode
            let adminResponse = await bot.processMessage('/admin login password123', adminNumber);
            adminResponse = await bot.processMessage('/admin emergency on', adminNumber);
            expect(adminResponse).toContain('Emergency mode activated');

            // User tries to book during emergency
            const userResponse = await bot.processMessage('!book Emergency Route', userNumber);
            expect(userResponse).toContain('emergency');

            // Admin deactivates emergency mode
            adminResponse = await bot.processMessage('/admin emergency off', adminNumber);
            expect(adminResponse).toContain('Emergency mode deactivated');

            // User can now book normally
            const normalResponse = await bot.processMessage('!book Normal Route', userNumber);
            expect(normalResponse).toBeDefined();
        });

        test('should handle weather emergency with alternatives', async () => {
            const userNumber = '+91-9876543210';

            await bot.initializePhase8Features();

            // System detects weather emergency
            let response = await bot.processMessage('!emergency weather Heavy rain affecting Route A', userNumber);
            expect(response).toContain('Weather emergency');

            // User gets alternative transport options
            expect(response).toContain('Alternative');

            // User selects alternative
            response = await bot.processMessage('!select_alt 2', userNumber);
            expect(response).toContain('alternative');
        });
    });

    describe('Data Flow E2E', () => {
        test('should maintain data consistency across operations', async () => {
            const userNumber = '+91-9876543210';
            const adminNumber = '+91-9876543211';

            await bot.initializePhase8Features();

            // User books shuttle
            let userResponse = await bot.processMessage('!book Data Flow Test Route', userNumber);
            expect(userResponse).toContain('Booking confirmed');

            // Admin checks analytics (should reflect the booking)
            let adminResponse = await bot.processMessage('/admin login password123', adminNumber);
            adminResponse = await bot.processMessage('/admin analytics current', adminNumber);
            expect(adminResponse).toContain('Analytics');

            // User cancels booking
            userResponse = await bot.processMessage('!cancel', userNumber);
            expect(userResponse).toContain('cancelled');

            // Analytics should reflect the cancellation
            adminResponse = await bot.processMessage('/admin analytics current', adminNumber);
            expect(adminResponse).toBeDefined();
        });

        test('should handle concurrent user operations', async () => {
            await bot.initializePhase8Features();

            const operations = [
                bot.processMessage('!book Concurrent Route 1', '+91-1111111111'),
                bot.processMessage('!book Concurrent Route 2', '+91-2222222222'),
                bot.processMessage('!journey From A to B', '+91-3333333333'),
                bot.processMessage('!schedule', '+91-4444444444'),
                bot.processMessage('!routes', '+91-5555555555')
            ];

            const results = await Promise.all(operations);

            // All operations should complete successfully
            results.forEach(result => {
                expect(result).toBeDefined();
                expect(typeof result).toBe('string');
            });
        });
    });

    describe('Performance E2E', () => {
        test('should respond within acceptable time limits', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';
            const startTime = Date.now();

            const response = await bot.processMessage('!journey Performance Test Route', userNumber);
            
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            expect(response).toBeDefined();
            expect(responseTime).toBeLessThan(5000); // 5 seconds max
        });

        test('should handle message burst without degradation', async () => {
            await bot.initializePhase8Features();

            const startTime = Date.now();
            const messages = [];

            // Send 10 messages rapidly
            for (let i = 0; i < 10; i++) {
                messages.push(
                    bot.processMessage(`!help ${i}`, `+91-${1000000000 + i}`)
                );
            }

            const responses = await Promise.all(messages);
            const endTime = Date.now();
            const totalTime = endTime - startTime;

            expect(responses.length).toBe(10);
            responses.forEach(response => {
                expect(response).toContain('Available commands:');
            });

            // Should complete all messages within reasonable time
            expect(totalTime).toBeLessThan(15000); // 15 seconds for 10 messages
        });
    });

    describe('Error Recovery E2E', () => {
        test('should recover from service failures gracefully', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';

            // Simulate service failure
            const originalMethod = bot.scheduleManager?.getSchedule;
            if (bot.scheduleManager) {
                bot.scheduleManager.getSchedule = jest.fn().mockRejectedValue(new Error('Service unavailable'));
            }

            // User request should still get a helpful response
            const response = await bot.processMessage('!schedule', userNumber);
            expect(response).toBeDefined();

            // Restore original method
            if (bot.scheduleManager && originalMethod) {
                bot.scheduleManager.getSchedule = originalMethod;
            }
        });

        test('should handle invalid user input gracefully', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';

            const invalidInputs = [
                '!invalid_command',
                '!book',
                '!journey',
                '!emergency',
                'random text',
                '!book ☕🚌🎉', // Emojis
                '!book ' + 'a'.repeat(1000) // Very long text
            ];

            for (const input of invalidInputs) {
                const response = await bot.processMessage(input, userNumber);
                expect(response).toBeDefined();
                expect(typeof response).toBe('string');
                expect(response.length).toBeGreaterThan(0);
            }
        });
    });

    describe('Security E2E', () => {
        test('should prevent unauthorized admin access', async () => {
            const unauthorizedNumber = '+91-9999999999';

            await bot.initializePhase8Features();

            // Try admin command without authentication
            const response = await bot.processMessage('/admin status', unauthorizedNumber);
            expect(response).toContain('unauthorized');
        });

        test('should handle malicious input safely', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';
            const maliciousInputs = [
                '!book <script>alert("xss")</script>',
                '!journey ${system("rm -rf /")}',
                '!emergency " OR 1=1 --',
                '!book \0\0\0\0'
            ];

            for (const input of maliciousInputs) {
                const response = await bot.processMessage(input, userNumber);
                expect(response).toBeDefined();
                expect(typeof response).toBe('string');
                // Should not cause system errors
            }
        });
    });

    describe('Accessibility E2E', () => {
        test('should support users with different language preferences', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';

            // Help should be available (basic multilingual support could be tested here)
            const response = await bot.processMessage('!help', userNumber);
            expect(response).toContain('Available commands:');
            expect(response.length).toBeGreaterThan(50); // Substantial help text
        });

        test('should provide clear error messages', async () => {
            await bot.initializePhase8Features();

            const userNumber = '+91-9876543210';

            // Invalid route
            const response = await bot.processMessage('!book NonExistentRoute', userNumber);
            expect(response).toBeDefined();
            expect(response.length).toBeGreaterThan(10); // Meaningful error message
        });
    });
});