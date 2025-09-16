/**
 * Personalization Engine
 * Delivers personalized experiences based on user preferences,
 * behavior patterns, and contextual information
 */

class PersonalizationEngine {
    constructor(userPreferencesManager, scheduleManager, locationManager) {
        this.userPreferences = userPreferencesManager;
        this.scheduleManager = scheduleManager;
        this.locationManager = locationManager;
        this.userPatterns = new Map();
        this.recommendations = new Map();
        
        // Machine learning insights (simplified)
        this.patterns = {
            commuteTimes: new Map(),
            frequentRoutes: new Map(),
            weatherPreferences: new Map(),
            responseStyles: new Map()
        };
        
        console.log('✅ Personalization Engine initialized');
    }

    // === USER BEHAVIOR ANALYSIS ===

    async analyzeUserBehavior(userId, action, context = {}) {
        const hashedId = this.userPreferences.hashUserId(userId);
        
        if (!this.userPatterns.has(hashedId)) {
            this.userPatterns.set(hashedId, {
                queryTypes: {},
                timePatterns: {},
                locationPatterns: {},
                preferenceChanges: [],
                satisfaction: { positive: 0, negative: 0, neutral: 0 }
            });
        }
        
        const patterns = this.userPatterns.get(hashedId);
        
        // Analyze query types
        if (action.type === 'query') {
            patterns.queryTypes[action.category] = (patterns.queryTypes[action.category] || 0) + 1;
        }
        
        // Analyze time patterns
        if (action.type === 'schedule_request') {
            const hour = new Date().getHours();
            patterns.timePatterns[hour] = (patterns.timePatterns[hour] || 0) + 1;
        }
        
        // Analyze location patterns
        if (action.type === 'location_query' && context.location) {
            const location = this.simplifyLocation(context.location);
            patterns.locationPatterns[location] = (patterns.locationPatterns[location] || 0) + 1;
        }
        
        // Update satisfaction based on user feedback
        if (action.type === 'feedback') {
            patterns.satisfaction[action.sentiment]++;
        }
    }

    simplifyLocation(location) {
        // Simplify location to general areas for pattern recognition
        if (typeof location === 'object' && location.lat && location.lng) {
            return `${Math.round(location.lat * 100) / 100},${Math.round(location.lng * 100) / 100}`;
        }
        return location;
    }

    // === PERSONALIZED RECOMMENDATIONS ===

    async generatePersonalizedRecommendations(userId, context) {
        const preferences = await this.userPreferences.getUserPreferences(userId);
        const hashedId = this.userPreferences.hashUserId(userId);
        const patterns = this.userPatterns.get(hashedId);
        
        const recommendations = {
            routes: [],
            timing: [],
            general: [],
            proactive: []
        };

        // Route recommendations based on history
        if (patterns && patterns.locationPatterns) {
            const frequentLocations = Object.entries(patterns.locationPatterns)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 3);
            
            for (const [location, count] of frequentLocations) {
                if (count > 2) {
                    recommendations.routes.push({
                        type: 'frequent_route',
                        message: `🔄 You often travel from ${location}. Save it as a favorite location?`,
                        action: 'save_location',
                        data: { location, count }
                    });
                }
            }
        }

        // Timing recommendations
        if (patterns && patterns.timePatterns) {
            const peakHours = Object.entries(patterns.timePatterns)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 2);
            
            if (peakHours.length > 0) {
                const [peakHour, requests] = peakHours[0];
                if (requests > 3) {
                    recommendations.timing.push({
                        type: 'peak_time',
                        message: `⏰ You usually check shuttles around ${peakHour}:00. Want me to send daily updates at this time?`,
                        action: 'set_daily_reminder',
                        data: { hour: peakHour, requests }
                    });
                }
            }
        }

        // General personalization recommendations
        if (preferences.notifications.types.dailyDigest === false && patterns) {
            const totalQueries = Object.values(patterns.queryTypes).reduce((sum, count) => sum + count, 0);
            if (totalQueries > 10) {
                recommendations.general.push({
                    type: 'daily_digest',
                    message: `📊 You check shuttle info frequently. Enable daily digest for a summary each morning?`,
                    action: 'enable_daily_digest',
                    data: { queryCount: totalQueries }
                });
            }
        }

        // Proactive recommendations based on context
        if (context.weather && context.weather.condition === 'rain') {
            recommendations.proactive.push({
                type: 'weather_alert',
                message: `🌧️ It's raining! Consider earlier departure times as shuttles might be delayed.`,
                action: 'adjust_timing',
                data: { condition: 'rain', suggestion: 'early_departure' }
            });
        }

        this.recommendations.set(hashedId, recommendations);
        return recommendations;
    }

    // === SMART CONTENT DELIVERY ===

    async personalizeContent(userId, content, context) {
        const preferences = await this.userPreferences.getUserPreferences(userId);
        const hashedId = this.userPreferences.hashUserId(userId);
        const patterns = this.userPatterns.get(hashedId);
        
        let personalizedContent = { ...content };

        // Adjust detail level based on user preference
        if (preferences.personalization.reminderStyle === 'minimal') {
            personalizedContent = this.simplifyContent(personalizedContent);
        } else if (preferences.personalization.reminderStyle === 'detailed') {
            personalizedContent = this.enrichContent(personalizedContent, preferences, patterns);
        }

        // Add contextual information based on user history
        if (patterns && patterns.queryTypes.schedule > 5) {
            personalizedContent.additionalInfo = personalizedContent.additionalInfo || [];
            personalizedContent.additionalInfo.push('💡 Tip: You can say "my usual route" for faster results!');
        }

        // Include relevant shortcuts if user has defined them
        if (preferences.personalization.shortcuts && Object.keys(preferences.personalization.shortcuts).length > 0) {
            const relevantShortcuts = this.findRelevantShortcuts(content, preferences.personalization.shortcuts);
            if (relevantShortcuts.length > 0) {
                personalizedContent.shortcuts = relevantShortcuts;
            }
        }

        return personalizedContent;
    }

    simplifyContent(content) {
        // Remove extra details for minimal style
        const simplified = { ...content };
        
        if (simplified.message) {
            simplified.message = simplified.message
                .replace(/\n\n.*Tips?:.*$/gm, '') // Remove tips
                .replace(/\n\n.*Note:.*$/gm, '') // Remove notes
                .replace(/[🔔🔕⚠️💡📍🚌⏰🌧️☀️❄️]+ ?/g, ''); // Remove emojis
        }
        
        return simplified;
    }

    enrichContent(content, preferences, patterns) {
        const enriched = { ...content };
        
        // Add historical context
        if (patterns && patterns.locationPatterns) {
            const frequentLocation = Object.keys(patterns.locationPatterns)[0];
            if (frequentLocation) {
                enriched.historicalContext = `Based on your travel history from ${frequentLocation}`;
            }
        }

        // Add weather-adjusted recommendations
        enriched.weatherAdjustments = this.getWeatherAdjustments(preferences);

        // Add personalized tips
        enriched.personalizedTips = this.getPersonalizedTips(preferences, patterns);

        return enriched;
    }

    getWeatherAdjustments(preferences) {
        const adjustments = [];
        
        if (preferences.travel.bufferTime < 10) {
            adjustments.push('🌦️ Consider adding extra buffer time during bad weather');
        }
        
        if (preferences.travel.walkingDistance > 300) {
            adjustments.push('☂️ Check weather before walking to stops > 300m away');
        }
        
        return adjustments;
    }

    getPersonalizedTips(preferences, patterns) {
        const tips = [];
        
        if (preferences.notifications.enabled === false) {
            tips.push('🔔 Enable notifications to get proactive updates about your routes');
        }
        
        if (!preferences.travel.homeLocation && patterns && patterns.locationPatterns) {
            tips.push('🏠 Set your home location for better personalized recommendations');
        }
        
        if (preferences.travel.favoriteRoutes.length === 0 && patterns && patterns.queryTypes.route > 3) {
            tips.push('⭐ Save frequently used routes as favorites for quicker access');
        }
        
        return tips;
    }

    findRelevantShortcuts(content, shortcuts) {
        const relevant = [];
        
        Object.entries(shortcuts).forEach(([shortcut, command]) => {
            if (content.message && content.message.toLowerCase().includes(command.toLowerCase())) {
                relevant.push({ shortcut, command });
            }
        });
        
        return relevant;
    }

    // === SMART SCHEDULING ===

    async suggestOptimalDeparture(userId, destination, desiredArrival) {
        const preferences = await this.userPreferences.getUserPreferences(userId);
        const hashedId = this.userPreferences.hashUserId(userId);
        const patterns = this.userPatterns.get(hashedId);
        
        let bufferTime = preferences.travel.bufferTime || 10;
        
        // Adjust buffer based on user patterns
        if (patterns && patterns.satisfaction) {
            const total = patterns.satisfaction.positive + patterns.satisfaction.negative + patterns.satisfaction.neutral;
            const satisfactionRate = patterns.satisfaction.positive / total;
            
            if (satisfactionRate < 0.7) {
                bufferTime += 5; // Add more buffer if user is often unsatisfied
            }
        }
        
        // Get base schedule
        const schedule = await this.scheduleManager.getSchedule(destination);
        
        // Apply personalization
        const personalizedSuggestion = {
            recommendedDeparture: new Date(new Date(desiredArrival).getTime() - (bufferTime * 60000)),
            bufferTime: bufferTime,
            confidence: this.calculateConfidence(patterns),
            reasoning: this.generateReasoningText(bufferTime, patterns),
            alternatives: this.generateAlternatives(desiredArrival, bufferTime)
        };
        
        return personalizedSuggestion;
    }

    calculateConfidence(patterns) {
        if (!patterns) return 0.5;
        
        const totalInteractions = Object.values(patterns.queryTypes).reduce((sum, count) => sum + count, 0);
        const satisfactionTotal = patterns.satisfaction.positive + patterns.satisfaction.negative + patterns.satisfaction.neutral;
        
        let confidence = Math.min(totalInteractions / 20, 1); // More interactions = higher confidence
        
        if (satisfactionTotal > 0) {
            const satisfactionRate = patterns.satisfaction.positive / satisfactionTotal;
            confidence = (confidence + satisfactionRate) / 2;
        }
        
        return Math.round(confidence * 100) / 100;
    }

    generateReasoningText(bufferTime, patterns) {
        const reasons = [];
        
        if (bufferTime > 15) {
            reasons.push('Extra buffer time added based on your travel patterns');
        }
        
        if (patterns && patterns.satisfaction.negative > patterns.satisfaction.positive) {
            reasons.push('Conservative timing due to previous schedule concerns');
        }
        
        return reasons.join('; ');
    }

    generateAlternatives(desiredArrival, bufferTime) {
        const alternatives = [];
        
        // Earlier option
        alternatives.push({
            type: 'conservative',
            departure: new Date(new Date(desiredArrival).getTime() - ((bufferTime + 10) * 60000)),
            description: 'Safe option with extra time'
        });
        
        // Later option
        alternatives.push({
            type: 'optimistic',
            departure: new Date(new Date(desiredArrival).getTime() - ((bufferTime - 5) * 60000)),
            description: 'Tight schedule, good weather only'
        });
        
        return alternatives;
    }

    // === LEARNING & ADAPTATION ===

    async updateUserSatisfaction(userId, feedback) {
        await this.analyzeUserBehavior(userId, {
            type: 'feedback',
            sentiment: feedback.sentiment, // 'positive', 'negative', 'neutral'
            context: feedback.context
        });
        
        // Learn from feedback to improve future recommendations
        const hashedId = this.userPreferences.hashUserId(userId);
        const patterns = this.userPatterns.get(hashedId);
        
        if (patterns && feedback.context.type === 'timing') {
            // Adjust timing recommendations based on feedback
            if (feedback.sentiment === 'negative' && feedback.context.reason === 'too_early') {
                patterns.timingAdjustment = (patterns.timingAdjustment || 0) - 2;
            } else if (feedback.sentiment === 'negative' && feedback.context.reason === 'too_late') {
                patterns.timingAdjustment = (patterns.timingAdjustment || 0) + 2;
            }
        }
    }

    // === ANALYTICS ===

    async getPersonalizationMetrics() {
        const totalUsers = this.userPatterns.size;
        let totalInteractions = 0;
        let averageSatisfaction = 0;
        let personalizedRecommendations = 0;
        
        for (const [userId, patterns] of this.userPatterns) {
            const interactions = Object.values(patterns.queryTypes).reduce((sum, count) => sum + count, 0);
            totalInteractions += interactions;
            
            const satisfactionTotal = patterns.satisfaction.positive + patterns.satisfaction.negative + patterns.satisfaction.neutral;
            if (satisfactionTotal > 0) {
                averageSatisfaction += patterns.satisfaction.positive / satisfactionTotal;
            }
            
            if (this.recommendations.has(userId)) {
                const userRecs = this.recommendations.get(userId);
                personalizedRecommendations += Object.values(userRecs).reduce((sum, recs) => sum + recs.length, 0);
            }
        }
        
        return {
            totalUsers,
            averageInteractionsPerUser: totalUsers > 0 ? totalInteractions / totalUsers : 0,
            averageSatisfactionRate: totalUsers > 0 ? averageSatisfaction / totalUsers : 0,
            totalPersonalizedRecommendations: personalizedRecommendations,
            patternRecognitionAccuracy: this.calculatePatternAccuracy()
        };
    }

    calculatePatternAccuracy() {
        // Simplified pattern accuracy calculation
        // In production, this would be more sophisticated
        let accuratePatterns = 0;
        let totalPatterns = 0;
        
        for (const patterns of this.userPatterns.values()) {
            if (Object.keys(patterns.queryTypes).length > 0) {
                totalPatterns++;
                const dominantPattern = Object.values(patterns.queryTypes).some(count => count > 3);
                if (dominantPattern) accuratePatterns++;
            }
        }
        
        return totalPatterns > 0 ? accuratePatterns / totalPatterns : 0;
    }
}

export default PersonalizationEngine;