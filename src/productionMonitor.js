/**
 * Production Monitoring and Observability Setup
 * Azure Application Insights integration for WhatsApp Shuttle Bot
 */

import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

export default class ProductionMonitor {
    constructor() {
        this.serviceName = 'whatsapp-shuttle-bot';
        this.serviceVersion = process.env.npm_package_version || '1.0.0';
        this.environment = process.env.NODE_ENV || 'development';
        this.metrics = {
            activeUsers: 0,
            messagesProcessed: 0,
            errorCount: 0,
            avgResponseTime: 0,
            aiRequestCount: 0
        };
        this.alerts = [];
    }

    /**
     * Initialize monitoring and telemetry
     */
    async initialize() {
        try {
            // Initialize OpenTelemetry SDK
            const sdk = new NodeSDK({
                resource: new Resource({
                    [SemanticResourceAttributes.SERVICE_NAME]: this.serviceName,
                    [SemanticResourceAttributes.SERVICE_VERSION]: this.serviceVersion,
                    [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: this.environment,
                }),
                instrumentations: [getNodeAutoInstrumentations()],
            });

            sdk.start();

            // Setup custom metrics collection
            this.setupMetricsCollection();
            
            // Setup health checks
            this.setupHealthChecks();

            // Setup alerting
            this.setupAlerting();

            console.log('📊 Production monitoring initialized successfully');
            return { success: true, message: 'Monitoring active' };
        } catch (error) {
            console.error('❌ Failed to initialize monitoring:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Setup custom metrics collection
     */
    setupMetricsCollection() {
        // Collect metrics every 30 seconds
        setInterval(() => {
            this.collectSystemMetrics();
        }, 30000);

        // Collect business metrics every minute
        setInterval(() => {
            this.collectBusinessMetrics();
        }, 60000);
    }

    /**
     * Setup health check endpoints
     */
    setupHealthChecks() {
        // Express.js health check routes would be added here
        // This is a placeholder for the health check logic
        
        return {
            '/health': () => this.getHealthStatus(),
            '/ready': () => this.getReadinessStatus(),
            '/metrics': () => this.getMetrics()
        };
    }

    /**
     * Setup alerting rules
     */
    setupAlerting() {
        const alertRules = [
            {
                metric: 'errorRate',
                threshold: 0.05, // 5% error rate
                severity: 'critical',
                description: 'High error rate detected'
            },
            {
                metric: 'responseTime',
                threshold: 5000, // 5 seconds
                severity: 'warning',
                description: 'High response time detected'
            },
            {
                metric: 'activeUsers',
                threshold: 1000, // 1000 active users
                severity: 'info',
                description: 'High user activity'
            },
            {
                metric: 'memoryUsage',
                threshold: 0.8, // 80% memory usage
                severity: 'warning',
                description: 'High memory usage'
            }
        ];

        // Check alert rules every minute
        setInterval(() => {
            this.checkAlertRules(alertRules);
        }, 60000);
    }

    /**
     * Collect system metrics
     */
    collectSystemMetrics() {
        const memUsage = process.memoryUsage();
        const cpuUsage = process.cpuUsage();

        const systemMetrics = {
            timestamp: new Date().toISOString(),
            memory: {
                heapUsed: memUsage.heapUsed,
                heapTotal: memUsage.heapTotal,
                external: memUsage.external,
                rss: memUsage.rss
            },
            cpu: {
                user: cpuUsage.user,
                system: cpuUsage.system
            },
            uptime: process.uptime(),
            nodeVersion: process.version
        };

        // Send to Azure Application Insights
        this.sendMetricsToAzure('system', systemMetrics);
    }

    /**
     * Collect business metrics
     */
    collectBusinessMetrics() {
        const businessMetrics = {
            timestamp: new Date().toISOString(),
            activeUsers: this.metrics.activeUsers,
            messagesProcessed: this.metrics.messagesProcessed,
            errorCount: this.metrics.errorCount,
            avgResponseTime: this.metrics.avgResponseTime,
            aiRequestCount: this.metrics.aiRequestCount,
            errorRate: this.metrics.errorCount / Math.max(this.metrics.messagesProcessed, 1)
        };

        // Send to Azure Application Insights
        this.sendMetricsToAzure('business', businessMetrics);
    }

    /**
     * Send metrics to Azure Application Insights
     */
    sendMetricsToAzure(category, metrics) {
        // In a real implementation, this would use Azure Application Insights SDK
        // For now, we'll log the metrics
        console.log(`📈 [${category.toUpperCase()}] Metrics:`, JSON.stringify(metrics, null, 2));
        
        // Example of how to send to Azure Application Insights:
        // this.appInsights.trackMetric({ name: `${category}_metrics`, value: 1, properties: metrics });
    }

    /**
     * Track message processing
     */
    trackMessageProcessed(messageType, responseTime, success = true) {
        this.metrics.messagesProcessed++;
        
        if (!success) {
            this.metrics.errorCount++;
        }

        // Update average response time
        this.metrics.avgResponseTime = (
            (this.metrics.avgResponseTime * (this.metrics.messagesProcessed - 1)) + responseTime
        ) / this.metrics.messagesProcessed;

        // Track specific message types
        const eventData = {
            messageType,
            responseTime,
            success,
            timestamp: new Date().toISOString()
        };

        this.sendEventToAzure('message_processed', eventData);
    }

    /**
     * Track AI request
     */
    trackAIRequest(requestType, tokens, success = true) {
        this.metrics.aiRequestCount++;

        const eventData = {
            requestType,
            tokens,
            success,
            timestamp: new Date().toISOString()
        };

        this.sendEventToAzure('ai_request', eventData);
    }

    /**
     * Track user activity
     */
    trackUserActivity(userId, action) {
        const eventData = {
            userId: this.hashUserId(userId), // Hash for privacy
            action,
            timestamp: new Date().toISOString()
        };

        this.sendEventToAzure('user_activity', eventData);
    }

    /**
     * Send custom event to Azure Application Insights
     */
    sendEventToAzure(eventName, eventData) {
        console.log(`📊 [EVENT] ${eventName}:`, JSON.stringify(eventData, null, 2));
        
        // Example of how to send to Azure Application Insights:
        // this.appInsights.trackEvent({ name: eventName, properties: eventData });
    }

    /**
     * Check alert rules and trigger alerts
     */
    checkAlertRules(alertRules) {
        const currentMetrics = {
            errorRate: this.metrics.errorCount / Math.max(this.metrics.messagesProcessed, 1),
            responseTime: this.metrics.avgResponseTime,
            activeUsers: this.metrics.activeUsers,
            memoryUsage: process.memoryUsage().heapUsed / process.memoryUsage().heapTotal
        };

        for (const rule of alertRules) {
            const currentValue = currentMetrics[rule.metric];
            
            if (currentValue > rule.threshold) {
                this.triggerAlert(rule, currentValue);
            }
        }
    }

    /**
     * Trigger an alert
     */
    triggerAlert(rule, currentValue) {
        const alert = {
            id: `alert_${Date.now()}`,
            severity: rule.severity,
            metric: rule.metric,
            threshold: rule.threshold,
            currentValue,
            description: rule.description,
            timestamp: new Date().toISOString()
        };

        this.alerts.push(alert);
        
        // Keep only last 100 alerts
        if (this.alerts.length > 100) {
            this.alerts = this.alerts.slice(-100);
        }

        console.log(`🚨 [${rule.severity.toUpperCase()}] Alert triggered:`, alert);

        // Send alert to Azure Application Insights
        this.sendEventToAzure('alert_triggered', alert);

        // In production, you would also:
        // - Send to Slack/Teams
        // - Create Azure Monitor alert
        // - Send SMS/email notifications
    }

    /**
     * Get health status
     */
    getHealthStatus() {
        const memUsage = process.memoryUsage();
        const memoryUsagePercent = memUsage.heapUsed / memUsage.heapTotal;
        const errorRate = this.metrics.errorCount / Math.max(this.metrics.messagesProcessed, 1);

        const isHealthy = 
            memoryUsagePercent < 0.9 && 
            errorRate < 0.1 && 
            this.metrics.avgResponseTime < 10000;

        return {
            status: isHealthy ? 'healthy' : 'unhealthy',
            uptime: process.uptime(),
            memory: {
                used: memUsage.heapUsed,
                total: memUsage.heapTotal,
                percent: Math.round(memoryUsagePercent * 100)
            },
            metrics: this.metrics,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Get readiness status
     */
    getReadinessStatus() {
        // Check if all dependencies are ready
        return {
            status: 'ready',
            checks: {
                database: true, // Would check actual database connection
                azure_ai: true, // Would check Azure AI Foundry connection
                whatsapp: true  // Would check WhatsApp connection
            },
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Get current metrics
     */
    getMetrics() {
        return {
            ...this.metrics,
            systemMetrics: {
                memory: process.memoryUsage(),
                uptime: process.uptime(),
                nodeVersion: process.version
            },
            alerts: this.alerts.slice(-10), // Last 10 alerts
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Hash user ID for privacy
     */
    hashUserId(userId) {
        // Simple hash for privacy - in production use proper hashing
        return userId.split('').reduce((hash, char) => {
            return ((hash << 5) - hash + char.charCodeAt(0)) & 0xffffffff;
        }, 0).toString(16);
    }

    /**
     * Create monitoring dashboard data
     */
    getDashboardData() {
        const now = new Date();
        const lastHour = new Date(now - 60 * 60 * 1000);

        return {
            summary: {
                totalMessages: this.metrics.messagesProcessed,
                activeUsers: this.metrics.activeUsers,
                errorRate: this.metrics.errorCount / Math.max(this.metrics.messagesProcessed, 1),
                avgResponseTime: this.metrics.avgResponseTime
            },
            charts: {
                messageVolume: this.generateMockChartData('messages', lastHour, now),
                responseTime: this.generateMockChartData('response_time', lastHour, now),
                errorRate: this.generateMockChartData('error_rate', lastHour, now),
                userActivity: this.generateMockChartData('users', lastHour, now)
            },
            recentAlerts: this.alerts.slice(-5),
            systemHealth: this.getHealthStatus(),
            timestamp: now.toISOString()
        };
    }

    /**
     * Generate mock chart data for dashboard
     */
    generateMockChartData(type, startTime, endTime) {
        const data = [];
        const interval = 5 * 60 * 1000; // 5 minutes
        
        for (let time = startTime.getTime(); time <= endTime.getTime(); time += interval) {
            let value;
            switch (type) {
                case 'messages':
                    value = Math.floor(Math.random() * 50) + 10;
                    break;
                case 'response_time':
                    value = Math.floor(Math.random() * 2000) + 500;
                    break;
                case 'error_rate':
                    value = Math.random() * 0.05;
                    break;
                case 'users':
                    value = Math.floor(Math.random() * 100) + 20;
                    break;
                default:
                    value = Math.random() * 100;
            }
            
            data.push({
                timestamp: new Date(time).toISOString(),
                value
            });
        }
        
        return data;
    }
}