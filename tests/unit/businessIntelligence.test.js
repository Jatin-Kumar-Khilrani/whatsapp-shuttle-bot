/**
 * Unit Tests for Business Intelligence System
 * Tests analytics, reporting, predictions, and business insights features
 */

import BusinessIntelligenceSystem from '../../src/businessIntelligence.js';

describe('BusinessIntelligenceSystem', () => {
    let biSystem;
    let mockDatabase;

    beforeEach(async () => {
        mockDatabase = {
            query: jest.fn().mockResolvedValue([]),
            insert: jest.fn().mockResolvedValue({ insertId: 1 }),
            update: jest.fn().mockResolvedValue({ affectedRows: 1 })
        };

        biSystem = new BusinessIntelligenceSystem(mockDatabase);
    });

    describe('Real-time Metrics Collection', () => {
        test('should collect comprehensive real-time metrics', async () => {
            const metrics = await biSystem.collectRealTimeMetrics();

            expect(metrics).toBeDefined();
            expect(metrics).toHaveProperty('timestamp');
            expect(metrics).toHaveProperty('ridership');
            expect(metrics).toHaveProperty('shuttleStatus');
            expect(metrics).toHaveProperty('routePerformance');
            expect(metrics).toHaveProperty('customerSentiment');
            expect(metrics).toHaveProperty('operationalMetrics');
        });

        test('should calculate ridership metrics correctly', async () => {
            const ridership = await biSystem.calculateCurrentRidership();

            expect(ridership).toHaveProperty('current');
            expect(ridership).toHaveProperty('peakHour');
            expect(ridership).toHaveProperty('trend');
            expect(ridership).toHaveProperty('capacity');
            expect(ridership).toHaveProperty('utilization');
            
            expect(ridership.current).toBeGreaterThanOrEqual(0);
            expect(ridership.utilization).toBeLessThanOrEqual(100);
        });

        test('should detect peak hours correctly', () => {
            // Morning peak
            expect(biSystem.isPeakHour(8)).toBe(true);
            expect(biSystem.isPeakHour(9)).toBe(true);
            
            // Evening peak
            expect(biSystem.isPeakHour(19)).toBe(true);
            expect(biSystem.isPeakHour(20)).toBe(true);
            
            // Off-peak hours
            expect(biSystem.isPeakHour(3)).toBe(false);
            expect(biSystem.isPeakHour(14)).toBe(false);
        });

        test('should calculate ridership trends', () => {
            // Mock some historical data
            biSystem.metrics.set('2025-09-15-08', { ridership: { current: 100 } });
            biSystem.metrics.set('2025-09-15-09', { ridership: { current: 120 } });
            
            const trend = biSystem.calculateRidershipTrend();
            expect(['increasing', 'decreasing', 'stable']).toContain(trend);
        });
    });

    describe('Shuttle Status Monitoring', () => {
        test('should get comprehensive shuttle status', async () => {
            const status = await biSystem.getShuttleStatus();

            expect(status).toHaveProperty('totalShuttles');
            expect(status).toHaveProperty('activeShuttles');
            expect(status).toHaveProperty('onTimePerformance');
            expect(status).toHaveProperty('averageDelay');
            expect(status).toHaveProperty('maintenanceQueue');
            expect(status).toHaveProperty('fuelEfficiency');
            
            expect(status.totalShuttles).toBeGreaterThan(0);
            expect(status.activeShuttles).toBeLessThanOrEqual(status.totalShuttles);
        });

        test('should analyze route performance', async () => {
            const performance = await biSystem.analyzeRoutePerformance();

            expect(performance).toHaveProperty('mainRoute');
            expect(performance).toHaveProperty('alternateRoute');
            
            expect(performance.mainRoute).toHaveProperty('onTimePerformance');
            expect(performance.mainRoute).toHaveProperty('averageJourneyTime');
            expect(performance.mainRoute).toHaveProperty('ridership');
            expect(performance.mainRoute).toHaveProperty('satisfaction');
        });
    });

    describe('Customer Sentiment Analysis', () => {
        test('should analyze customer sentiment', async () => {
            const sentiment = await biSystem.analyzeSentiment();

            expect(sentiment).toHaveProperty('overall');
            expect(sentiment).toHaveProperty('score');
            expect(sentiment).toHaveProperty('totalFeedback');
            expect(sentiment).toHaveProperty('themes');
            
            expect(['positive', 'neutral', 'negative']).toContain(sentiment.overall);
            expect(sentiment.score).toBeGreaterThanOrEqual(0);
            expect(sentiment.score).toBeLessThanOrEqual(5);
        });

        test('should identify sentiment themes', async () => {
            const sentiment = await biSystem.analyzeSentiment();

            expect(sentiment.themes).toBeInstanceOf(Array);
            sentiment.themes.forEach(theme => {
                expect(theme).toHaveProperty('theme');
                expect(theme).toHaveProperty('sentiment');
                expect(theme).toHaveProperty('mentions');
            });
        });
    });

    describe('Predictive Analytics', () => {
        test('should run comprehensive predictive analysis', async () => {
            const predictions = await biSystem.runPredictiveAnalysis();

            expect(predictions).toHaveProperty('ridership');
            expect(predictions).toHaveProperty('maintenance');
            expect(predictions).toHaveProperty('demand');
            expect(predictions).toHaveProperty('costs');
        });

        test('should predict ridership accurately', async () => {
            const ridershipPrediction = await biSystem.predictRidership();

            expect(ridershipPrediction).toHaveProperty('nextHour');
            expect(ridershipPrediction).toHaveProperty('nextDay');
            expect(ridershipPrediction).toHaveProperty('nextWeek');
            expect(ridershipPrediction).toHaveProperty('confidence');
            expect(ridershipPrediction).toHaveProperty('factors');
            
            expect(ridershipPrediction.confidence).toBeGreaterThan(0);
            expect(ridershipPrediction.confidence).toBeLessThanOrEqual(1);
        });

        test('should predict maintenance needs', async () => {
            const maintenancePrediction = await biSystem.predictMaintenance();

            expect(maintenancePrediction).toHaveProperty('urgentMaintenance');
            expect(maintenancePrediction).toHaveProperty('scheduledMaintenance');
            expect(maintenancePrediction).toHaveProperty('costEstimate');
            expect(maintenancePrediction).toHaveProperty('downtime');
            expect(maintenancePrediction).toHaveProperty('riskFactors');
        });

        test('should predict demand patterns', async () => {
            const demandPrediction = await biSystem.predictDemand();

            expect(demandPrediction).toHaveProperty('peakHours');
            expect(demandPrediction).toHaveProperty('highDemandRoutes');
            expect(demandPrediction).toHaveProperty('recommendedActions');
            
            expect(demandPrediction.peakHours).toHaveProperty('morning');
            expect(demandPrediction.peakHours).toHaveProperty('evening');
        });

        test('should predict costs and optimization opportunities', async () => {
            const costPrediction = await biSystem.predictCosts();

            expect(costPrediction).toHaveProperty('dailyCost');
            expect(costPrediction).toHaveProperty('monthlyCost');
            expect(costPrediction).toHaveProperty('costPerRide');
            expect(costPrediction).toHaveProperty('breakdown');
            expect(costPrediction).toHaveProperty('optimization');
        });
    });

    describe('Report Generation', () => {
        test('should generate daily report', async () => {
            const report = await biSystem.generateReport('daily');

            expect(report).toBeDefined();
            expect(report).toHaveProperty('id');
            expect(report).toHaveProperty('period');
            expect(report).toHaveProperty('generatedAt');
            expect(report).toHaveProperty('summary');
            expect(report).toHaveProperty('metrics');
            expect(report).toHaveProperty('trends');
            expect(report).toHaveProperty('insights');
            expect(report).toHaveProperty('recommendations');
            expect(report).toHaveProperty('charts');
            expect(report).toHaveProperty('kpiStatus');
            
            expect(report.period).toBe('daily');
            expect(report.id).toMatch(/^RPT-\d+$/);
        });

        test('should generate weekly report', async () => {
            const report = await biSystem.generateReport('weekly');

            expect(report).toBeDefined();
            expect(report.period).toBe('weekly');
        });

        test('should generate monthly report', async () => {
            const report = await biSystem.generateReport('monthly');

            expect(report).toBeDefined();
            expect(report.period).toBe('monthly');
        });

        test('should generate quarterly report', async () => {
            const report = await biSystem.generateReport('quarterly');

            expect(report).toBeDefined();
            expect(report.period).toBe('quarterly');
        });

        test('should handle custom filters in reports', async () => {
            const customFilters = {
                routeId: 'main-route',
                dateRange: '2025-09-01 to 2025-09-15'
            };

            const report = await biSystem.generateReport('weekly', customFilters);

            expect(report).toBeDefined();
            expect(report.filters).toEqual(customFilters);
        });
    });

    describe('KPI Evaluation', () => {
        test('should evaluate all KPIs correctly', () => {
            const mockMetrics = {
                ridership: { total: 500 },
                satisfaction: { averageRating: 4.3 },
                performance: { onTimePerformance: 88 }
            };

            const kpiStatus = biSystem.evaluateKPIs(mockMetrics);

            expect(kpiStatus).toHaveProperty('ridership');
            expect(kpiStatus).toHaveProperty('satisfaction');
            expect(kpiStatus).toHaveProperty('onTimePerformance');

            // Check ridership KPI
            expect(kpiStatus.ridership).toHaveProperty('actual');
            expect(kpiStatus.ridership).toHaveProperty('target');
            expect(kpiStatus.ridership).toHaveProperty('status');
            expect(kpiStatus.ridership).toHaveProperty('variance');
            expect(['met', 'missed']).toContain(kpiStatus.ridership.status);
        });

        test('should calculate variance correctly', () => {
            const mockMetrics = {
                ridership: { total: 600 }, // 20% above target of 500
                satisfaction: { averageRating: 4.0 }, // 11.1% below target of 4.5
                performance: { onTimePerformance: 90 } // 5.9% above target of 85
            };

            const kpiStatus = biSystem.evaluateKPIs(mockMetrics);

            expect(parseFloat(kpiStatus.ridership.variance)).toBeCloseTo(20, 0);
            expect(parseFloat(kpiStatus.satisfaction.variance)).toBeCloseTo(-11.1, 0);
            expect(parseFloat(kpiStatus.onTimePerformance.variance)).toBeCloseTo(5.9, 0);
        });
    });

    describe('Anomaly Detection', () => {
        test('should detect ridership anomalies', async () => {
            const mockMetrics = {
                ridership: { current: 200 }, // Below minimum threshold of 300
                shuttleStatus: { onTimePerformance: 95 },
                customerSentiment: { score: 4.0 }
            };

            const anomalies = await biSystem.detectAnomalies(mockMetrics);

            expect(anomalies).toBeInstanceOf(Array);
            
            const ridershipAnomaly = anomalies.find(a => a.type === 'ridership_low');
            expect(ridershipAnomaly).toBeDefined();
            expect(ridershipAnomaly.severity).toBe('medium');
        });

        test('should detect performance anomalies', async () => {
            const mockMetrics = {
                ridership: { current: 400 },
                shuttleStatus: { onTimePerformance: 65 }, // Below threshold of 70
                customerSentiment: { score: 4.0 }
            };

            const anomalies = await biSystem.detectAnomalies(mockMetrics);

            const performanceAnomaly = anomalies.find(a => a.type === 'performance_low');
            expect(performanceAnomaly).toBeDefined();
            expect(performanceAnomaly.severity).toBe('high');
        });

        test('should detect satisfaction anomalies', async () => {
            const mockMetrics = {
                ridership: { current: 400 },
                shuttleStatus: { onTimePerformance: 85 },
                customerSentiment: { score: 3.0 } // Below threshold of 3.5
            };

            const anomalies = await biSystem.detectAnomalies(mockMetrics);

            const satisfactionAnomaly = anomalies.find(a => a.type === 'satisfaction_low');
            expect(satisfactionAnomaly).toBeDefined();
            expect(satisfactionAnomaly.severity).toBe('medium');
        });

        test('should generate recommendations for anomalies', async () => {
            const mockAnomaly = {
                type: 'ridership_low',
                severity: 'medium',
                message: 'Test anomaly'
            };

            const recommendation = await biSystem.generateAnomalyRecommendation(mockAnomaly);

            expect(recommendation).toBeDefined();
            expect(recommendation).toContain('promotional offers');
        });
    });

    describe('Insights & Recommendations', () => {
        test('should generate actionable recommendations', async () => {
            const mockAnalysis = {
                metrics: {
                    ridership: { growth: -5 },
                    performance: { onTimePerformance: 80 },
                    financial: { profit: -1000 },
                    satisfaction: { averageRating: 3.8 }
                }
            };

            const recommendations = await biSystem.generateRecommendations(mockAnalysis);

            expect(recommendations).toBeInstanceOf(Array);
            expect(recommendations.length).toBeGreaterThan(0);

            recommendations.forEach(rec => {
                expect(rec).toHaveProperty('category');
                expect(rec).toHaveProperty('priority');
                expect(rec).toHaveProperty('title');
                expect(rec).toHaveProperty('description');
                expect(rec).toHaveProperty('expectedImpact');
                expect(rec).toHaveProperty('timeline');
            });
        });

        test('should prioritize critical issues', async () => {
            const mockAnalysis = {
                metrics: {
                    ridership: { growth: 5 },
                    performance: { onTimePerformance: 90 },
                    financial: { profit: -5000 }, // Major loss
                    satisfaction: { averageRating: 4.2 }
                }
            };

            const recommendations = await biSystem.generateRecommendations(mockAnalysis);

            const criticalRec = recommendations.find(r => r.priority === 'critical');
            expect(criticalRec).toBeDefined();
            expect(criticalRec.category).toBe('financial');
        });
    });

    describe('Dashboard Data', () => {
        test('should provide comprehensive dashboard data', async () => {
            const dashboardData = await biSystem.getDashboardData();

            expect(dashboardData).toHaveProperty('currentMetrics');
            expect(dashboardData).toHaveProperty('predictions');
            expect(dashboardData).toHaveProperty('insights');
            expect(dashboardData).toHaveProperty('kpiStatus');
            expect(dashboardData).toHaveProperty('alerts');
        });

        test('should limit insights to latest 5', async () => {
            // Generate more than 5 insights
            for (let i = 0; i < 10; i++) {
                biSystem.insights.push({
                    type: 'test',
                    category: 'test',
                    title: `Insight ${i}`,
                    description: 'Test insight'
                });
            }

            const dashboardData = await biSystem.getDashboardData();

            expect(dashboardData.insights.length).toBe(5);
        });
    });

    describe('Report Management', () => {
        test('should list available reports', async () => {
            // Generate a test report
            await biSystem.generateReport('daily');

            const reports = biSystem.getAvailableReports();

            expect(reports).toBeInstanceOf(Array);
            expect(reports.length).toBeGreaterThan(0);
            
            reports.forEach(report => {
                expect(report).toHaveProperty('id');
                expect(report).toHaveProperty('period');
                expect(report).toHaveProperty('generatedAt');
                expect(report).toHaveProperty('summary');
            });
        });

        test('should retrieve specific report', async () => {
            const generatedReport = await biSystem.generateReport('daily');
            const retrievedReport = biSystem.getReport(generatedReport.id);

            expect(retrievedReport).toEqual(generatedReport);
        });

        test('should export report as JSON', async () => {
            const report = await biSystem.generateReport('daily');
            const exportedJson = await biSystem.exportReport(report.id, 'json');

            expect(exportedJson).toBeDefined();
            expect(() => JSON.parse(exportedJson)).not.toThrow();
        });

        test('should export report as CSV', async () => {
            const report = await biSystem.generateReport('daily');
            const exportedCsv = await biSystem.exportReport(report.id, 'csv');

            expect(exportedCsv).toBeDefined();
            expect(exportedCsv).toContain('Metric,Value');
            expect(exportedCsv).toContain('Total Ridership');
        });

        test('should handle invalid report export', async () => {
            const result = await biSystem.exportReport('INVALID-ID', 'json');

            expect(result).toBeNull();
        });
    });

    describe('Data Generation & Helpers', () => {
        test('should generate realistic chart data', () => {
            const mockData = {
                period: { start: new Date('2025-09-01'), end: new Date('2025-09-15') }
            };

            const chartData = biSystem.generateChartData(mockData);

            expect(chartData).toHaveProperty('ridershipChart');
            expect(chartData).toHaveProperty('revenueChart');
            expect(chartData).toHaveProperty('performanceChart');
            expect(chartData).toHaveProperty('satisfactionChart');

            expect(chartData.ridershipChart.type).toBe('line');
            expect(chartData.revenueChart.type).toBe('bar');
            expect(chartData.performanceChart.type).toBe('gauge');
            expect(chartData.satisfactionChart.type).toBe('donut');
        });

        test('should generate baseline metrics', async () => {
            await biSystem.generateBaselineMetrics();

            const baseline = biSystem.metrics.get('baseline');
            expect(baseline).toBeDefined();
            expect(baseline).toHaveProperty('ridership');
            expect(baseline).toHaveProperty('satisfaction');
            expect(baseline).toHaveProperty('onTimePerformance');
        });
    });
});