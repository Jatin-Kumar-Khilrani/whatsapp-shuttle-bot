/**
 * Traffic Monitor - Continuous monitoring and proactive alerting
 * Monitors traffic conditions and sends proactive notifications
 */

class TrafficMonitor {
    constructor(bot, locationManager) {
        this.bot = bot;
        this.locationManager = locationManager;
        this.monitoringInterval = null;
        this.alertThresholds = {
            minor: 5,    // 5+ minutes delay
            major: 10,   // 10+ minutes delay
            severe: 20   // 20+ minutes delay
        };
        this.lastAlert = null;
        this.alertCooldown = 15 * 60 * 1000; // 15 minutes cooldown between similar alerts
    }

    /**
     * Start traffic monitoring
     */
    startMonitoring(intervalMinutes = 5) {
        console.log(`Starting traffic monitoring (checking every ${intervalMinutes} minutes)`);
        
        this.monitoringInterval = setInterval(async () => {
            await this.checkTrafficAndAlert();
        }, intervalMinutes * 60 * 1000);

        // Initial check
        this.checkTrafficAndAlert();
    }

    /**
     * Stop traffic monitoring
     */
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
            console.log('Traffic monitoring stopped');
        }
    }

    /**
     * Check traffic conditions and send alerts if needed
     */
    async checkTrafficAndAlert() {
        try {
            await this.locationManager.updateTrafficConditions();
            const traffic = this.locationManager.getCurrentTraffic();
            
            console.log(`Traffic check: ${traffic.conditions} (${traffic.delayMinutes} min delay)`);
            
            const alert = this.shouldSendAlert(traffic);
            if (alert && this.canSendAlert()) {
                await this.sendTrafficAlert(alert);
                this.lastAlert = {
                    type: alert.type,
                    severity: alert.severity,
                    timestamp: new Date()
                };
            }
            
        } catch (error) {
            console.error('Error in traffic monitoring:', error);
        }
    }

    /**
     * Determine if an alert should be sent
     */
    shouldSendAlert(traffic) {
        const delay = traffic.delayMinutes;
        
        if (delay >= this.alertThresholds.severe) {
            return {
                type: 'severe_delay',
                severity: 'high',
                delay: delay,
                conditions: traffic.conditions,
                incidents: traffic.incidents
            };
        } else if (delay >= this.alertThresholds.major) {
            return {
                type: 'major_delay',
                severity: 'medium',
                delay: delay,
                conditions: traffic.conditions,
                incidents: traffic.incidents
            };
        } else if (delay >= this.alertThresholds.minor) {
            // Only send minor alerts during peak hours
            const hour = new Date().getHours();
            if ((hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20)) {
                return {
                    type: 'minor_delay',
                    severity: 'low',
                    delay: delay,
                    conditions: traffic.conditions,
                    incidents: traffic.incidents
                };
            }
        }
        
        return null;
    }

    /**
     * Check if we can send an alert (respecting cooldown)
     */
    canSendAlert() {
        if (!this.lastAlert) return true;
        
        const timeSinceLastAlert = Date.now() - this.lastAlert.timestamp.getTime();
        return timeSinceLastAlert > this.alertCooldown;
    }

    /**
     * Send traffic alert to shuttle groups
     */
    async sendTrafficAlert(alert) {
        try {
            const message = this.formatTrafficAlert(alert);
            
            // In a real implementation, you would send to specific groups
            // For now, we'll log the alert
            console.log('🚨 TRAFFIC ALERT:', message);
            
            // Example of how to send to WhatsApp groups:
            // const groups = ['shuttle-group-1@g.us', 'shuttle-group-2@g.us'];
            // for (const groupId of groups) {
            //     await this.bot.sendMessage(groupId, message);
            // }
            
        } catch (error) {
            console.error('Error sending traffic alert:', error);
        }
    }

    /**
     * Format traffic alert message
     */
    formatTrafficAlert(alert) {
        const time = new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            timeZone: 'Asia/Kolkata'
        });
        
        let emoji, title;
        
        switch (alert.severity) {
            case 'high':
                emoji = '🚨';
                title = 'SEVERE TRAFFIC ALERT';
                break;
            case 'medium':
                emoji = '⚠️';
                title = 'TRAFFIC DELAY ALERT';
                break;
            case 'low':
                emoji = '⏰';
                title = 'Traffic Update';
                break;
            default:
                emoji = '📢';
                title = 'Traffic Information';
        }
        
        let message = `${emoji} *${title}* ${emoji}\n`;
        message += `⏰ ${time} Update\n`;
        message += `🚦 ${alert.conditions.toUpperCase()} traffic detected on shuttle route\n`;
        message += `⏱️ Expected delay: *${alert.delay} minutes*\n`;
        
        if (alert.incidents && alert.incidents.length > 0) {
            message += `📢 ${alert.incidents[0]}\n`;
        }
        
        // Add recommendations based on severity
        if (alert.severity === 'high') {
            message += `\n💡 *Recommendations:*\n`;
            message += `• Consider alternative transportation\n`;
            message += `• Metro to Nallurhalli + auto\n`;
            message += `• Ola/Uber direct booking\n`;
            message += `• Work from home if possible\n`;
        } else if (alert.severity === 'medium') {
            message += `\n💡 Plan accordingly - allow extra ${alert.delay} minutes\n`;
        }
        
        message += `\nNext update in 15 minutes or when conditions change.`;
        
        return message;
    }

    /**
     * Get weather-based service alerts
     */
    async checkWeatherAlerts() {
        // Simulate weather checking (replace with actual weather API)
        const hour = new Date().getHours();
        const isRainySeason = new Date().getMonth() >= 5 && new Date().getMonth() <= 9; // Jun-Oct
        
        if (isRainySeason && Math.random() < 0.3) { // 30% chance of rain alert
            return {
                type: 'weather',
                severity: 'medium',
                message: `🌧️ *WEATHER ALERT* 🌧️\n⏰ ${new Date().toLocaleTimeString()}\n🌦️ Heavy rain expected in next 2 hours\n🚌 Shuttle service may be affected\n💡 Carry umbrella and allow extra time`
            };
        }
        
        return null;
    }

    /**
     * Send scheduled service updates
     */
    async sendScheduledUpdates() {
        const hour = new Date().getHours();
        
        // Morning peak hours update (8 AM)
        if (hour === 8) {
            const traffic = this.locationManager.getCurrentTraffic();
            const message = `🌅 *Good Morning!*\n\nCurrent traffic: ${traffic.conditions}\nExpected delays: ${traffic.delayMinutes} minutes\nHave a great commute! 🚌`;
            
            console.log('Morning update:', message);
            // Send to groups in real implementation
        }
        
        // Evening peak hours update (5 PM)
        if (hour === 17) {
            const traffic = this.locationManager.getCurrentTraffic();
            const message = `🌆 *Evening Commute Update*\n\nCurrent traffic: ${traffic.conditions}\nExpected delays: ${traffic.delayMinutes} minutes\nSafe travels home! 🏠`;
            
            console.log('Evening update:', message);
            // Send to groups in real implementation
        }
    }

    /**
     * Handle emergency situations
     */
    async handleEmergency(emergencyType, details) {
        const emergencyMessage = this.formatEmergencyAlert(emergencyType, details);
        
        console.log('🚨 EMERGENCY ALERT:', emergencyMessage);
        
        // In real implementation, send immediately to all groups with high priority
        // Override all user preferences and quiet hours
        
        return emergencyMessage;
    }

    /**
     * Format emergency alert
     */
    formatEmergencyAlert(type, details) {
        const time = new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            timeZone: 'Asia/Kolkata'
        });
        
        let message = `🚨 *EMERGENCY ALERT* 🚨\n`;
        message += `⏰ ${time}\n\n`;
        
        switch (type) {
            case 'service_suspended':
                message += `🛑 *SHUTTLE SERVICE SUSPENDED*\n`;
                message += `📢 ${details.reason}\n`;
                message += `⏰ Expected resumption: ${details.resumeTime || 'TBD'}\n`;
                message += `\n🚗 *Alternative Options:*\n`;
                message += `• Metro + Auto\n`;
                message += `• Ola/Uber\n`;
                message += `• Bus (BMTC Route 500D)\n`;
                break;
                
            case 'route_blocked':
                message += `🚧 *ROUTE BLOCKED*\n`;
                message += `📢 ${details.reason}\n`;
                message += `🛣️ Alternative route: ${details.alternativeRoute}\n`;
                message += `⏱️ Additional time: ${details.extraTime} minutes\n`;
                break;
                
            case 'vehicle_breakdown':
                message += `⚠️ *VEHICLE BREAKDOWN*\n`;
                message += `🚌 Shuttle: ${details.shuttleId}\n`;
                message += `📍 Location: ${details.location}\n`;
                message += `🔧 Replacement vehicle: ${details.replacement}\n`;
                break;
                
            default:
                message += `📢 ${details.message}\n`;
        }
        
        message += `\nPlease plan accordingly. Updates will follow.`;
        
        return message;
    }

    /**
     * Get monitoring statistics
     */
    getMonitoringStats() {
        return {
            isMonitoring: this.monitoringInterval !== null,
            lastAlert: this.lastAlert,
            alertThresholds: this.alertThresholds,
            alertCooldown: this.alertCooldown / 1000 / 60 // in minutes
        };
    }
}

module.exports = TrafficMonitor;