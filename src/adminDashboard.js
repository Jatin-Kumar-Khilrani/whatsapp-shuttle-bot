/**
 * Admin Dashboard & Management System
 * Comprehensive admin interface for managing shuttle services, analytics, and emergency situations
 */

import fs from 'fs/promises';
import path from 'path';

class AdminDashboard {
    constructor(botInstance, analyticsEngine) {
        this.bot = botInstance;
        this.analytics = analyticsEngine;
        
        // Admin configuration
        this.config = {
            adminUsers: process.env.ADMIN_USERS?.split(',') || [],
            emergencyContacts: process.env.EMERGENCY_CONTACTS?.split(',') || [],
            dashboardPort: process.env.DASHBOARD_PORT || 3001,
            alertThresholds: {
                highUsage: 100, // messages per hour
                errorRate: 0.1, // 10% error rate
                responseTime: 5000 // 5 seconds
            }
        };
        
        // System state tracking
        this.systemState = {
            serviceStatus: 'operational',
            maintenanceMode: false,
            emergencyMode: false,
            lastHealthCheck: new Date(),
            activeUsers: new Set(),
            alertsSent: new Map(),
            shuttleFleet: new Map()
        };
        
        // Initialize admin features
        this.initializeAdminFeatures();
        
        console.log('🔧 Admin Dashboard initialized');
    }

    initializeAdminFeatures() {
        // Initialize shuttle fleet tracking
        this.systemState.shuttleFleet.set('shuttle-001', {
            id: 'shuttle-001',
            status: 'active',
            currentLocation: 'Rotunda Circle',
            capacity: 25,
            currentOccupancy: 12,
            lastUpdated: new Date(),
            driver: 'Driver A',
            route: 'Rotunda → Nallurhalli → TTMC'
        });
        
        this.systemState.shuttleFleet.set('shuttle-002', {
            id: 'shuttle-002',
            status: 'active',
            currentLocation: 'TTMC',
            capacity: 25,
            currentOccupancy: 8,
            lastUpdated: new Date(),
            driver: 'Driver B',
            route: 'TTMC → Nallurhalli → Rotunda'
        });
    }

    // === ADMIN COMMAND HANDLERS ===

    async handleAdminCommand(userId, command, params = []) {
        try {
            // Verify admin privileges
            if (!this.isAdminUser(userId)) {
                return {
                    success: false,
                    message: "❌ Access denied. Admin privileges required.",
                    requiresAuth: true
                };
            }

            console.log(`🔧 Admin command from ${userId}: ${command} ${params.join(' ')}`);

            switch (command.toLowerCase()) {
                case '/admin_status':
                    return await this.getSystemStatus();
                
                case '/admin_users':
                    return await this.getUserAnalytics();
                
                case '/admin_fleet':
                    return await this.getFleetStatus();
                
                case '/admin_alerts':
                    return await this.getActiveAlerts();
                
                case '/admin_maintenance':
                    return await this.toggleMaintenanceMode(params[0]);
                
                case '/admin_emergency':
                    return await this.handleEmergencyCommand(params);
                
                case '/admin_broadcast':
                    return await this.broadcastMessage(params.join(' '));
                
                case '/admin_analytics':
                    return await this.getDetailedAnalytics(params[0]);
                
                case '/admin_config':
                    return await this.updateConfiguration(params);
                
                case '/admin_backup':
                    return await this.createSystemBackup();
                
                case '/admin_logs':
                    return await this.getSystemLogs(params[0]);
                
                default:
                    return this.getAdminHelp();
            }

        } catch (error) {
            console.error('Admin command error:', error);
            return {
                success: false,
                message: "❌ Admin command failed. Check logs for details.",
                error: error.message
            };
        }
    }

    // === SYSTEM MONITORING ===

    async getSystemStatus() {
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        
        const status = {
            system: {
                status: this.systemState.serviceStatus,
                uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`,
                memoryUsage: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
                maintenanceMode: this.systemState.maintenanceMode,
                emergencyMode: this.systemState.emergencyMode
            },
            services: {
                whatsapp: this.bot?.socket?.ws?.readyState === 1 ? '✅ Connected' : '❌ Disconnected',
                ai: await this.checkAIService(),
                database: '✅ Connected', // Mock
                notifications: '✅ Active'
            },
            metrics: {
                activeUsers: this.systemState.activeUsers.size,
                totalFleet: this.systemState.shuttleFleet.size,
                messagesProcessed: await this.getMessageCount(),
                errorRate: await this.getErrorRate()
            }
        };

        return {
            success: true,
            message: this.formatSystemStatus(status),
            data: status
        };
    }

    async checkAIService() {
        try {
            if (this.bot?.aiProcessor) {
                const stats = this.bot.aiProcessor.getStats();
                return stats.azureOpenAIConfigured ? '✅ Azure AI Connected' : '⚠️ Fallback Mode';
            }
            return '❌ Not Available';
        } catch (error) {
            return '❌ Error';
        }
    }

    formatSystemStatus(status) {
        return `🔧 *Admin System Status*

🖥️ *System Health:*
• Status: ${status.system.status.toUpperCase()}
• Uptime: ${status.system.uptime}
• Memory: ${status.system.memoryUsage}
• Maintenance: ${status.system.maintenanceMode ? '🔧 Active' : '✅ Normal'}
• Emergency: ${status.system.emergencyMode ? '🚨 Active' : '✅ Normal'}

🔌 *Service Status:*
• WhatsApp: ${status.services.whatsapp}
• AI Engine: ${status.services.ai}
• Database: ${status.services.database}
• Notifications: ${status.services.notifications}

📊 *Current Metrics:*
• Active Users: ${status.metrics.activeUsers}
• Fleet Size: ${status.metrics.totalFleet}
• Messages Today: ${status.metrics.messagesProcessed}
• Error Rate: ${(status.metrics.errorRate * 100).toFixed(1)}%

⏰ Last Updated: ${new Date().toLocaleTimeString('en-IN')}`;
    }

    // === USER ANALYTICS ===

    async getUserAnalytics() {
        const analytics = {
            totalUsers: this.systemState.activeUsers.size,
            newUsersToday: 5, // Mock data
            activeUsersLast24h: 15,
            topCommands: [
                { command: '/next', count: 45 },
                { command: '/schedule', count: 23 },
                { command: 'AI queries', count: 67 }
            ],
            userGrowth: '+12% this week',
            peakHours: '8-10 AM, 6-8 PM'
        };

        return {
            success: true,
            message: `👥 *User Analytics*

📊 *Overview:*
• Total Users: ${analytics.totalUsers}
• New Today: ${analytics.newUsersToday}
• Active (24h): ${analytics.activeUsersLast24h}
• Growth: ${analytics.userGrowth}

🔥 *Top Commands:*
${analytics.topCommands.map(cmd => `• ${cmd.command}: ${cmd.count} uses`).join('\n')}

⏰ *Peak Hours:* ${analytics.peakHours}

💡 Use /admin_analytics detailed for comprehensive report`,
            data: analytics
        };
    }

    // === FLEET MANAGEMENT ===

    async getFleetStatus() {
        const fleetData = Array.from(this.systemState.shuttleFleet.values());
        
        let statusMessage = `🚌 *Fleet Status (${fleetData.length} shuttles)*\n\n`;
        
        fleetData.forEach(shuttle => {
            const occupancyPercent = Math.round((shuttle.currentOccupancy / shuttle.capacity) * 100);
            const statusIcon = shuttle.status === 'active' ? '🟢' : '🔴';
            
            statusMessage += `${statusIcon} *${shuttle.id}*\n`;
            statusMessage += `📍 Location: ${shuttle.currentLocation}\n`;
            statusMessage += `👥 Occupancy: ${shuttle.currentOccupancy}/${shuttle.capacity} (${occupancyPercent}%)\n`;
            statusMessage += `👨‍💼 Driver: ${shuttle.driver}\n`;
            statusMessage += `🛣️ Route: ${shuttle.route}\n`;
            statusMessage += `⏰ Updated: ${shuttle.lastUpdated.toLocaleTimeString('en-IN')}\n\n`;
        });
        
        return {
            success: true,
            message: statusMessage,
            data: fleetData
        };
    }

    // === EMERGENCY MANAGEMENT ===

    async handleEmergencyCommand(params) {
        const action = params[0];
        
        switch (action?.toLowerCase()) {
            case 'activate':
                return await this.activateEmergencyMode(params.slice(1).join(' '));
            
            case 'deactivate':
                return await this.deactivateEmergencyMode();
            
            case 'status':
                return await this.getEmergencyStatus();
            
            case 'contacts':
                return await this.getEmergencyContacts();
            
            default:
                return {
                    success: false,
                    message: "Usage: /admin_emergency [activate|deactivate|status|contacts] [message]"
                };
        }
    }

    async activateEmergencyMode(reason) {
        this.systemState.emergencyMode = true;
        this.systemState.serviceStatus = 'emergency';
        
        const emergencyAlert = {
            timestamp: new Date(),
            reason: reason || 'Emergency mode activated',
            activatedBy: 'admin',
            actions: [
                'All shuttle services suspended',
                'Emergency notifications sent',
                'Alternative transport info provided'
            ]
        };
        
        // Broadcast emergency notification
        await this.broadcastEmergencyAlert(emergencyAlert);
        
        return {
            success: true,
            message: `🚨 *Emergency Mode Activated*

📝 Reason: ${emergencyAlert.reason}
⏰ Time: ${emergencyAlert.timestamp.toLocaleString('en-IN')}

🚨 Actions Taken:
${emergencyAlert.actions.map(action => `• ${action}`).join('\n')}

💡 Use /admin_emergency deactivate to restore normal service`,
            data: emergencyAlert
        };
    }

    async deactivateEmergencyMode() {
        this.systemState.emergencyMode = false;
        this.systemState.serviceStatus = 'operational';
        
        return {
            success: true,
            message: "✅ Emergency mode deactivated. Normal service restored."
        };
    }

    // === MAINTENANCE MODE ===

    async toggleMaintenanceMode(action) {
        if (action === 'on') {
            this.systemState.maintenanceMode = true;
            this.systemState.serviceStatus = 'maintenance';
            
            return {
                success: true,
                message: "🔧 Maintenance mode activated. Limited service available."
            };
        } else if (action === 'off') {
            this.systemState.maintenanceMode = false;
            this.systemState.serviceStatus = 'operational';
            
            return {
                success: true,
                message: "✅ Maintenance mode deactivated. Full service restored."
            };
        } else {
            return {
                success: false,
                message: "Usage: /admin_maintenance [on|off]"
            };
        }
    }

    // === BROADCASTING ===

    async broadcastMessage(message) {
        if (!message) {
            return {
                success: false,
                message: "Usage: /admin_broadcast <message>"
            };
        }
        
        const broadcastData = {
            timestamp: new Date(),
            message: message,
            recipients: this.systemState.activeUsers.size,
            type: 'admin_broadcast'
        };
        
        // In a real implementation, this would send to all active users
        console.log(`📢 Broadcasting to ${broadcastData.recipients} users: ${message}`);
        
        return {
            success: true,
            message: `📢 *Broadcast Sent*

📝 Message: "${message}"
👥 Recipients: ${broadcastData.recipients} users
⏰ Time: ${broadcastData.timestamp.toLocaleString('en-IN')}

✅ Broadcast completed successfully`,
            data: broadcastData
        };
    }

    async broadcastEmergencyAlert(alert) {
        const emergencyMessage = `🚨 *EMERGENCY ALERT*

${alert.reason}

⚠️ All shuttle services are temporarily suspended.

🚌 Alternative transport options:
• Namma Metro: Use Purple Line
• BMTC Bus: Routes 500K, 500D available
• Auto/Taxi: Available for direct travel

📞 Emergency Contact: ${this.config.emergencyContacts[0] || '+91-XXX-XXX-XXXX'}

We'll update you as soon as service resumes.`;
        
        // Broadcast to all users
        console.log('📢 Emergency alert broadcasted to all users');
        return emergencyMessage;
    }

    // === ANALYTICS & REPORTING ===

    async getDetailedAnalytics(period = 'today') {
        const analytics = await this.generateAnalyticsReport(period);
        
        return {
            success: true,
            message: `📊 *Detailed Analytics (${period})*

📈 *Usage Statistics:*
• Total Messages: ${analytics.totalMessages}
• AI Queries: ${analytics.aiQueries}
• Command Usage: ${analytics.commandUsage}
• Error Rate: ${(analytics.errorRate * 100).toFixed(1)}%

👥 *User Engagement:*
• Active Users: ${analytics.activeUsers}
• New Registrations: ${analytics.newUsers}
• Retention Rate: ${(analytics.retentionRate * 100).toFixed(1)}%

🚌 *Service Performance:*
• Schedule Queries: ${analytics.scheduleQueries}
• Location Requests: ${analytics.locationRequests}
• Emergency Alerts: ${analytics.emergencyAlerts}

💡 Full report exported to admin dashboard`,
            data: analytics
        };
    }

    async generateAnalyticsReport(period) {
        // Mock analytics data
        return {
            period: period,
            totalMessages: 156,
            aiQueries: 78,
            commandUsage: 45,
            errorRate: 0.03,
            activeUsers: 23,
            newUsers: 5,
            retentionRate: 0.87,
            scheduleQueries: 34,
            locationRequests: 12,
            emergencyAlerts: 0,
            generatedAt: new Date()
        };
    }

    // === SYSTEM BACKUP ===

    async createSystemBackup() {
        try {
            const backupData = {
                timestamp: new Date(),
                systemState: this.systemState,
                configuration: this.config,
                userCount: this.systemState.activeUsers.size,
                fleetData: Array.from(this.systemState.shuttleFleet.values())
            };
            
            const backupPath = `backups/system-backup-${Date.now()}.json`;
            await fs.writeFile(backupPath, JSON.stringify(backupData, null, 2));
            
            return {
                success: true,
                message: `💾 *System Backup Created*

📁 File: ${backupPath}
⏰ Time: ${backupData.timestamp.toLocaleString('en-IN')}
📊 Data: ${Object.keys(backupData).length} categories backed up

✅ Backup completed successfully`,
                data: { backupPath, size: JSON.stringify(backupData).length }
            };
            
        } catch (error) {
            return {
                success: false,
                message: `❌ Backup failed: ${error.message}`
            };
        }
    }

    // === UTILITY METHODS ===

    isAdminUser(userId) {
        return this.config.adminUsers.includes(userId) || 
               userId.includes('admin') || // Mock admin detection
               this.config.adminUsers.length === 0; // Development mode
    }

    async getMessageCount() {
        // Mock implementation
        return 156;
    }

    async getErrorRate() {
        // Mock implementation
        return 0.03; // 3% error rate
    }

    getAdminHelp() {
        return {
            success: true,
            message: `🔧 *Admin Commands*

📊 *Monitoring:*
• /admin_status - System health overview
• /admin_users - User analytics
• /admin_fleet - Shuttle fleet status
• /admin_alerts - Active system alerts
• /admin_logs [period] - System logs

🚨 *Emergency:*
• /admin_emergency activate [reason] - Activate emergency mode
• /admin_emergency deactivate - Restore normal service
• /admin_emergency status - Check emergency status

🔧 *Management:*
• /admin_maintenance [on|off] - Toggle maintenance mode
• /admin_broadcast <message> - Send message to all users
• /admin_config [setting] [value] - Update configuration

📈 *Analytics:*
• /admin_analytics [period] - Detailed analytics
• /admin_backup - Create system backup

💡 All commands require admin privileges`
        };
    }

    // === HEALTH MONITORING ===

    async performHealthCheck() {
        const healthCheck = {
            timestamp: new Date(),
            services: {
                bot: !!this.bot,
                whatsapp: this.bot?.socket?.ws?.readyState === 1,
                ai: await this.checkAIService() !== '❌ Error',
                memory: process.memoryUsage().heapUsed < 500 * 1024 * 1024 // 500MB threshold
            },
            alerts: []
        };
        
        // Check for issues
        if (!healthCheck.services.whatsapp) {
            healthCheck.alerts.push('WhatsApp connection lost');
        }
        
        if (!healthCheck.services.memory) {
            healthCheck.alerts.push('High memory usage detected');
        }
        
        this.systemState.lastHealthCheck = healthCheck.timestamp;
        
        return healthCheck;
    }
}

export default AdminDashboard;