/**
 * Unit Tests for Admin Dashboard System
 * Tests all administrative functions, system monitoring, and management features
 */

import AdminDashboard from '../../src/adminDashboard.js';

describe('AdminDashboard', () => {
    let adminDashboard;
    let mockSocket;
    let mockScheduleManager;
    let mockLocationManager;

    beforeEach(async () => {
        // Mock dependencies
        mockSocket = {
            sendMessage: jest.fn().mockResolvedValue(true)
        };
        
        mockScheduleManager = {
            getSchedule: jest.fn().mockReturnValue([]),
            updateSchedule: jest.fn().mockResolvedValue(true)
        };
        
        mockLocationManager = {
            getLocations: jest.fn().mockReturnValue([]),
            updateLocation: jest.fn().mockResolvedValue(true)
        };

        adminDashboard = new AdminDashboard(mockSocket, mockScheduleManager, mockLocationManager);
        await adminDashboard.initialize();
    });

    describe('Authentication & Authorization', () => {
        test('should authenticate admin users correctly', () => {
            const validAdmin = '+91-9876543210';
            const invalidUser = '+91-1234567890';
            
            expect(adminDashboard.isAuthorizedAdmin(validAdmin)).toBe(true);
            expect(adminDashboard.isAuthorizedAdmin(invalidUser)).toBe(false);
        });

        test('should reject unauthorized commands', async () => {
            const unauthorizedUser = '+91-1234567890';
            const result = await adminDashboard.handleAdminCommand('/admin status', unauthorizedUser);
            
            expect(result).toContain('⚠️ Unauthorized access');
            expect(mockSocket.sendMessage).not.toHaveBeenCalled();
        });
    });

    describe('System Status Monitoring', () => {
        test('should return comprehensive system status', async () => {
            const authorizedAdmin = '+91-9876543210';
            const result = await adminDashboard.handleAdminCommand('/admin status', authorizedAdmin);
            
            expect(result).toContain('🖥️ *System Status Dashboard*');
            expect(result).toContain('System Health');
            expect(result).toContain('Active Users');
            expect(result).toContain('Memory Usage');
            expect(result).toContain('Uptime');
        });

        test('should monitor system health metrics', () => {
            const healthStatus = adminDashboard.getSystemHealth();
            
            expect(healthStatus).toHaveProperty('status');
            expect(healthStatus).toHaveProperty('uptime');
            expect(healthStatus).toHaveProperty('memoryUsage');
            expect(healthStatus).toHaveProperty('activeConnections');
            expect(healthStatus).toHaveProperty('lastUpdate');
        });

        test('should detect system issues', () => {
            // Simulate high memory usage
            const mockHighMemory = {
                heapUsed: 800 * 1024 * 1024, // 800MB
                heapTotal: 1000 * 1024 * 1024
            };
            
            jest.spyOn(process, 'memoryUsage').mockReturnValue(mockHighMemory);
            
            const healthStatus = adminDashboard.getSystemHealth();
            expect(healthStatus.alerts).toContain('High memory usage detected');
        });
    });

    describe('Fleet Management', () => {
        test('should return fleet status information', async () => {
            const authorizedAdmin = '+91-9876543210';
            const result = await adminDashboard.handleAdminCommand('/admin fleet', authorizedAdmin);
            
            expect(result).toContain('🚌 *Fleet Management Dashboard*');
            expect(result).toContain('Active Shuttles');
            expect(result).toContain('On-Time Performance');
            expect(result).toContain('Maintenance Queue');
        });

        test('should track vehicle performance', () => {
            const fleetStatus = adminDashboard.getFleetStatus();
            
            expect(fleetStatus).toHaveProperty('totalVehicles');
            expect(fleetStatus).toHaveProperty('activeVehicles');
            expect(fleetStatus).toHaveProperty('onTimePerformance');
            expect(fleetStatus).toHaveProperty('averageDelay');
            expect(fleetStatus).toHaveProperty('maintenanceQueue');
        });

        test('should handle fleet updates', async () => {
            const updateResult = await adminDashboard.updateFleetStatus('SH001', {
                status: 'maintenance',
                location: 'Depot',
                estimatedReturn: '2025-09-16T10:00:00Z'
            });
            
            expect(updateResult.success).toBe(true);
            expect(updateResult.message).toContain('Fleet status updated');
        });
    });

    describe('User Analytics', () => {
        test('should provide user analytics dashboard', async () => {
            const authorizedAdmin = '+91-9876543210';
            const result = await adminDashboard.handleAdminCommand('/admin users', authorizedAdmin);
            
            expect(result).toContain('👥 *User Analytics Dashboard*');
            expect(result).toContain('Total Registered Users');
            expect(result).toContain('Active Users (24h)');
            expect(result).toContain('Peak Usage Hours');
        });

        test('should track user behavior patterns', () => {
            const analytics = adminDashboard.getUserAnalytics();
            
            expect(analytics).toHaveProperty('totalUsers');
            expect(analytics).toHaveProperty('activeUsers');
            expect(analytics).toHaveProperty('peakHours');
            expect(analytics).toHaveProperty('popularCommands');
            expect(analytics).toHaveProperty('userEngagement');
        });

        test('should generate user behavior insights', () => {
            const insights = adminDashboard.generateUserInsights();
            
            expect(insights).toBeInstanceOf(Array);
            expect(insights.length).toBeGreaterThan(0);
            
            insights.forEach(insight => {
                expect(insight).toHaveProperty('category');
                expect(insight).toHaveProperty('insight');
                expect(insight).toHaveProperty('recommendation');
            });
        });
    });

    describe('Emergency Mode Management', () => {
        test('should activate emergency mode', async () => {
            const authorizedAdmin = '+91-9876543210';
            const result = await adminDashboard.handleAdminCommand('/admin emergency on', authorizedAdmin);
            
            expect(result).toContain('🚨 Emergency mode activated');
            expect(adminDashboard.isEmergencyMode()).toBe(true);
        });

        test('should deactivate emergency mode', async () => {
            await adminDashboard.activateEmergencyMode();
            
            const authorizedAdmin = '+91-9876543210';
            const result = await adminDashboard.handleAdminCommand('/admin emergency off', authorizedAdmin);
            
            expect(result).toContain('✅ Emergency mode deactivated');
            expect(adminDashboard.isEmergencyMode()).toBe(false);
        });

        test('should handle emergency protocols', async () => {
            const emergencyResult = await adminDashboard.activateEmergencyMode();
            
            expect(emergencyResult.success).toBe(true);
            expect(emergencyResult.actions).toContain('All non-essential services suspended');
            expect(emergencyResult.actions).toContain('Emergency response team notified');
        });
    });

    describe('Broadcast Messaging', () => {
        test('should send broadcast messages', async () => {
            const authorizedAdmin = '+91-9876543210';
            const message = 'Service will be delayed by 15 minutes due to traffic';
            
            const result = await adminDashboard.handleAdminCommand(
                `/admin broadcast ${message}`, 
                authorizedAdmin
            );
            
            expect(result).toContain('📢 Broadcast message sent');
            expect(result).toContain(message);
        });

        test('should validate broadcast message content', async () => {
            const authorizedAdmin = '+91-9876543210';
            
            // Test empty message
            const result1 = await adminDashboard.handleAdminCommand('/admin broadcast', authorizedAdmin);
            expect(result1).toContain('❌ Please provide a message');
            
            // Test very long message
            const longMessage = 'a'.repeat(1000);
            const result2 = await adminDashboard.handleAdminCommand(
                `/admin broadcast ${longMessage}`, 
                authorizedAdmin
            );
            expect(result2).toContain('❌ Message too long');
        });
    });

    describe('Maintenance Mode', () => {
        test('should enable maintenance mode', async () => {
            const result = await adminDashboard.setMaintenanceMode(true, 'System updates');
            
            expect(result.success).toBe(true);
            expect(result.message).toContain('Maintenance mode enabled');
            expect(adminDashboard.isMaintenanceMode()).toBe(true);
        });

        test('should disable maintenance mode', async () => {
            await adminDashboard.setMaintenanceMode(true, 'Test');
            
            const result = await adminDashboard.setMaintenanceMode(false);
            
            expect(result.success).toBe(true);
            expect(result.message).toContain('Maintenance mode disabled');
            expect(adminDashboard.isMaintenanceMode()).toBe(false);
        });

        test('should handle requests during maintenance', async () => {
            await adminDashboard.setMaintenanceMode(true, 'System updates');
            
            const maintenanceResponse = adminDashboard.getMaintenanceResponse();
            
            expect(maintenanceResponse).toContain('🔧 System is currently under maintenance');
            expect(maintenanceResponse).toContain('System updates');
        });
    });

    describe('System Configuration', () => {
        test('should update system settings', async () => {
            const newSettings = {
                maxConcurrentUsers: 1000,
                alertThreshold: 80,
                maintenanceWindow: '02:00-04:00'
            };
            
            const result = await adminDashboard.updateSystemSettings(newSettings);
            
            expect(result.success).toBe(true);
            expect(result.updatedSettings).toEqual(newSettings);
        });

        test('should validate configuration changes', async () => {
            const invalidSettings = {
                maxConcurrentUsers: -100, // Invalid negative value
                alertThreshold: 150 // Invalid percentage > 100
            };
            
            const result = await adminDashboard.updateSystemSettings(invalidSettings);
            
            expect(result.success).toBe(false);
            expect(result.errors).toBeDefined();
            expect(result.errors.length).toBeGreaterThan(0);
        });
    });
});

describe('AdminDashboard Integration', () => {
    test('should integrate with notification system', async () => {
        const mockNotificationSystem = {
            sendBroadcast: jest.fn().mockResolvedValue(true)
        };
        
        const adminDashboard = new AdminDashboard(null, null, null);
        adminDashboard.notificationSystem = mockNotificationSystem;
        
        await adminDashboard.sendBroadcastMessage('Test message');
        
        expect(mockNotificationSystem.sendBroadcast).toHaveBeenCalledWith('Test message');
    });

    test('should integrate with emergency response system', async () => {
        const mockEmergencySystem = {
            activateEmergencyProtocols: jest.fn().mockResolvedValue(true)
        };
        
        const adminDashboard = new AdminDashboard(null, null, null);
        adminDashboard.emergencySystem = mockEmergencySystem;
        
        await adminDashboard.activateEmergencyMode();
        
        expect(mockEmergencySystem.activateEmergencyProtocols).toHaveBeenCalled();
    });
});