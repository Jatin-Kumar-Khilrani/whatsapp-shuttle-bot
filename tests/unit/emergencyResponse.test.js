/**
 * Unit Tests for Emergency Response System
 * Tests emergency reporting, response protocols, and crisis management features
 */

import EmergencyResponseSystem from '../../src/emergencyResponseSystem.js';

describe('EmergencyResponseSystem', () => {
    let emergencySystem;
    let mockNotificationSystem;
    let mockMultiModalTransport;

    beforeEach(() => {
        mockNotificationSystem = {
            sendBroadcast: jest.fn().mockResolvedValue(true),
            sendAlert: jest.fn().mockResolvedValue(true)
        };
        
        mockMultiModalTransport = {
            planJourney: jest.fn().mockResolvedValue({
                success: true,
                routes: [
                    { mode: 'metro', instruction: 'Take Purple Line', estimatedTime: '20 min', cost: '₹30' },
                    { mode: 'bus', instruction: 'Take BMTC Route 500', estimatedTime: '35 min', cost: '₹15' }
                ]
            })
        };

        emergencySystem = new EmergencyResponseSystem(mockNotificationSystem, mockMultiModalTransport);
    });

    describe('Emergency Reporting', () => {
        test('should report emergency successfully', async () => {
            const result = await emergencySystem.reportEmergency(
                '+91-9876543210',
                'breakdown',
                { location: 'Nallurhalli', vehicleId: 'SH001' }
            );

            expect(result.success).toBe(true);
            expect(result.emergencyId).toBeDefined();
            expect(result.emergencyId).toMatch(/^EMG-\d+$/);
            expect(result.message).toContain('Emergency');
            expect(result.message).toContain('response initiated');
        });

        test('should handle different emergency types', async () => {
            const emergencyTypes = ['breakdown', 'medical', 'route_blocked', 'weather', 'security'];
            
            for (const type of emergencyTypes) {
                const result = await emergencySystem.reportEmergency(
                    '+91-9876543210',
                    type,
                    { location: 'Test Location' }
                );
                
                expect(result.success).toBe(true);
                expect(result.emergencyId).toBeDefined();
            }
        });

        test('should assess emergency severity correctly', () => {
            // Critical emergencies
            expect(emergencySystem.assessSeverity('medical', {})).toBe('critical');
            expect(emergencySystem.assessSeverity('security', {})).toBe('critical');
            
            // High severity emergencies
            expect(emergencySystem.assessSeverity('breakdown', {})).toBe('high');
            expect(emergencySystem.assessSeverity('route_blocked', {})).toBe('high');
            
            // Severity adjustments based on details
            expect(emergencySystem.assessSeverity('breakdown', { passengerCount: 25 })).toBe('critical');
            expect(emergencySystem.assessSeverity('weather', { weatherCondition: 'severe' })).toBe('critical');
        });
    });

    describe('Emergency Protocols', () => {
        test('should handle shuttle breakdown protocol', async () => {
            const emergency = {
                id: 'EMG-123',
                type: 'breakdown',
                details: { location: 'Whitefield Main Road', route: 'main-route' },
                timestamp: new Date(),
                actions: []
            };

            const result = await emergencySystem.handleShuttleBreakdown(emergency);

            expect(result.immediateActions).toContain('Emergency services contacted');
            expect(result.immediateActions).toContain('Replacement shuttle dispatched');
            expect(result.estimatedResolution).toBeDefined();
            expect(result.alternatives).toBeDefined();
        });

        test('should handle medical emergency protocol', async () => {
            const emergency = {
                id: 'EMG-124',
                type: 'medical',
                details: { condition: 'chest_pain', severity: 'high' },
                timestamp: new Date(),
                actions: []
            };

            const result = await emergencySystem.handleMedicalEmergency(emergency);

            expect(result.immediateActions).toContain('Medical emergency services called (108)');
            expect(result.medicalGuidance).toBeDefined();
            expect(result.emergencyContacts).toBeDefined();
            expect(result.emergencyContacts.length).toBeGreaterThan(0);
        });

        test('should handle route blocked protocol', async () => {
            const emergency = {
                id: 'EMG-125',
                type: 'route_blocked',
                details: { location: 'ITPL Main Road', cause: 'accident' },
                timestamp: new Date(),
                actions: []
            };

            const result = await emergencySystem.handleRouteBlocked(emergency);

            expect(result.immediateActions).toContain('Route blockage confirmed');
            expect(result.immediateActions).toContain('Alternative route planned');
            expect(result.alternatives).toBeDefined();
        });

        test('should handle weather emergency protocol', async () => {
            const emergency = {
                id: 'EMG-126',
                type: 'weather',
                details: { condition: 'heavy_rain', severity: 'moderate' },
                timestamp: new Date(),
                actions: []
            };

            const result = await emergencySystem.handleWeatherEmergency(emergency);

            expect(result.immediateActions).toContain('Weather alert received');
            expect(result.safetyAdvice).toBeDefined();
            expect(result.weatherUpdate).toBeDefined();
        });

        test('should handle security emergency protocol', async () => {
            const emergency = {
                id: 'EMG-127',
                type: 'security',
                details: { threat: 'suspicious_activity', location: 'Bus Stop' },
                timestamp: new Date(),
                actions: []
            };

            const result = await emergencySystem.handleSecurityEmergency(emergency);

            expect(result.immediateActions).toContain('Security threat reported');
            expect(result.immediateActions).toContain('Police services contacted (100)');
            expect(result.safetyInstructions).toBeDefined();
        });
    });

    describe('Alternative Transport Coordination', () => {
        test('should provide alternative transport options', async () => {
            const alternatives = await emergencySystem.getAlternativeTransport('Whitefield');

            expect(alternatives).toBeDefined();
            expect(alternatives.length).toBeGreaterThan(0);
            
            alternatives.forEach(alt => {
                expect(alt).toHaveProperty('mode');
                expect(alt).toHaveProperty('instruction');
                expect(alt).toHaveProperty('estimatedTime');
                expect(alt).toHaveProperty('cost');
            });
        });

        test('should integrate with multi-modal transport', async () => {
            const alternatives = await emergencySystem.getAlternativeTransport('ITPL');

            expect(mockMultiModalTransport.planJourney).toHaveBeenCalled();
            expect(alternatives).toBeDefined();
        });

        test('should provide basic alternatives when integration fails', async () => {
            mockMultiModalTransport.planJourney.mockRejectedValue(new Error('Service unavailable'));
            
            const alternatives = await emergencySystem.getAlternativeTransport('Location');

            expect(alternatives).toBeDefined();
            expect(alternatives.length).toBeGreaterThan(0);
            expect(alternatives[0].mode).toBe('metro');
        });
    });

    describe('Notification & Communication', () => {
        test('should notify affected users', async () => {
            const emergency = {
                id: 'EMG-128',
                type: 'breakdown',
                details: { route: 'main-route' },
                timestamp: new Date()
            };

            const notification = {
                message: 'Shuttle breakdown reported',
                alternatives: [
                    { mode: 'metro', instruction: 'Take Purple Line', estimatedTime: '20 min', cost: '₹30' }
                ]
            };

            const result = await emergencySystem.notifyAffectedUsers(emergency, notification);

            expect(result).toContain('🚨 *EMERGENCY ALERT*');
            expect(result).toContain('Shuttle breakdown reported');
            expect(result).toContain('Alternative Options');
        });

        test('should notify response team', async () => {
            const emergency = {
                id: 'EMG-129',
                type: 'medical',
                severity: 'critical',
                details: { condition: 'accident' },
                timestamp: new Date()
            };

            const result = await emergencySystem.notifyResponseTeam(emergency);

            expect(result).toContain('🚨 EMERGENCY RESPONSE REQUIRED');
            expect(result).toContain('Emergency ID: EMG-129');
            expect(result).toContain('Type: MEDICAL');
            expect(result).toContain('Severity: CRITICAL');
        });

        test('should broadcast route updates', async () => {
            const emergency = {
                id: 'EMG-130',
                type: 'route_blocked',
                estimatedImpact: { estimatedDelay: 30 }
            };

            const alternativeRoutes = [
                { description: 'Via Outer Ring Road' },
                { description: 'Via Marathahalli Bridge' }
            ];

            const result = await emergencySystem.broadcastRouteUpdate(emergency, alternativeRoutes);

            expect(result).toContain('🚧 *ROUTE UPDATE*');
            expect(result).toContain('Alternative Route Active');
            expect(result).toContain('Expected Delay: 30 minutes');
        });
    });

    describe('Emergency Service Integration', () => {
        test('should call emergency services', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            
            const result = await emergencySystem.callEmergencyServices('medical', { 
                location: 'Test Location', 
                condition: 'emergency' 
            });

            expect(result.called).toBe(true);
            expect(result.service).toBe('medical');
            expect(result.number).toBe('108');
            expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Emergency call initiated'));
            
            consoleSpy.mockRestore();
        });

        test('should provide medical guidance', () => {
            const chestPainGuidance = emergencySystem.getBasicMedicalGuidance('chest_pain');
            expect(chestPainGuidance).toContain('Have the person sit down and rest');
            expect(chestPainGuidance).toContain('Call 108 immediately');

            const breathingGuidance = emergencySystem.getBasicMedicalGuidance('breathing_difficulty');
            expect(breathingGuidance).toContain('Help person sit upright');
            expect(breathingGuidance).toContain('Call 108 immediately');

            const defaultGuidance = emergencySystem.getBasicMedicalGuidance('unknown');
            expect(defaultGuidance).toContain('Keep person calm and comfortable');
        });

        test('should provide weather safety advice', () => {
            const rainAdvice = emergencySystem.getWeatherSafetyAdvice('heavy_rain');
            expect(rainAdvice).toContain('Avoid travel unless essential');
            expect(rainAdvice).toContain('Watch for flooding on roads');

            const stormAdvice = emergencySystem.getWeatherSafetyAdvice('storm');
            expect(stormAdvice).toContain('Avoid all travel');
            expect(stormAdvice).toContain('Stay away from trees and power lines');
        });

        test('should provide security safety instructions', () => {
            const instructions = emergencySystem.getSecuritySafetyInstructions();
            expect(instructions).toContain('Remain calm and follow instructions');
            expect(instructions).toContain('Move to a safe location if possible');
            expect(instructions).toContain('Await official clearance before traveling');
        });
    });

    describe('System Monitoring', () => {
        test('should monitor system health', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            
            await emergencySystem.monitorSystemHealth();
            
            // Should not trigger emergency for normal memory usage
            expect(emergencySystem.activeEmergencies.size).toBe(0);
            
            consoleSpy.mockRestore();
        });

        test('should detect high memory usage', async () => {
            // Mock high memory usage
            const originalMemoryUsage = process.memoryUsage;
            process.memoryUsage = jest.fn().mockReturnValue({
                heapUsed: 600 * 1024 * 1024, // 600MB
                heapTotal: 1000 * 1024 * 1024
            });

            await emergencySystem.monitorSystemHealth();

            // Should trigger technical emergency for high memory
            expect(emergencySystem.activeEmergencies.size).toBeGreaterThan(0);
            
            // Restore original function
            process.memoryUsage = originalMemoryUsage;
        });

        test('should check active emergencies', async () => {
            // Create a test emergency
            await emergencySystem.reportEmergency('+91-9876543210', 'technical', {
                issue: 'test_issue'
            });

            expect(emergencySystem.activeEmergencies.size).toBe(1);

            await emergencySystem.checkActiveEmergencies();

            // Emergency should still be active (not old enough to auto-resolve)
            expect(emergencySystem.activeEmergencies.size).toBe(1);
        });
    });

    describe('Emergency Resolution', () => {
        test('should resolve emergency successfully', async () => {
            const reportResult = await emergencySystem.reportEmergency(
                '+91-9876543210',
                'breakdown',
                { location: 'Test Location' }
            );

            const resolveResult = await emergencySystem.resolveEmergency(
                reportResult.emergencyId,
                'Issue fixed, service resumed'
            );

            expect(resolveResult.success).toBe(true);
            expect(resolveResult.message).toContain('Emergency');
            expect(resolveResult.message).toContain('resolved');
            expect(emergencySystem.activeEmergencies.has(reportResult.emergencyId)).toBe(false);
        });

        test('should handle non-existent emergency resolution', async () => {
            const result = await emergencySystem.resolveEmergency('INVALID-ID', 'Test resolution');

            expect(result.success).toBe(false);
            expect(result.message).toContain('Emergency not found');
        });
    });

    describe('Emergency Status & Reporting', () => {
        test('should return emergency status', () => {
            const status = emergencySystem.getEmergencyStatus();

            expect(status).toHaveProperty('activeEmergencies');
            expect(status).toHaveProperty('emergencyHistory');
            expect(status).toHaveProperty('responseTeamSize');
            expect(status).toHaveProperty('monitoringActive');
            expect(status.monitoringActive).toBe(true);
        });

        test('should return emergency contacts', () => {
            const contacts = emergencySystem.getEmergencyContacts();

            expect(contacts).toBeInstanceOf(Array);
            expect(contacts.length).toBeGreaterThan(0);
            
            const medicalContact = contacts.find(c => c.type === 'medical');
            expect(medicalContact).toBeDefined();
            expect(medicalContact.number).toBe('108');
        });
    });
});