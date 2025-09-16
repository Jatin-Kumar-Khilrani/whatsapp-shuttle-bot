/**
 * Notification System - Proactive real-time alerts and updates
 * Implements comprehensive notification management for shuttle service
 */

class NotificationSystem {
    constructor(bot, locationManager, trafficMonitor, aiQueryProcessor) {
        this.bot = bot;
        this.locationManager = locationManager;
        this.trafficMonitor = trafficMonitor;
        this.aiQueryProcessor = aiQueryProcessor;
        
        // Notification configuration
        this.config = {
            alertCooldown: 15 * 60 * 1000, // 15 minutes between similar alerts
            quietHours: { start: 23, end: 6 }, // 11 PM to 6 AM
            maxAlertsPerHour: 4,
            emergencyOverride: true
        };
        
        // Alert categories and their priorities
        this.alertTypes = {
            emergency: { priority: 1, color: '🚨', always_send: true },
            service_disruption: { priority: 2, color: '⚠️', always_send: true },
            traffic_major: { priority: 3, color: '🚦', always_send: false },
            weather: { priority: 4, color: '🌧️', always_send: false },
            schedule_change: { priority: 5, color: '📅', always_send: false },
            traffic_minor: { priority: 6, color: '⏰', always_send: false },
            maintenance: { priority: 7, color: '🔧', always_send: false },
            info: { priority: 8, color: 'ℹ️', always_send: false }
        };
        
        // Subscriber groups (in production, this would be a database)
        this.subscribers = new Map();
        this.groupSubscribers = new Set(); // WhatsApp group IDs
        
        // Alert history for tracking and avoiding duplicates
        this.alertHistory = [];
        this.lastAlerts = new Map(); // Track last alert by type
        
        // Monitoring intervals
        this.monitoringIntervals = new Map();
        
        console.log('📢 Notification System initialized');
    }

    /**
     * Start the notification system with all monitoring services
     */
    startNotificationSystem() {
        console.log('🚀 Starting comprehensive notification system...');
        
        // Start traffic monitoring
        this.startTrafficMonitoring();
        
        // Start schedule monitoring
        this.startScheduleMonitoring();
        
        // Start weather monitoring
        this.startWeatherMonitoring();
        
        // Start service status monitoring
        this.startServiceMonitoring();
        
        // Start daily digest scheduling
        this.startDailyDigest();
        
        console.log('✅ All notification services started');
    }

    /**
     * Enhanced traffic monitoring with smart alerting
     */
    startTrafficMonitoring() {
        const interval = setInterval(async () => {
            try {
                await this.checkTrafficConditions();
            } catch (error) {
                console.error('Error in traffic monitoring:', error);
            }
        }, 5 * 60 * 1000); // Check every 5 minutes
        
        this.monitoringIntervals.set('traffic', interval);
        console.log('🚦 Traffic monitoring started');
    }

    async checkTrafficConditions() {
        await this.locationManager.updateTrafficConditions();
        const traffic = this.locationManager.getCurrentTraffic();
        
        const alertLevel = this.determineTrafficAlertLevel(traffic);
        
        if (alertLevel && this.shouldSendAlert('traffic_' + alertLevel, traffic)) {
            const alert = this.createTrafficAlert(traffic, alertLevel);
            await this.broadcastAlert(alert);
        }
    }

    determineTrafficAlertLevel(traffic) {
        if (traffic.delayMinutes >= 20) return 'major';
        if (traffic.delayMinutes >= 10) return 'minor';
        return null;
    }

    createTrafficAlert(traffic, level) {
        const severity = level === 'major' ? 'high' : 'medium';
        const alertType = `traffic_${level}`;
        const typeConfig = this.alertTypes[alertType];
        
        const time = new Date().toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            timeZone: 'Asia/Kolkata'
        });
        
        let message = `${typeConfig.color} *SHUTTLE ALERT* ${typeConfig.color}\n`;
        message += `⏰ ${time} Update\n`;
        message += `🚦 ${traffic.conditions.toUpperCase()} traffic detected on shuttle route\n`;
        message += `⏱️ Expected delay: *${traffic.delayMinutes} minutes*\n`;
        
        if (traffic.incidents && traffic.incidents.length > 0) {
            message += `📢 ${traffic.incidents[0]}\n`;
        }
        
        // Add next shuttle timing with delay
        message += `\n🚍 *Next departures (adjusted):*\n`;
        message += `• 8:30 AM → 8:${30 + traffic.delayMinutes} AM\n`;
        message += `• 9:00 AM → 9:${Math.min(traffic.delayMinutes, 59)} AM\n`;
        
        if (level === 'major') {
            message += `\n💡 *Alternatives:*\n`;
            message += `• Metro to Nallurhalli + auto\n`;
            message += `• Ola/Uber direct booking\n`;
            message += `• Consider working from home\n`;
        }
        
        message += `\nNext update in 15 minutes or when conditions change.`;
        
        return {
            type: alertType,
            severity: severity,
            message: message,
            timestamp: new Date(),
            metadata: { delayMinutes: traffic.delayMinutes, conditions: traffic.conditions }
        };
    }

    /**
     * Schedule monitoring for service changes
     */
    startScheduleMonitoring() {
        const interval = setInterval(async () => {
            await this.checkScheduleChanges();
        }, 30 * 60 * 1000); // Check every 30 minutes
        
        this.monitoringIntervals.set('schedule', interval);
        console.log('📅 Schedule monitoring started');
    }

    async checkScheduleChanges() {
        // Simulate schedule change detection (in production, integrate with fleet management)
        const hour = new Date().getHours();
        
        // Simulate special service announcements
        if (hour === 7 && Math.random() < 0.1) { // 10% chance at 7 AM
            const alert = {
                type: 'schedule_change',
                severity: 'medium',
                message: `📅 *SCHEDULE UPDATE* 📅\n\n⏰ ${new Date().toLocaleTimeString()}\n🚌 Additional shuttle service added today\n⭐ Extra departure at 6:30 AM due to high demand\n\nRegular schedule continues as normal.`,
                timestamp: new Date(),
                metadata: { changeType: 'additional_service' }
            };
            
            await this.broadcastAlert(alert);
        }
    }

    /**
     * Weather monitoring and alerts
     */
    startWeatherMonitoring() {
        const interval = setInterval(async () => {
            await this.checkWeatherConditions();
        }, 60 * 60 * 1000); // Check every hour
        
        this.monitoringIntervals.set('weather', interval);
        console.log('🌧️ Weather monitoring started');
    }

    async checkWeatherConditions() {
        // Simulate weather API integration
        const hour = new Date().getHours();
        const month = new Date().getMonth();
        const isRainySeason = month >= 5 && month <= 9; // June to October
        
        if (isRainySeason && Math.random() < 0.2) { // 20% chance during rainy season
            const alert = {
                type: 'weather',
                severity: 'medium',
                message: `🌧️ *WEATHER ALERT* 🌧️\n\n⏰ ${new Date().toLocaleTimeString()}\n🌦️ Heavy rain expected in next 2 hours\n🚌 Shuttle service may experience delays\n\n💡 *Recommendations:*\n• Carry umbrella\n• Allow extra 15 minutes\n• Check real-time updates\n\nStay safe! 🌂`,
                timestamp: new Date(),
                metadata: { weatherType: 'heavy_rain' }
            };
            
            if (this.shouldSendAlert('weather', alert.metadata)) {
                await this.broadcastAlert(alert);
            }
        }
    }

    /**
     * Service status monitoring
     */
    startServiceMonitoring() {
        const interval = setInterval(async () => {
            await this.checkServiceStatus();
        }, 10 * 60 * 1000); // Check every 10 minutes
        
        this.monitoringIntervals.set('service', interval);
        console.log('🔧 Service monitoring started');
    }

    async checkServiceStatus() {
        // Simulate service disruption detection
        if (Math.random() < 0.01) { // 1% chance of service issue
            const disruptionTypes = [
                {
                    type: 'breakdown',
                    message: `⚠️ *SERVICE DISRUPTION* ⚠️\n\n⏰ ${new Date().toLocaleTimeString()}\n🚌 Vehicle breakdown reported\n📍 Near Nallurhalli Metro station\n🔧 Replacement shuttle dispatched\n⏱️ Expected service resumption: 30 minutes\n\n💡 *Alternative:* Metro + auto recommended`
                },
                {
                    type: 'road_closure',
                    message: `🚧 *ROUTE ALERT* 🚧\n\n⏰ ${new Date().toLocaleTimeString()}\n🛣️ Temporary road closure on main route\n📍 Between TTMC and Nallurhalli\n🔄 Using alternative route\n⏱️ Additional 10-15 minutes expected\n\nService continues with delays.`
                }
            ];
            
            const disruption = disruptionTypes[Math.floor(Math.random() * disruptionTypes.length)];
            
            const alert = {
                type: 'service_disruption',
                severity: 'high',
                message: disruption.message,
                timestamp: new Date(),
                metadata: { disruptionType: disruption.type }
            };
            
            await this.broadcastAlert(alert);
        }
    }

    /**
     * Daily digest notifications
     */
    startDailyDigest() {
        const interval = setInterval(async () => {
            const hour = new Date().getHours();
            
            // Morning digest at 7 AM
            if (hour === 7) {
                await this.sendMorningDigest();
            }
            
            // Evening summary at 6 PM
            if (hour === 18) {
                await this.sendEveningDigest();
            }
        }, 60 * 60 * 1000); // Check every hour
        
        this.monitoringIntervals.set('digest', interval);
        console.log('📊 Daily digest scheduling started');
    }

    async sendMorningDigest() {
        const traffic = this.locationManager.getCurrentTraffic();
        const currentTime = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' });
        
        const digest = `🌅 *Good Morning! Daily Shuttle Update*\n\n` +
                      `⏰ Current time: ${currentTime}\n` +
                      `🚦 Traffic conditions: ${traffic.conditions.toUpperCase()}\n` +
                      `⏱️ Expected delays: ${traffic.delayMinutes} minutes\n\n` +
                      `🚌 *Today's Service:*\n` +
                      `• First shuttle: 7:00 AM\n` +
                      `• Peak frequency: Every 30 minutes\n` +
                      `• Last shuttle: 11:00 PM\n\n` +
                      `💡 *Today's Tip:* ${this.getDailyTip()}\n\n` +
                      `Have a great commute! 🚌`;
        
        await this.broadcastNotification(digest, 'info');
    }

    async sendEveningDigest() {
        const alertCount = this.getTodayAlertCount();
        
        const digest = `🌆 *Evening Shuttle Summary*\n\n` +
                      `📊 *Today's Service Performance:*\n` +
                      `• Total alerts sent: ${alertCount}\n` +
                      `• Current traffic: ${this.locationManager.getCurrentTraffic().conditions}\n` +
                      `• Service status: Normal operations\n\n` +
                      `🚌 *Evening Schedule:*\n` +
                      `• Frequency: Every 30 minutes until 8 PM\n` +
                      `• Then every 45 minutes until 11 PM\n\n` +
                      `Safe travels home! 🏠`;
        
        await this.broadcastNotification(digest, 'info');
    }

    getDailyTip() {
        const tips = [
            "Share your location for personalized directions",
            "Check traffic updates before leaving",
            "Follow us for real-time alerts",
            "Use /next for instant departure times",
            "Peak hours: 7-10 AM and 5-8 PM"
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    }

    /**
     * Intelligent alert filtering and rate limiting
     */
    shouldSendAlert(alertType, metadata) {
        // Check if we're in quiet hours
        if (this.isQuietHours() && !this.alertTypes[alertType]?.always_send) {
            console.log(`Skipping ${alertType} alert due to quiet hours`);
            return false;
        }
        
        // Check cooldown period
        const lastAlert = this.lastAlerts.get(alertType);
        if (lastAlert && (Date.now() - lastAlert.timestamp) < this.config.alertCooldown) {
            console.log(`Skipping ${alertType} alert due to cooldown`);
            return false;
        }
        
        // Check rate limiting
        if (this.getRecentAlertCount() >= this.config.maxAlertsPerHour) {
            console.log(`Skipping ${alertType} alert due to rate limiting`);
            return false;
        }
        
        return true;
    }

    isQuietHours() {
        const hour = new Date().getHours();
        return hour >= this.config.quietHours.start || hour < this.config.quietHours.end;
    }

    getRecentAlertCount() {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        return this.alertHistory.filter(alert => alert.timestamp > oneHourAgo).length;
    }

    getTodayAlertCount() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return this.alertHistory.filter(alert => alert.timestamp >= today).length;
    }

    /**
     * Broadcast alert to all subscribers
     */
    async broadcastAlert(alert) {
        try {
            console.log(`📢 Broadcasting ${alert.type} alert: ${alert.message.substring(0, 50)}...`);
            
            // Record alert in history
            this.alertHistory.push(alert);
            this.lastAlerts.set(alert.type, alert);
            
            // Clean old history (keep last 100 alerts)
            if (this.alertHistory.length > 100) {
                this.alertHistory = this.alertHistory.slice(-100);
            }
            
            // Broadcast to all group subscribers
            for (const groupId of this.groupSubscribers) {
                try {
                    await this.bot.socket.sendMessage(groupId, { text: alert.message });
                    console.log(`✅ Alert sent to group ${groupId}`);
                } catch (error) {
                    console.error(`❌ Failed to send alert to group ${groupId}:`, error);
                }
            }
            
            // Log alert statistics
            this.logAlertStats(alert);
            
        } catch (error) {
            console.error('Error broadcasting alert:', error);
        }
    }

    async broadcastNotification(message, type = 'info') {
        const notification = {
            type: type,
            severity: 'low',
            message: message,
            timestamp: new Date(),
            metadata: { isDigest: true }
        };
        
        await this.broadcastAlert(notification);
    }

    /**
     * Subscriber management
     */
    subscribeGroup(groupId, preferences = {}) {
        this.groupSubscribers.add(groupId);
        console.log(`📝 Group ${groupId} subscribed to notifications`);
        
        // Store preferences (in production, use database)
        if (Object.keys(preferences).length > 0) {
            this.subscribers.set(groupId, preferences);
        }
    }

    unsubscribeGroup(groupId) {
        this.groupSubscribers.delete(groupId);
        this.subscribers.delete(groupId);
        console.log(`📝 Group ${groupId} unsubscribed from notifications`);
    }

    /**
     * Emergency alert system
     */
    async sendEmergencyAlert(emergencyType, details) {
        const alert = {
            type: 'emergency',
            severity: 'critical',
            message: this.formatEmergencyAlert(emergencyType, details),
            timestamp: new Date(),
            metadata: { emergencyType, ...details }
        };
        
        // Emergency alerts override all restrictions
        console.log('🚨 EMERGENCY ALERT - OVERRIDING ALL RESTRICTIONS');
        
        await this.broadcastAlert(alert);
        
        return alert;
    }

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
                message += `\n🚗 *Immediate Alternatives:*\n`;
                message += `• Metro + Auto (fastest)\n`;
                message += `• Ola/Uber direct\n`;
                message += `• BMTC Bus Route 500D\n`;
                break;
                
            case 'route_blocked':
                message += `🚧 *MAJOR ROUTE DISRUPTION*\n`;
                message += `📢 ${details.reason}\n`;
                message += `🛣️ Alternative route: ${details.alternativeRoute}\n`;
                message += `⏱️ Additional time: ${details.extraTime} minutes\n`;
                break;
                
            default:
                message += `📢 ${details.message}\n`;
        }
        
        message += `\n*This is an emergency alert. Updates will follow.*`;
        
        return message;
    }

    /**
     * Analytics and reporting
     */
    logAlertStats(alert) {
        console.log(`📊 Alert Stats: Type=${alert.type}, Severity=${alert.severity}, Subscribers=${this.groupSubscribers.size}`);
    }

    getNotificationStats() {
        return {
            totalAlerts: this.alertHistory.length,
            todayAlerts: this.getTodayAlertCount(),
            recentAlerts: this.getRecentAlertCount(),
            subscribers: this.groupSubscribers.size,
            alertTypes: Object.keys(this.alertTypes),
            isActive: this.monitoringIntervals.size > 0
        };
    }

    /**
     * Stop all monitoring services
     */
    stopNotificationSystem() {
        for (const [service, interval] of this.monitoringIntervals) {
            clearInterval(interval);
            console.log(`🛑 Stopped ${service} monitoring`);
        }
        
        this.monitoringIntervals.clear();
        console.log('📢 Notification system stopped');
    }
}

module.exports = NotificationSystem;