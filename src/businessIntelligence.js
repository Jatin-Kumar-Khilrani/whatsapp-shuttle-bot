/**
 * Business Intelligence & Analytics System
 * Advanced analytics, reporting, and insights for shuttle service optimization
 */

import fs from 'fs/promises';

class BusinessIntelligenceSystem {
    constructor(databaseConnection) {
        this.db = databaseConnection;
        this.analyticsConfig = {
            reportingPeriods: ['daily', 'weekly', 'monthly', 'quarterly'],
            kpiTargets: {
                ridership: 500, // daily target
                satisfaction: 4.5, // out of 5
                onTimePerformance: 85, // percentage
                costPerRide: 25, // rupees
                fleetUtilization: 75 // percentage
            },
            alertThresholds: {
                ridership: { min: 300, max: 1000 },
                satisfaction: { min: 3.5, max: 5.0 },
                onTimePerformance: { min: 70, max: 100 },
                costPerRide: { min: 15, max: 40 }
            }
        };
        
        // Analytics data storage
        this.metrics = new Map();
        this.reports = new Map();
        this.insights = [];
        this.predictions = new Map();
        
        // Data collectors
        this.dataCollectors = {
            ridership: this.collectRidershipData.bind(this),
            performance: this.collectPerformanceData.bind(this),
            financial: this.collectFinancialData.bind(this),
            operational: this.collectOperationalData.bind(this),
            satisfaction: this.collectSatisfactionData.bind(this)
        };
        
        console.log('📊 Business Intelligence System initialized');
        this.initializeAnalytics();
    }

    async initializeAnalytics() {
        // Set up automated data collection
        setInterval(() => this.collectRealTimeMetrics(), 300000); // Every 5 minutes
        setInterval(() => this.generateHourlyReport(), 3600000); // Every hour
        setInterval(() => this.runPredictiveAnalysis(), 7200000); // Every 2 hours
        setInterval(() => this.checkKPIAlerts(), 900000); // Every 15 minutes
        
        // Generate initial baseline
        await this.generateBaselineMetrics();
        
        console.log('📈 Analytics automation started');
    }

    // === CORE ANALYTICS ===

    async collectRealTimeMetrics() {
        try {
            const timestamp = new Date();
            const metrics = {
                timestamp: timestamp,
                ridership: await this.calculateCurrentRidership(),
                shuttleStatus: await this.getShuttleStatus(),
                routePerformance: await this.analyzeRoutePerformance(),
                customerSentiment: await this.analyzeSentiment(),
                operationalMetrics: await this.getOperationalMetrics()
            };
            
            // Store metrics
            const metricsKey = `${timestamp.toISOString().split('T')[0]}-${timestamp.getHours()}`;
            this.metrics.set(metricsKey, metrics);
            
            // Check for anomalies
            await this.detectAnomalies(metrics);
            
            return metrics;
            
        } catch (error) {
            console.error('Metrics collection failed:', error);
            return null;
        }
    }

    async calculateCurrentRidership() {
        // Simulate ridership calculation
        const currentHour = new Date().getHours();
        const baseRidership = this.getPeakHourMultiplier(currentHour) * 50;
        
        return {
            current: Math.floor(baseRidership + (Math.random() * 20 - 10)),
            peakHour: this.isPeakHour(currentHour),
            trend: this.calculateRidershipTrend(),
            capacity: 400, // total capacity across fleet
            utilization: Math.min((baseRidership / 400) * 100, 100)
        };
    }

    getPeakHourMultiplier(hour) {
        // Morning peak: 7-10 AM
        if (hour >= 7 && hour <= 10) return 1.8;
        // Evening peak: 6-9 PM
        if (hour >= 18 && hour <= 21) return 2.0;
        // Regular hours
        if (hour >= 6 && hour <= 22) return 1.0;
        // Off hours
        return 0.2;
    }

    isPeakHour(hour) {
        return (hour >= 7 && hour <= 10) || (hour >= 18 && hour <= 21);
    }

    calculateRidershipTrend() {
        // Simple trend calculation based on last few data points
        const recentMetrics = Array.from(this.metrics.values()).slice(-5);
        if (recentMetrics.length < 2) return 'stable';
        
        const recent = recentMetrics[recentMetrics.length - 1]?.ridership?.current || 0;
        const previous = recentMetrics[recentMetrics.length - 2]?.ridership?.current || 0;
        
        const change = ((recent - previous) / previous) * 100;
        
        if (change > 5) return 'increasing';
        if (change < -5) return 'decreasing';
        return 'stable';
    }

    async getShuttleStatus() {
        // Simulate shuttle fleet status
        return {
            totalShuttles: 8,
            activeShuttles: Math.floor(6 + Math.random() * 2),
            onTimePerformance: Math.floor(80 + Math.random() * 15),
            averageDelay: Math.floor(Math.random() * 10),
            maintenanceQueue: Math.floor(Math.random() * 3),
            fuelEfficiency: 12.5 + (Math.random() * 2 - 1) // km/l
        };
    }

    async analyzeRoutePerformance() {
        return {
            mainRoute: {
                onTimePerformance: Math.floor(80 + Math.random() * 15),
                averageJourneyTime: 35 + Math.floor(Math.random() * 10),
                ridership: Math.floor(300 + Math.random() * 100),
                satisfaction: 4.2 + (Math.random() * 0.6 - 0.3)
            },
            alternateRoute: {
                onTimePerformance: Math.floor(75 + Math.random() * 20),
                averageJourneyTime: 40 + Math.floor(Math.random() * 10),
                ridership: Math.floor(150 + Math.random() * 50),
                satisfaction: 4.0 + (Math.random() * 0.8 - 0.4)
            }
        };
    }

    async analyzeSentiment() {
        // Simulate sentiment analysis from user feedback
        const sentiments = ['positive', 'neutral', 'negative'];
        const weights = [0.6, 0.3, 0.1]; // Most feedback is positive
        
        return {
            overall: this.weightedRandomChoice(sentiments, weights),
            score: 4.1 + (Math.random() * 0.8 - 0.4),
            totalFeedback: Math.floor(50 + Math.random() * 30),
            themes: [
                { theme: 'punctuality', sentiment: 'positive', mentions: 25 },
                { theme: 'comfort', sentiment: 'positive', mentions: 18 },
                { theme: 'pricing', sentiment: 'neutral', mentions: 12 },
                { theme: 'frequency', sentiment: 'negative', mentions: 8 }
            ]
        };
    }

    weightedRandomChoice(items, weights) {
        const random = Math.random();
        let sum = 0;
        
        for (let i = 0; i < items.length; i++) {
            sum += weights[i];
            if (random <= sum) return items[i];
        }
        
        return items[items.length - 1];
    }

    async getOperationalMetrics() {
        return {
            totalDistance: Math.floor(800 + Math.random() * 200), // km per day
            fuelConsumption: Math.floor(65 + Math.random() * 15), // liters per day
            maintenanceCost: Math.floor(2000 + Math.random() * 1000), // rupees per day
            driverHours: Math.floor(96 + Math.random() * 16), // total driver hours
            breakdowns: Math.floor(Math.random() * 2), // daily breakdowns
            emergencyResponses: Math.floor(Math.random() * 3)
        };
    }

    // === PREDICTIVE ANALYTICS ===

    async runPredictiveAnalysis() {
        try {
            const predictions = {
                ridership: await this.predictRidership(),
                maintenance: await this.predictMaintenance(),
                demand: await this.predictDemand(),
                costs: await this.predictCosts()
            };
            
            this.predictions.set(new Date().toISOString().split('T')[0], predictions);
            
            // Generate actionable insights
            await this.generateInsights(predictions);
            
            console.log('🔮 Predictive analysis completed');
            return predictions;
            
        } catch (error) {
            console.error('Predictive analysis failed:', error);
            return null;
        }
    }

    async predictRidership() {
        // Simple prediction based on historical trends
        const historicalData = Array.from(this.metrics.values()).slice(-24); // Last 24 hours
        const avgRidership = historicalData.reduce((sum, metric) => 
            sum + (metric.ridership?.current || 0), 0) / historicalData.length;
        
        return {
            nextHour: Math.floor(avgRidership * this.getPeakHourMultiplier(new Date().getHours() + 1)),
            nextDay: Math.floor(avgRidership * 16), // 16 operational hours
            nextWeek: Math.floor(avgRidership * 16 * 6), // 6 working days
            confidence: 0.75,
            factors: [
                'Historical patterns',
                'Day of week',
                'Weather forecast',
                'Special events'
            ]
        };
    }

    async predictMaintenance() {
        return {
            urgentMaintenance: Math.floor(Math.random() * 2),
            scheduledMaintenance: Math.floor(1 + Math.random() * 2),
            costEstimate: Math.floor(5000 + Math.random() * 10000),
            downtime: Math.floor(4 + Math.random() * 8), // hours
            riskFactors: [
                'Vehicle age',
                'Mileage accumulation',
                'Weather conditions',
                'Route conditions'
            ]
        };
    }

    async predictDemand() {
        const currentHour = new Date().getHours();
        const nextPeakMultiplier = this.getPeakHourMultiplier((currentHour + 2) % 24);
        
        return {
            peakHours: {
                morning: { time: '8:30 AM', expectedRidership: 120 },
                evening: { time: '7:00 PM', expectedRidership: 140 }
            },
            highDemandRoutes: [
                { route: 'Main Route', demand: 'high', capacity: '85%' },
                { route: 'Alternate Route', demand: 'medium', capacity: '60%' }
            ],
            recommendedActions: [
                nextPeakMultiplier > 1.5 ? 'Deploy additional shuttles' : 'Normal operations',
                'Monitor queue at popular stops',
                'Prepare alternative transport contacts'
            ]
        };
    }

    async predictCosts() {
        return {
            dailyCost: Math.floor(8000 + Math.random() * 2000),
            monthlyCost: Math.floor(240000 + Math.random() * 60000),
            costPerRide: Math.floor(20 + Math.random() * 10),
            breakdown: {
                fuel: '35%',
                maintenance: '25%',
                salaries: '30%',
                insurance: '10%'
            },
            optimization: [
                'Route efficiency improvements could save ₹500/day',
                'Predictive maintenance could reduce costs by 15%',
                'Demand-based scheduling could improve utilization by 20%'
            ]
        };
    }

    // === REPORTING ===

    async generateReport(period = 'daily', customFilters = {}) {
        try {
            const reportData = await this.gatherReportData(period, customFilters);
            const analysis = await this.analyzeReportData(reportData);
            const recommendations = await this.generateRecommendations(analysis);
            
            const report = {
                id: `RPT-${Date.now()}`,
                period: period,
                generatedAt: new Date(),
                filters: customFilters,
                summary: analysis.summary,
                metrics: analysis.metrics,
                trends: analysis.trends,
                insights: analysis.insights,
                recommendations: recommendations,
                charts: this.generateChartData(reportData),
                kpiStatus: this.evaluateKPIs(analysis.metrics)
            };
            
            // Store report
            this.reports.set(report.id, report);
            
            console.log(`📋 ${period} report generated: ${report.id}`);
            return report;
            
        } catch (error) {
            console.error('Report generation failed:', error);
            return null;
        }
    }

    async gatherReportData(period, filters) {
        // Simulate gathering data for the specified period
        const endDate = new Date();
        let startDate = new Date();
        
        switch (period) {
            case 'daily':
                startDate.setDate(endDate.getDate() - 1);
                break;
            case 'weekly':
                startDate.setDate(endDate.getDate() - 7);
                break;
            case 'monthly':
                startDate.setMonth(endDate.getMonth() - 1);
                break;
            case 'quarterly':
                startDate.setMonth(endDate.getMonth() - 3);
                break;
        }
        
        return {
            period: { start: startDate, end: endDate },
            ridership: this.generateRidershipData(period),
            performance: this.generatePerformanceData(period),
            financial: this.generateFinancialData(period),
            operational: this.generateOperationalData(period),
            satisfaction: this.generateSatisfactionData(period)
        };
    }

    generateRidershipData(period) {
        const baseRidership = period === 'daily' ? 450 : period === 'weekly' ? 2700 : 11000;
        return {
            total: Math.floor(baseRidership + (Math.random() * 100 - 50)),
            average: Math.floor(baseRidership / (period === 'daily' ? 1 : period === 'weekly' ? 7 : 30)),
            peak: Math.floor(baseRidership * 1.3),
            growth: Math.floor((Math.random() * 20) - 10) // -10% to +10%
        };
    }

    generatePerformanceData(period) {
        return {
            onTimePerformance: Math.floor(80 + Math.random() * 15),
            averageDelay: Math.floor(3 + Math.random() * 7),
            completedTrips: Math.floor(200 + Math.random() * 50),
            cancelledTrips: Math.floor(Math.random() * 10),
            fleetUtilization: Math.floor(70 + Math.random() * 20)
        };
    }

    generateFinancialData(period) {
        const multiplier = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
        return {
            revenue: Math.floor(12000 * multiplier + (Math.random() * 2000 - 1000)),
            costs: Math.floor(8000 * multiplier + (Math.random() * 1500 - 750)),
            profit: 0, // Will be calculated
            costPerRide: Math.floor(18 + Math.random() * 8),
            revenuePerRide: Math.floor(25 + Math.random() * 5)
        };
    }

    generateOperationalData(period) {
        const multiplier = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
        return {
            totalDistance: Math.floor(1000 * multiplier),
            fuelConsumption: Math.floor(80 * multiplier),
            maintenanceEvents: Math.floor(2 * multiplier),
            emergencyResponses: Math.floor(1 * multiplier),
            driverHours: Math.floor(96 * multiplier)
        };
    }

    generateSatisfactionData(period) {
        return {
            averageRating: 4.2 + (Math.random() * 0.6 - 0.3),
            totalFeedback: Math.floor(100 + Math.random() * 50),
            npsScore: Math.floor(65 + Math.random() * 20),
            complaintRate: Math.floor(2 + Math.random() * 5)
        };
    }

    async analyzeReportData(data) {
        // Calculate profit
        data.financial.profit = data.financial.revenue - data.financial.costs;
        
        return {
            summary: {
                totalRidership: data.ridership.total,
                totalRevenue: data.financial.revenue,
                profitMargin: ((data.financial.profit / data.financial.revenue) * 100).toFixed(1),
                customerSatisfaction: data.satisfaction.averageRating.toFixed(1),
                onTimePerformance: data.performance.onTimePerformance
            },
            metrics: {
                ridership: data.ridership,
                performance: data.performance,
                financial: data.financial,
                operational: data.operational,
                satisfaction: data.satisfaction
            },
            trends: this.calculateTrends(data),
            insights: this.extractInsights(data)
        };
    }

    calculateTrends(data) {
        return {
            ridership: data.ridership.growth > 0 ? 'increasing' : data.ridership.growth < 0 ? 'decreasing' : 'stable',
            revenue: data.financial.profit > 0 ? 'profitable' : 'loss',
            satisfaction: data.satisfaction.averageRating > 4.0 ? 'positive' : 'needs improvement',
            performance: data.performance.onTimePerformance > 85 ? 'excellent' : 'needs improvement'
        };
    }

    extractInsights(data) {
        const insights = [];
        
        if (data.ridership.growth > 10) {
            insights.push('Ridership showing strong growth - consider capacity expansion');
        }
        
        if (data.performance.onTimePerformance < 80) {
            insights.push('On-time performance below target - review route timing');
        }
        
        if (data.satisfaction.averageRating < 4.0) {
            insights.push('Customer satisfaction declining - investigate feedback themes');
        }
        
        if (data.financial.costPerRide > 25) {
            insights.push('Cost per ride above target - optimize operational efficiency');
        }
        
        return insights;
    }

    generateChartData(data) {
        return {
            ridershipChart: {
                type: 'line',
                data: this.generateTimeSeriesData('ridership', data.period),
                title: 'Ridership Trends'
            },
            revenueChart: {
                type: 'bar',
                data: this.generateRevenueBreakdown(data.financial),
                title: 'Revenue vs Costs'
            },
            performanceChart: {
                type: 'gauge',
                data: { value: data.performance.onTimePerformance, max: 100 },
                title: 'On-Time Performance'
            },
            satisfactionChart: {
                type: 'donut',
                data: this.generateSatisfactionBreakdown(data.satisfaction),
                title: 'Customer Satisfaction'
            }
        };
    }

    generateTimeSeriesData(metric, period) {
        // Generate sample time series data
        const dataPoints = [];
        const days = period.period === 'daily' ? 1 : period.period === 'weekly' ? 7 : 30;
        
        for (let i = 0; i < days; i++) {
            dataPoints.push({
                date: new Date(period.start.getTime() + i * 24 * 60 * 60 * 1000),
                value: Math.floor(400 + Math.random() * 200)
            });
        }
        
        return dataPoints;
    }

    generateRevenueBreakdown(financial) {
        return [
            { category: 'Revenue', value: financial.revenue },
            { category: 'Costs', value: financial.costs },
            { category: 'Profit', value: financial.profit }
        ];
    }

    generateSatisfactionBreakdown(satisfaction) {
        return [
            { category: '5 Stars', value: 40 },
            { category: '4 Stars', value: 35 },
            { category: '3 Stars', value: 20 },
            { category: '2 Stars', value: 3 },
            { category: '1 Star', value: 2 }
        ];
    }

    evaluateKPIs(metrics) {
        const kpis = {};
        
        // Ridership KPI
        kpis.ridership = {
            actual: metrics.ridership.total,
            target: this.analyticsConfig.kpiTargets.ridership,
            status: metrics.ridership.total >= this.analyticsConfig.kpiTargets.ridership ? 'met' : 'missed',
            variance: ((metrics.ridership.total - this.analyticsConfig.kpiTargets.ridership) / this.analyticsConfig.kpiTargets.ridership * 100).toFixed(1)
        };
        
        // Satisfaction KPI
        kpis.satisfaction = {
            actual: metrics.satisfaction.averageRating,
            target: this.analyticsConfig.kpiTargets.satisfaction,
            status: metrics.satisfaction.averageRating >= this.analyticsConfig.kpiTargets.satisfaction ? 'met' : 'missed',
            variance: ((metrics.satisfaction.averageRating - this.analyticsConfig.kpiTargets.satisfaction) / this.analyticsConfig.kpiTargets.satisfaction * 100).toFixed(1)
        };
        
        // Performance KPI
        kpis.onTimePerformance = {
            actual: metrics.performance.onTimePerformance,
            target: this.analyticsConfig.kpiTargets.onTimePerformance,
            status: metrics.performance.onTimePerformance >= this.analyticsConfig.kpiTargets.onTimePerformance ? 'met' : 'missed',
            variance: ((metrics.performance.onTimePerformance - this.analyticsConfig.kpiTargets.onTimePerformance) / this.analyticsConfig.kpiTargets.onTimePerformance * 100).toFixed(1)
        };
        
        return kpis;
    }

    // === INSIGHTS & RECOMMENDATIONS ===

    async generateRecommendations(analysis) {
        const recommendations = [];
        
        // Ridership recommendations
        if (analysis.metrics.ridership.growth < 0) {
            recommendations.push({
                category: 'ridership',
                priority: 'high',
                title: 'Reverse Ridership Decline',
                description: 'Implement promotional campaigns and review service quality',
                expectedImpact: 'Increase ridership by 15-20%',
                timeline: '4-6 weeks'
            });
        }
        
        // Performance recommendations
        if (analysis.metrics.performance.onTimePerformance < 85) {
            recommendations.push({
                category: 'performance',
                priority: 'high',
                title: 'Improve On-Time Performance',
                description: 'Optimize routes and adjust schedules based on traffic patterns',
                expectedImpact: 'Improve OTP to 90%+',
                timeline: '2-3 weeks'
            });
        }
        
        // Financial recommendations
        if (analysis.metrics.financial.profit < 0) {
            recommendations.push({
                category: 'financial',
                priority: 'critical',
                title: 'Address Financial Losses',
                description: 'Review pricing strategy and optimize operational costs',
                expectedImpact: 'Achieve break-even within 6 weeks',
                timeline: '6-8 weeks'
            });
        }
        
        // Satisfaction recommendations
        if (analysis.metrics.satisfaction.averageRating < 4.0) {
            recommendations.push({
                category: 'satisfaction',
                priority: 'medium',
                title: 'Enhance Customer Experience',
                description: 'Address common complaints and improve service quality',
                expectedImpact: 'Increase satisfaction to 4.3+',
                timeline: '3-4 weeks'
            });
        }
        
        return recommendations;
    }

    async generateInsights(predictions) {
        const insights = [];
        
        // Ridership insights
        if (predictions.ridership.nextWeek > predictions.ridership.nextDay * 6) {
            insights.push({
                type: 'opportunity',
                category: 'ridership',
                title: 'Growing Demand Predicted',
                description: 'Ridership is expected to increase significantly next week',
                action: 'Prepare additional capacity and resources'
            });
        }
        
        // Maintenance insights
        if (predictions.maintenance.urgentMaintenance > 0) {
            insights.push({
                type: 'alert',
                category: 'maintenance',
                title: 'Urgent Maintenance Required',
                description: `${predictions.maintenance.urgentMaintenance} vehicles need immediate attention`,
                action: 'Schedule maintenance immediately to prevent breakdowns'
            });
        }
        
        // Cost insights
        if (predictions.costs.costPerRide > this.analyticsConfig.kpiTargets.costPerRide) {
            insights.push({
                type: 'warning',
                category: 'costs',
                title: 'Rising Cost Per Ride',
                description: 'Cost efficiency is declining based on current trends',
                action: 'Review operational processes and identify cost reduction opportunities'
            });
        }
        
        this.insights.push(...insights);
        return insights;
    }

    // === ANOMALY DETECTION ===

    async detectAnomalies(metrics) {
        const anomalies = [];
        
        // Check ridership anomalies
        if (metrics.ridership.current < this.analyticsConfig.alertThresholds.ridership.min) {
            anomalies.push({
                type: 'ridership_low',
                severity: 'medium',
                message: `Ridership (${metrics.ridership.current}) below minimum threshold`,
                timestamp: new Date()
            });
        }
        
        // Check performance anomalies
        if (metrics.shuttleStatus.onTimePerformance < this.analyticsConfig.alertThresholds.onTimePerformance.min) {
            anomalies.push({
                type: 'performance_low',
                severity: 'high',
                message: `On-time performance (${metrics.shuttleStatus.onTimePerformance}%) below threshold`,
                timestamp: new Date()
            });
        }
        
        // Check satisfaction anomalies
        if (metrics.customerSentiment.score < this.analyticsConfig.alertThresholds.satisfaction.min) {
            anomalies.push({
                type: 'satisfaction_low',
                severity: 'medium',
                message: `Customer satisfaction (${metrics.customerSentiment.score}) below threshold`,
                timestamp: new Date()
            });
        }
        
        if (anomalies.length > 0) {
            console.log('🚨 Anomalies detected:', anomalies);
            await this.handleAnomalies(anomalies);
        }
        
        return anomalies;
    }

    async handleAnomalies(anomalies) {
        for (const anomaly of anomalies) {
            // In real implementation, send alerts to management
            console.log(`⚠️  Anomaly Alert: ${anomaly.message}`);
            
            // Auto-generate recommendations for anomalies
            const recommendation = await this.generateAnomalyRecommendation(anomaly);
            if (recommendation) {
                console.log(`💡 Recommendation: ${recommendation}`);
            }
        }
    }

    async generateAnomalyRecommendation(anomaly) {
        const recommendations = {
            ridership_low: 'Consider promotional offers or investigate service issues',
            performance_low: 'Review current traffic conditions and adjust routes',
            satisfaction_low: 'Check recent feedback and address common complaints',
            cost_high: 'Review operational efficiency and identify cost reduction opportunities'
        };
        
        return recommendations[anomaly.type] || 'Manual investigation required';
    }

    // === UTILITIES ===

    async generateBaselineMetrics() {
        // Generate initial baseline data for comparison
        const baseline = {
            ridership: 450,
            satisfaction: 4.3,
            onTimePerformance: 87,
            costPerRide: 22,
            fleetUtilization: 78
        };
        
        this.metrics.set('baseline', baseline);
        console.log('📊 Baseline metrics established');
    }

    async generateHourlyReport() {
        const metrics = await this.collectRealTimeMetrics();
        if (metrics) {
            console.log(`📈 Hourly metrics: Ridership ${metrics.ridership.current}, OTP ${metrics.shuttleStatus.onTimePerformance}%`);
        }
    }

    async checkKPIAlerts() {
        const currentMetrics = await this.collectRealTimeMetrics();
        if (currentMetrics) {
            await this.detectAnomalies(currentMetrics);
        }
    }

    // === PUBLIC API ===

    async getDashboardData() {
        const latestMetrics = await this.collectRealTimeMetrics();
        const predictions = await this.runPredictiveAnalysis();
        
        return {
            currentMetrics: latestMetrics,
            predictions: predictions,
            insights: this.insights.slice(-5), // Latest 5 insights
            kpiStatus: this.evaluateKPIs(latestMetrics),
            alerts: await this.detectAnomalies(latestMetrics)
        };
    }

    getAvailableReports() {
        return Array.from(this.reports.values()).map(report => ({
            id: report.id,
            period: report.period,
            generatedAt: report.generatedAt,
            summary: report.summary
        }));
    }

    getReport(reportId) {
        return this.reports.get(reportId);
    }

    async exportReport(reportId, format = 'json') {
        const report = this.reports.get(reportId);
        if (!report) return null;
        
        switch (format) {
            case 'json':
                return JSON.stringify(report, null, 2);
            case 'csv':
                return this.convertToCSV(report);
            default:
                return report;
        }
    }

    convertToCSV(report) {
        // Simple CSV conversion for metrics
        let csv = 'Metric,Value\n';
        csv += `Total Ridership,${report.metrics.ridership.total}\n`;
        csv += `Revenue,${report.metrics.financial.revenue}\n`;
        csv += `On-Time Performance,${report.metrics.performance.onTimePerformance}%\n`;
        csv += `Customer Satisfaction,${report.metrics.satisfaction.averageRating}\n`;
        return csv;
    }
}

export default BusinessIntelligenceSystem;