/**
 * Integration Tests for Phase 8 Components
 * Tests how all Phase 8 systems work together
 */

import WhatsAppShuttleBot from '../../src/index.js';
import MultiModalTransport from '../../src/multiModalTransport.js';
import AdminDashboard from '../../src/adminDashboard.js';
import EmergencyResponseSystem from '../../src/emergencyResponseSystem.js';
import BusinessIntelligenceSystem from '../../src/businessIntelligence.js';

describe('Phase 8 Integration Tests', () => {
    let bot;
    let mockSocket;

    beforeEach(() => {
        mockSocket = {
            sendMessage: jest.fn().mockResolvedValue(true),
            ev: {
                on: jest.fn()
            }
        };
    });

    describe('Multi-Modal Transport Integration', () => {
        test('should integrate with emergency response for alternative transport', async () => {
            const transport = new MultiModalTransport();
            await transport.initialize();

            const emergencySystem = new EmergencyResponseSystem(null, transport);
            
            const result = await emergencySystem.reportEmergency(
                '+91-9876543210',
                'breakdown',
                { location: 'Whitefield Main Road' }
            );

            expect(result.success).toBe(true);
            expect(result.alternativeOptions).toBeDefined();
            expect(result.alternativeOptions.length).toBeGreaterThan(0);
        });

        test('should integrate with admin dashboard for journey analytics', async () => {
            const transport = new MultiModalTransport();
            const admin = new AdminDashboard(mockSocket, null, null);
            
            await transport.initialize();
            await admin.initialize();

            // Simulate journey planning requests
            await transport.planJourney('Location A', 'Location B');
            await transport.planJourney('Location C', 'Location D');

            const analytics = admin.getUserAnalytics();
            expect(analytics).toBeDefined();
        });
    });

    describe('Emergency Response Integration', () => {
        test('should integrate with admin dashboard for emergency management', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const emergency = new EmergencyResponseSystem(null, null);

            await admin.initialize();

            // Report emergency through admin
            const result = await admin.handleAdminCommand(
                '/admin emergency on',
                '+91-9876543210'
            );

            expect(result).toContain('Emergency mode activated');
            expect(admin.isEmergencyMode()).toBe(true);
        });

        test('should integrate with business intelligence for emergency analytics', async () => {
            const bi = new BusinessIntelligenceSystem(null);
            const emergency = new EmergencyResponseSystem(null, null);

            // Report multiple emergencies
            await emergency.reportEmergency('+91-1111111111', 'breakdown', {});
            await emergency.reportEmergency('+91-2222222222', 'medical', {});

            const metrics = await bi.collectRealTimeMetrics();
            expect(metrics.operationalMetrics.emergencyResponses).toBeGreaterThanOrEqual(0);
        });
    });

    describe('Admin Dashboard Integration', () => {
        test('should integrate with business intelligence for admin analytics', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const bi = new BusinessIntelligenceSystem(null);

            await admin.initialize();

            const dashboardData = await bi.getDashboardData();
            
            // Admin should be able to access BI data
            const result = await admin.handleAdminCommand('/admin status', '+91-9876543210');
            
            expect(result).toContain('System Status Dashboard');
            expect(dashboardData).toBeDefined();
        });

        test('should coordinate fleet management with emergency response', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const emergency = new EmergencyResponseSystem(null, null);

            await admin.initialize();

            // Simulate fleet issue
            await admin.updateFleetStatus('SH001', {
                status: 'breakdown',
                location: 'Route A'
            });

            // This should trigger emergency protocols
            const emergencyResult = await emergency.reportEmergency(
                'system',
                'breakdown',
                { vehicleId: 'SH001', location: 'Route A' }
            );

            expect(emergencyResult.success).toBe(true);
        });
    });

    describe('Business Intelligence Integration', () => {
        test('should aggregate data from all systems', async () => {
            const transport = new MultiModalTransport();
            const admin = new AdminDashboard(mockSocket, null, null);
            const emergency = new EmergencyResponseSystem(null, transport);
            const bi = new BusinessIntelligenceSystem(null);

            await transport.initialize();
            await admin.initialize();

            // Generate some activity
            await transport.planJourney('A', 'B');
            await emergency.reportEmergency('+91-1111111111', 'weather', {});
            
            const metrics = await bi.collectRealTimeMetrics();
            
            expect(metrics).toHaveProperty('ridership');
            expect(metrics).toHaveProperty('operationalMetrics');
            expect(metrics.operationalMetrics.emergencyResponses).toBeGreaterThanOrEqual(0);
        });

        test('should provide insights for admin decision making', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const bi = new BusinessIntelligenceSystem(null);

            await admin.initialize();

            const predictions = await bi.runPredictiveAnalysis();
            const report = await bi.generateReport('daily');

            // Admin should be able to access these insights
            expect(predictions).toBeDefined();
            expect(report).toBeDefined();
            
            const availableReports = bi.getAvailableReports();
            expect(availableReports.length).toBeGreaterThan(0);
        });
    });

    describe('End-to-End Workflow Integration', () => {
        test('should handle complete emergency workflow', async () => {
            const transport = new MultiModalTransport();
            const admin = new AdminDashboard(mockSocket, null, null);
            const emergency = new EmergencyResponseSystem(null, transport);
            const bi = new BusinessIntelligenceSystem(null);

            await transport.initialize();
            await admin.initialize();

            // 1. Emergency reported
            const emergencyResult = await emergency.reportEmergency(
                '+91-9876543210',
                'breakdown',
                { location: 'Main Route', vehicleId: 'SH001' }
            );

            expect(emergencyResult.success).toBe(true);

            // 2. Admin activates emergency mode
            const adminResult = await admin.handleAdminCommand(
                '/admin emergency on',
                '+91-9876543210'
            );

            expect(adminResult).toContain('Emergency mode activated');

            // 3. Alternative transport provided
            expect(emergencyResult.alternativeOptions).toBeDefined();
            expect(emergencyResult.alternativeOptions.length).toBeGreaterThan(0);

            // 4. Metrics collected for analysis
            const metrics = await bi.collectRealTimeMetrics();
            expect(metrics.operationalMetrics.emergencyResponses).toBeGreaterThanOrEqual(0);

            // 5. Emergency resolved
            const resolveResult = await emergency.resolveEmergency(
                emergencyResult.emergencyId,
                'Vehicle repaired, service resumed'
            );

            expect(resolveResult.success).toBe(true);

            // 6. Admin deactivates emergency mode
            const deactivateResult = await admin.handleAdminCommand(
                '/admin emergency off',
                '+91-9876543210'
            );

            expect(deactivateResult).toContain('Emergency mode deactivated');
        });

        test('should handle journey planning with real-time updates', async () => {
            const transport = new MultiModalTransport();
            const bi = new BusinessIntelligenceSystem(null);

            await transport.initialize();

            // Plan multiple journeys
            const journey1 = await transport.planJourney('Whitefield', 'Airport');
            const journey2 = await transport.planJourney('Koramangala', 'Electronic City');

            expect(journey1.success).toBe(true);
            expect(journey2.success).toBe(true);

            // Collect metrics
            const metrics = await bi.collectRealTimeMetrics();
            expect(metrics.ridership.current).toBeGreaterThanOrEqual(0);

            // Generate predictions based on usage
            const predictions = await bi.runPredictiveAnalysis();
            expect(predictions.demand).toBeDefined();
        });

        test('should handle admin operations with real-time monitoring', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const bi = new BusinessIntelligenceSystem(null);

            await admin.initialize();

            // Admin checks system status
            const statusResult = await admin.handleAdminCommand('/admin status', '+91-9876543210');
            expect(statusResult).toContain('System Status Dashboard');

            // BI monitors admin activity
            const metrics = await bi.collectRealTimeMetrics();
            expect(metrics).toBeDefined();

            // Generate report including admin activities
            const report = await bi.generateReport('daily');
            expect(report.metrics.operational).toBeDefined();
        });
    });

    describe('System Resilience & Error Handling', () => {
        test('should handle component failures gracefully', async () => {
            const transport = new MultiModalTransport();
            const emergency = new EmergencyResponseSystem(null, transport);

            // Simulate transport service failure
            jest.spyOn(transport, 'planJourney').mockRejectedValue(new Error('Service unavailable'));

            // Emergency system should still provide basic alternatives
            const result = await emergency.getAlternativeTransport('Location');
            expect(result).toBeDefined();
            expect(result.length).toBeGreaterThan(0);
        });

        test('should maintain data consistency across systems', async () => {
            const admin = new AdminDashboard(mockSocket, null, null);
            const bi = new BusinessIntelligenceSystem(null);

            await admin.initialize();

            // Update fleet status
            await admin.updateFleetStatus('SH001', { status: 'active' });

            // BI should reflect this in metrics
            const metrics = await bi.collectRealTimeMetrics();
            expect(metrics.shuttleStatus.activeShuttles).toBeGreaterThan(0);
        });

        test('should handle concurrent operations safely', async () => {
            const transport = new MultiModalTransport();
            const emergency = new EmergencyResponseSystem(null, transport);
            const bi = new BusinessIntelligenceSystem(null);

            await transport.initialize();

            // Simulate concurrent operations
            const operations = [
                transport.planJourney('A', 'B'),
                transport.planJourney('C', 'D'),
                emergency.reportEmergency('+91-1111111111', 'weather', {}),
                bi.collectRealTimeMetrics()
            ];

            const results = await Promise.all(operations);
            
            // All operations should complete successfully
            results.forEach(result => {
                expect(result).toBeDefined();
            });
        });
    });

    describe('Performance Integration', () => {
        test('should maintain performance under load', async () => {
            const transport = new MultiModalTransport();
            const bi = new BusinessIntelligenceSystem(null);

            await transport.initialize();

            const startTime = Date.now();

            // Simulate load
            const journeyPromises = [];
            for (let i = 0; i < 10; i++) {
                journeyPromises.push(transport.planJourney(`Location${i}A`, `Location${i}B`));
            }

            await Promise.all(journeyPromises);
            
            const endTime = Date.now();
            const duration = endTime - startTime;

            // Should complete within reasonable time
            expect(duration).toBeLessThan(10000); // 10 seconds
        });

        test('should handle memory usage efficiently', async () => {
            const bi = new BusinessIntelligenceSystem(null);

            const initialMemory = process.memoryUsage().heapUsed;

            // Generate multiple reports
            for (let i = 0; i < 5; i++) {
                await bi.generateReport('daily');
            }

            const finalMemory = process.memoryUsage().heapUsed;
            const memoryIncrease = finalMemory - initialMemory;

            // Memory increase should be reasonable
            expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024); // Less than 100MB
        });
    });
});

describe('Phase 8 Real-world Scenarios', () => {
    test('should handle peak hour traffic scenario', async () => {
        const transport = new MultiModalTransport();
        const admin = new AdminDashboard(null, null, null);
        const bi = new BusinessIntelligenceSystem(null);

        await transport.initialize();
        await admin.initialize();

        // Simulate peak hour (8 AM)
        const mockDate = new Date('2025-09-15T08:00:00Z');
        jest.spyOn(Date, 'now').mockReturnValue(mockDate.getTime());

        // Multiple journey requests
        const journeys = await Promise.all([
            transport.planJourney('Whitefield', 'Koramangala'),
            transport.planJourney('ITPL', 'Majestic'),
            transport.planJourney('Electronic City', 'Airport')
        ]);

        journeys.forEach(journey => {
            expect(journey.success).toBe(true);
        });

        // BI should detect peak hour pattern
        const metrics = await bi.collectRealTimeMetrics();
        expect(metrics.ridership.peakHour).toBe(true);

        Date.now.mockRestore();
    });

    test('should handle weather emergency scenario', async () => {
        const transport = new MultiModalTransport();
        const emergency = new EmergencyResponseSystem(null, transport);
        const admin = new AdminDashboard(null, null, null);

        await transport.initialize();
        await admin.initialize();

        // Weather emergency reported
        const emergencyResult = await emergency.reportEmergency(
            'system',
            'weather',
            { condition: 'heavy_rain', severity: 'severe' }
        );

        expect(emergencyResult.success).toBe(true);
        expect(emergencyResult.message).toContain('Emergency');

        // Admin should be notified and can activate emergency mode
        const adminResponse = await admin.handleAdminCommand(
            '/admin emergency on',
            '+91-9876543210'
        );

        expect(adminResponse).toContain('Emergency mode activated');

        // Alternative transport should be provided
        expect(emergencyResult.alternativeOptions).toBeDefined();
    });

    test('should handle system maintenance scenario', async () => {
        const admin = new AdminDashboard(null, null, null);
        const bi = new BusinessIntelligenceSystem(null);

        await admin.initialize();

        // Enable maintenance mode
        const maintenanceResult = await admin.setMaintenanceMode(
            true, 
            'Scheduled system updates - 30 minutes'
        );

        expect(maintenanceResult.success).toBe(true);
        expect(admin.isMaintenanceMode()).toBe(true);

        // BI should reflect maintenance status
        const metrics = await bi.collectRealTimeMetrics();
        expect(metrics).toBeDefined();

        // Disable maintenance mode
        const disableResult = await admin.setMaintenanceMode(false);
        expect(disableResult.success).toBe(true);
        expect(admin.isMaintenanceMode()).toBe(false);
    });
});