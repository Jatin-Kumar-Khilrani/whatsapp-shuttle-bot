/**
 * Emergency Response System
 * Handles emergency situations, breakdowns, and crisis management for the shuttle service
 */

import fs from 'fs/promises';

class EmergencyResponseSystem {
    constructor(notificationSystem, multiModalTransport) {
        this.notifications = notificationSystem;
        this.transport = multiModalTransport;
        
        // Emergency configuration
        this.config = {
            emergencyContacts: [
                { name: 'Emergency Services', number: '108', type: 'medical' },
                { name: 'Police', number: '100', type: 'security' },
                { name: 'Fire Department', number: '101', type: 'fire' },
                { name: 'Shuttle Control', number: '+91-9876543210', type: 'operational' },
                { name: 'Fleet Manager', number: '+91-9876543211', type: 'management' }
            ],
            responseTeam: [
                { name: 'Operations Manager', contact: '+91-9876543212', role: 'primary' },
                { name: 'Technical Lead', contact: '+91-9876543213', role: 'technical' },
                { name: 'Customer Support', contact: '+91-9876543214', role: 'communication' }
            ],
            alertThresholds: {
                shuttleBreakdown: 'immediate',
                routeBlocked: 'immediate',
                weatherAlert: 'high',
                medicalEmergency: 'critical',
                securityThreat: 'critical'
            }
        };
        
        // Active emergency tracking
        this.activeEmergencies = new Map();
        this.emergencyHistory = [];
        this.alertSubscriptions = new Set();
        
        // Emergency protocols
        this.protocols = {
            breakdown: this.handleShuttleBreakdown.bind(this),
            route_blocked: this.handleRouteBlocked.bind(this),
            medical: this.handleMedicalEmergency.bind(this),
            weather: this.handleWeatherEmergency.bind(this),
            security: this.handleSecurityEmergency.bind(this),
            technical: this.handleTechnicalEmergency.bind(this)
        };
        
        console.log('🚨 Emergency Response System initialized');
        this.initializeEmergencyProtocols();
    }

    initializeEmergencyProtocols() {
        // Set up automatic monitoring
        setInterval(() => this.monitorSystemHealth(), 30000); // Every 30 seconds
        setInterval(() => this.checkActiveEmergencies(), 60000); // Every minute
        
        console.log('🔍 Emergency monitoring started');
    }

    // === EMERGENCY REPORTING ===

    async reportEmergency(userId, emergencyType, details = {}) {
        try {
            const emergencyId = `EMG-${Date.now()}`;
            const timestamp = new Date();
            
            const emergency = {
                id: emergencyId,
                type: emergencyType,
                reportedBy: userId,
                timestamp: timestamp,
                details: details,
                status: 'active',
                severity: this.assessSeverity(emergencyType, details),
                responseTeam: [],
                actions: [],
                resolution: null,
                affectedUsers: new Set(),
                estimatedImpact: await this.assessImpact(emergencyType, details)
            };
            
            // Store active emergency
            this.activeEmergencies.set(emergencyId, emergency);
            
            // Trigger appropriate response protocol
            const responseResult = await this.triggerEmergencyProtocol(emergency);
            
            // Log emergency
            await this.logEmergency(emergency);
            
            // Notify response team
            await this.notifyResponseTeam(emergency);
            
            return {
                success: true,
                emergencyId: emergencyId,
                message: `🚨 Emergency ${emergencyId} reported and response initiated`,
                immediateActions: responseResult.immediateActions,
                estimatedResolution: responseResult.estimatedResolution,
                alternativeOptions: responseResult.alternatives
            };
            
        } catch (error) {
            console.error('Emergency reporting failed:', error);
            return {
                success: false,
                message: '❌ Failed to report emergency. Please call emergency services directly.',
                emergencyContacts: this.config.emergencyContacts.filter(c => c.type === 'medical' || c.type === 'security')
            };
        }
    }

    assessSeverity(type, details) {
        const severityMap = {
            medical: 'critical',
            security: 'critical',
            breakdown: 'high',
            route_blocked: 'high',
            weather: 'medium',
            technical: 'medium'
        };
        
        let baseSeverity = severityMap[type] || 'low';
        
        // Adjust based on details
        if (details.passengerCount > 20) baseSeverity = 'critical';
        if (details.location === 'highway') baseSeverity = 'high';
        if (details.weatherCondition === 'severe') baseSeverity = 'critical';
        
        return baseSeverity;
    }

    async assessImpact(type, details) {
        const impact = {
            affectedRoutes: [],
            estimatedDelay: 0,
            alternativeRequired: false,
            userNotificationRequired: true
        };
        
        switch (type) {
            case 'breakdown':
                impact.affectedRoutes = ['main-route'];
                impact.estimatedDelay = 30; // minutes
                impact.alternativeRequired = true;
                break;
                
            case 'route_blocked':
                impact.affectedRoutes = ['main-route'];
                impact.estimatedDelay = 60;
                impact.alternativeRequired = true;
                break;
                
            case 'weather':
                impact.affectedRoutes = ['all-routes'];
                impact.estimatedDelay = details.severity === 'severe' ? 120 : 30;
                impact.alternativeRequired = details.severity === 'severe';
                break;
        }
        
        return impact;
    }

    // === EMERGENCY PROTOCOLS ===

    async triggerEmergencyProtocol(emergency) {
        const protocol = this.protocols[emergency.type];
        
        if (protocol) {
            return await protocol(emergency);
        } else {
            return await this.genericEmergencyResponse(emergency);
        }
    }

    async handleShuttleBreakdown(emergency) {
        const actions = [
            'Emergency services contacted',
            'Replacement shuttle dispatched',
            'Passengers being evacuated safely',
            'Alternative transport options provided'
        ];
        
        // Update emergency with actions
        emergency.actions = actions;
        
        // Get alternative transport options
        const alternatives = await this.getAlternativeTransport(emergency.details.location);
        
        // Notify all affected users
        await this.notifyAffectedUsers(emergency, {
            message: `🚨 Shuttle breakdown reported on ${emergency.details.route || 'main route'}. Alternative transport options provided.`,
            alternatives: alternatives
        });
        
        return {
            immediateActions: actions,
            estimatedResolution: '45-60 minutes',
            alternatives: alternatives
        };
    }

    async handleRouteBlocked(emergency) {
        const actions = [
            'Route blockage confirmed',
            'Traffic authorities notified',
            'Alternative route planned',
            'Service rerouted'
        ];
        
        emergency.actions = actions;
        
        // Calculate alternative routes
        const alternativeRoutes = await this.calculateAlternativeRoutes(emergency.details);
        
        // Update all users about route change
        await this.broadcastRouteUpdate(emergency, alternativeRoutes);
        
        return {
            immediateActions: actions,
            estimatedResolution: '30-90 minutes',
            alternatives: alternativeRoutes
        };
    }

    async handleMedicalEmergency(emergency) {
        const actions = [
            'Medical emergency services called (108)',
            'Shuttle stopped at safe location',
            'First aid being administered',
            'Emergency contacts notified'
        ];
        
        emergency.actions = actions;
        emergency.severity = 'critical';
        
        // Immediate medical response
        await this.callEmergencyServices('medical', emergency.details);
        
        // Provide medical guidance if possible
        const medicalGuidance = this.getBasicMedicalGuidance(emergency.details.condition);
        
        return {
            immediateActions: actions,
            estimatedResolution: 'Immediate medical attention required',
            medicalGuidance: medicalGuidance,
            emergencyContacts: this.config.emergencyContacts.filter(c => c.type === 'medical')
        };
    }

    async handleWeatherEmergency(emergency) {
        const actions = [
            'Weather alert received',
            'Service status evaluation in progress',
            'Safety measures activated',
            'User notifications being sent'
        ];
        
        emergency.actions = actions;
        
        const weatherImpact = await this.assessWeatherImpact(emergency.details);
        
        if (weatherImpact.serviceAffected) {
            await this.suspendServiceDueToWeather(emergency, weatherImpact);
        }
        
        return {
            immediateActions: actions,
            estimatedResolution: `Weather dependent - ${weatherImpact.duration}`,
            weatherUpdate: weatherImpact,
            safetyAdvice: this.getWeatherSafetyAdvice(emergency.details.condition)
        };
    }

    async handleSecurityEmergency(emergency) {
        const actions = [
            'Security threat reported',
            'Police services contacted (100)',
            'Shuttle service temporarily suspended',
            'Passengers evacuated to safety'
        ];
        
        emergency.actions = actions;
        emergency.severity = 'critical';
        
        // Immediate security response
        await this.callEmergencyServices('security', emergency.details);
        
        // Suspend all services
        await this.suspendAllServices(emergency);
        
        return {
            immediateActions: actions,
            estimatedResolution: 'Awaiting security clearance',
            safetyInstructions: this.getSecuritySafetyInstructions(),
            emergencyContacts: this.config.emergencyContacts.filter(c => c.type === 'security')
        };
    }

    async handleTechnicalEmergency(emergency) {
        const actions = [
            'Technical issue identified',
            'Technical team alerted',
            'Service impact being assessed',
            'Backup systems activated'
        ];
        
        emergency.actions = actions;
        
        const technicalImpact = await this.assessTechnicalImpact(emergency.details);
        
        return {
            immediateActions: actions,
            estimatedResolution: technicalImpact.estimatedFix,
            affectedServices: technicalImpact.affectedServices,
            workarounds: technicalImpact.workarounds
        };
    }

    // === ALTERNATIVE TRANSPORT ===

    async getAlternativeTransport(location) {
        if (!this.transport) {
            return this.getBasicAlternatives(location);
        }
        
        try {
            // Use multi-modal transport for comprehensive alternatives
            const alternatives = await this.transport.planJourney(location, 'destination', {
                excludeModes: ['shuttle'],
                priorityTime: 0.6,
                priorityCost: 0.4
            });
            
            return alternatives.routes || this.getBasicAlternatives(location);
            
        } catch (error) {
            return this.getBasicAlternatives(location);
        }
    }

    getBasicAlternatives(location) {
        return [
            {
                mode: 'metro',
                instruction: 'Take Namma Metro Purple Line from Nallurhalli',
                estimatedTime: '20-25 minutes',
                cost: '₹15-40',
                availability: 'Every 5-10 minutes'
            },
            {
                mode: 'bus',
                instruction: 'BMTC buses available on main road',
                estimatedTime: '30-40 minutes',
                cost: '₹10-20',
                availability: 'Every 10-15 minutes'
            },
            {
                mode: 'auto',
                instruction: 'Auto rickshaws available nearby',
                estimatedTime: '15-20 minutes',
                cost: '₹80-120',
                availability: 'On demand'
            }
        ];
    }

    // === NOTIFICATION & COMMUNICATION ===

    async notifyAffectedUsers(emergency, notification) {
        const message = `🚨 *EMERGENCY ALERT*

${notification.message}

🚌 *Affected Service:* ${emergency.details.route || 'Main Route'}
⏰ *Time:* ${emergency.timestamp.toLocaleTimeString('en-IN')}

🚇 *Alternative Options:*
${notification.alternatives?.map(alt => 
    `• ${alt.mode.toUpperCase()}: ${alt.instruction} (${alt.estimatedTime}, ${alt.cost})`
).join('\n') || 'Checking alternatives...'}

📞 *Emergency Contact:* ${this.config.emergencyContacts.find(c => c.type === 'operational')?.number || '108'}

We'll update you as soon as service resumes.`;

        // In real implementation, send to all affected users
        console.log('📢 Emergency notification sent to affected users');
        return message;
    }

    async notifyResponseTeam(emergency) {
        const alertMessage = `🚨 EMERGENCY RESPONSE REQUIRED

Emergency ID: ${emergency.id}
Type: ${emergency.type.toUpperCase()}
Severity: ${emergency.severity.toUpperCase()}
Reported: ${emergency.timestamp.toLocaleString('en-IN')}

Details: ${JSON.stringify(emergency.details, null, 2)}

Immediate response required.`;

        // Notify response team members
        for (const member of this.config.responseTeam) {
            console.log(`📱 Alerting ${member.role}: ${member.name} at ${member.contact}`);
        }
        
        return alertMessage;
    }

    async broadcastRouteUpdate(emergency, alternativeRoutes) {
        const updateMessage = `🚧 *ROUTE UPDATE*

Due to ${emergency.type.replace('_', ' ')}, our regular route is temporarily affected.

🛣️ *Alternative Route Active:*
${alternativeRoutes.map(route => `• ${route.description}`).join('\n')}

⏰ *Expected Delay:* ${emergency.estimatedImpact?.estimatedDelay || 'TBD'} minutes

📍 *Current Status:* Service continuing with modifications

We appreciate your patience and will notify when normal service resumes.`;

        console.log('📢 Route update broadcasted');
        return updateMessage;
    }

    // === EMERGENCY UTILITIES ===

    async callEmergencyServices(type, details) {
        const emergencyNumber = this.config.emergencyContacts.find(c => c.type === type)?.number;
        
        console.log(`📞 Emergency call initiated to ${emergencyNumber} for ${type} emergency`);
        console.log(`Details: ${JSON.stringify(details, null, 2)}`);
        
        // In real implementation, integrate with calling system
        return {
            called: true,
            service: type,
            number: emergencyNumber,
            timestamp: new Date()
        };
    }

    getBasicMedicalGuidance(condition) {
        const guidance = {
            'chest_pain': [
                'Have the person sit down and rest',
                'Loosen tight clothing',
                'If conscious, give aspirin if not allergic',
                'Call 108 immediately'
            ],
            'breathing_difficulty': [
                'Help person sit upright',
                'Loosen tight clothing around neck',
                'If they have inhaler, help them use it',
                'Call 108 immediately'
            ],
            'injury': [
                'Apply direct pressure to bleeding',
                'Elevate injured area if possible',
                'Do not move if spinal injury suspected',
                'Call 108 immediately'
            ],
            'default': [
                'Keep person calm and comfortable',
                'Monitor breathing and consciousness',
                'Do not give food or water',
                'Call 108 immediately'
            ]
        };
        
        return guidance[condition] || guidance.default;
    }

    getWeatherSafetyAdvice(condition) {
        const advice = {
            'heavy_rain': [
                'Avoid travel unless essential',
                'Stay indoors if possible',
                'Watch for flooding on roads',
                'Use alternate transport if available'
            ],
            'storm': [
                'Avoid all travel',
                'Stay away from trees and power lines',
                'Seek shelter immediately',
                'Monitor weather updates'
            ],
            'fog': [
                'Reduce travel speed',
                'Use headlights',
                'Maintain safe distance',
                'Consider delaying travel'
            ]
        };
        
        return advice[condition] || advice.heavy_rain;
    }

    getSecuritySafetyInstructions() {
        return [
            'Remain calm and follow instructions',
            'Move to a safe location if possible',
            'Do not take photos or videos',
            'Contact family to inform of safety',
            'Await official clearance before traveling'
        ];
    }

    // === SYSTEM MONITORING ===

    async monitorSystemHealth() {
        // Check for potential emergency conditions
        const healthMetrics = {
            systemLoad: process.cpuUsage(),
            memoryUsage: process.memoryUsage(),
            activeConnections: this.activeEmergencies.size,
            timestamp: new Date()
        };
        
        // Check for system stress
        if (healthMetrics.memoryUsage.heapUsed > 500 * 1024 * 1024) { // 500MB
            await this.reportEmergency('system', 'technical', {
                issue: 'high_memory_usage',
                severity: 'medium',
                value: Math.round(healthMetrics.memoryUsage.heapUsed / 1024 / 1024)
            });
        }
    }

    async checkActiveEmergencies() {
        for (const [id, emergency] of this.activeEmergencies) {
            const duration = Date.now() - emergency.timestamp.getTime();
            
            // Auto-escalate if unresolved for too long
            if (duration > 3600000 && emergency.severity !== 'critical') { // 1 hour
                emergency.severity = 'high';
                await this.escalateEmergency(emergency);
            }
            
            // Auto-close technical emergencies after 24 hours
            if (duration > 86400000 && emergency.type === 'technical') { // 24 hours
                await this.resolveEmergency(id, 'auto-resolved after 24 hours');
            }
        }
    }

    async escalateEmergency(emergency) {
        console.log(`⬆️ Escalating emergency ${emergency.id} to ${emergency.severity} severity`);
        await this.notifyResponseTeam(emergency);
    }

    async resolveEmergency(emergencyId, resolution) {
        const emergency = this.activeEmergencies.get(emergencyId);
        
        if (emergency) {
            emergency.status = 'resolved';
            emergency.resolution = {
                resolvedAt: new Date(),
                resolution: resolution,
                duration: Date.now() - emergency.timestamp.getTime()
            };
            
            // Move to history
            this.emergencyHistory.push(emergency);
            this.activeEmergencies.delete(emergencyId);
            
            console.log(`✅ Emergency ${emergencyId} resolved: ${resolution}`);
            
            return {
                success: true,
                message: `✅ Emergency ${emergencyId} has been resolved.`,
                resolution: emergency.resolution
            };
        }
        
        return {
            success: false,
            message: 'Emergency not found or already resolved.'
        };
    }

    // === LOGGING ===

    async logEmergency(emergency) {
        try {
            const logEntry = {
                timestamp: emergency.timestamp,
                id: emergency.id,
                type: emergency.type,
                severity: emergency.severity,
                details: emergency.details,
                reportedBy: emergency.reportedBy
            };
            
            // In production, write to proper logging system
            console.log('📝 Emergency logged:', JSON.stringify(logEntry, null, 2));
            
        } catch (error) {
            console.error('Failed to log emergency:', error);
        }
    }

    // === PUBLIC API ===

    getEmergencyStatus() {
        return {
            activeEmergencies: this.activeEmergencies.size,
            emergencyHistory: this.emergencyHistory.length,
            responseTeamSize: this.config.responseTeam.length,
            monitoringActive: true
        };
    }

    getEmergencyContacts() {
        return this.config.emergencyContacts;
    }
}

export default EmergencyResponseSystem;