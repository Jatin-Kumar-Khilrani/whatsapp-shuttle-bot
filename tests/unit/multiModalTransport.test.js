/**
 * Unit Tests for Multi-Modal Transport System
 * Tests all journey planning, route optimization, and transport integration features
 */

import MultiModalTransportManager from '../../src/multiModalTransport.js';

describe('MultiModalTransport', () => {
    let transport;

    beforeEach(async () => {
        transport = new MultiModalTransport();
        await transport.initialize();
    });

    describe('Journey Planning', () => {
        test('should plan basic journey with multiple transport modes', async () => {
            const result = await transport.planJourney(
                'Whitefield',
                'Majestic',
                { priorityTime: 0.7, priorityCost: 0.3 }
            );

            expect(result.success).toBe(true);
            expect(result.routes).toBeDefined();
            expect(result.routes.length).toBeGreaterThan(0);
            
            const firstRoute = result.routes[0];
            expect(firstRoute).toHaveProperty('modes');
            expect(firstRoute).toHaveProperty('duration');
            expect(firstRoute).toHaveProperty('cost');
            expect(firstRoute).toHaveProperty('instructions');
        });

        test('should handle invalid source/destination', async () => {
            const result = await transport.planJourney(
                'InvalidLocation',
                'AnotherInvalidLocation'
            );

            expect(result.success).toBe(false);
            expect(result.error).toBeDefined();
        });

        test('should prioritize time vs cost correctly', async () => {
            const timeOptimized = await transport.planJourney(
                'Whitefield',
                'Airport',
                { priorityTime: 0.9, priorityCost: 0.1 }
            );

            const costOptimized = await transport.planJourney(
                'Whitefield',
                'Airport',
                { priorityTime: 0.1, priorityCost: 0.9 }
            );

            if (timeOptimized.success && costOptimized.success) {
                // Time optimized should be faster
                expect(timeOptimized.routes[0].duration).toBeLessThanOrEqual(
                    costOptimized.routes[0].duration
                );
                
                // Cost optimized should be cheaper
                expect(costOptimized.routes[0].cost).toBeLessThanOrEqual(
                    timeOptimized.routes[0].cost
                );
            }
        });
    });

    describe('Route Generation', () => {
        test('should generate multiple route options', async () => {
            const routes = await transport.generateRouteOptions('ITPL', 'Electronic City');
            
            expect(routes).toBeDefined();
            expect(routes.length).toBeGreaterThan(1);
            
            routes.forEach(route => {
                expect(route).toHaveProperty('id');
                expect(route).toHaveProperty('modes');
                expect(route).toHaveProperty('steps');
                expect(route.modes.length).toBeGreaterThan(0);
            });
        });

        test('should include different transport modes', async () => {
            const routes = await transport.generateRouteOptions('Koramangala', 'Whitefield');
            
            const allModes = routes.flatMap(route => route.modes);
            const uniqueModes = [...new Set(allModes)];
            
            expect(uniqueModes.length).toBeGreaterThan(1);
            expect(uniqueModes).toContain('shuttle');
        });
    });

    describe('Real-time Information', () => {
        test('should fetch real-time transport info', async () => {
            const info = await transport.getRealtimeInfo('metro', 'Purple Line');
            
            expect(info).toBeDefined();
            expect(info).toHaveProperty('status');
            expect(info).toHaveProperty('nextArrival');
        });

        test('should handle real-time info errors gracefully', async () => {
            const info = await transport.getRealtimeInfo('invalid_mode', 'invalid_route');
            
            expect(info).toBeDefined();
            expect(info.status).toBe('unavailable');
        });
    });

    describe('Route Comparison', () => {
        test('should compare routes accurately', async () => {
            const route1 = {
                duration: 30,
                cost: 50,
                modes: ['metro', 'bus'],
                comfort: 4,
                reliability: 3
            };

            const route2 = {
                duration: 45,
                cost: 30,
                modes: ['bus'],
                comfort: 3,
                reliability: 4
            };

            const comparison = transport.compareRoutes([route1, route2], {
                priorityTime: 0.5,
                priorityCost: 0.3,
                priorityComfort: 0.2
            });

            expect(comparison).toBeDefined();
            expect(comparison.length).toBe(2);
            expect(comparison[0]).toHaveProperty('score');
            expect(comparison[1]).toHaveProperty('score');
        });
    });

    describe('Integration with Shuttle System', () => {
        test('should integrate shuttle schedules', async () => {
            const shuttleInfo = await transport.getShuttleIntegration();
            
            expect(shuttleInfo).toBeDefined();
            expect(shuttleInfo).toHaveProperty('routes');
            expect(shuttleInfo).toHaveProperty('schedule');
            expect(shuttleInfo).toHaveProperty('realTimeStatus');
        });

        test('should provide shuttle alternatives when available', async () => {
            const journey = await transport.planJourney(
                'Rotunda',
                'Nallurhalli Metro',
                { includeShuttle: true }
            );

            if (journey.success) {
                const shuttleRoutes = journey.routes.filter(route => 
                    route.modes.includes('shuttle')
                );
                expect(shuttleRoutes.length).toBeGreaterThan(0);
            }
        });
    });
});

describe('MultiModalTransport Error Handling', () => {
    test('should handle network failures gracefully', async () => {
        const transport = new MultiModalTransport();
        
        // Mock network failure
        jest.spyOn(transport, 'fetchExternalAPI').mockRejectedValue(new Error('Network Error'));
        
        const result = await transport.planJourney('Location1', 'Location2');
        
        expect(result.success).toBe(false);
        expect(result.error).toContain('Network Error');
    });

    test('should validate input parameters', async () => {
        const transport = new MultiModalTransport();
        await transport.initialize();
        
        // Test with empty parameters
        const result1 = await transport.planJourney('', '');
        expect(result1.success).toBe(false);
        
        // Test with null parameters
        const result2 = await transport.planJourney(null, null);
        expect(result2.success).toBe(false);
    });
});

describe('MultiModalTransport Performance', () => {
    test('should return results within reasonable time', async () => {
        const transport = new MultiModalTransport();
        await transport.initialize();
        
        const startTime = Date.now();
        await transport.planJourney('Whitefield', 'Koramangala');
        const endTime = Date.now();
        
        const duration = endTime - startTime;
        expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    test('should handle concurrent requests', async () => {
        const transport = new MultiModalTransport();
        await transport.initialize();
        
        const requests = [
            transport.planJourney('Location1', 'Location2'),
            transport.planJourney('Location3', 'Location4'),
            transport.planJourney('Location5', 'Location6')
        ];
        
        const results = await Promise.all(requests);
        
        results.forEach(result => {
            expect(result).toBeDefined();
            expect(result).toHaveProperty('success');
        });
    });
});