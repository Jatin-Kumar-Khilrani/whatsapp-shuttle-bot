/**
 * Azure AI Foundry Integration for WhatsApp Shuttle Bot
 * Provides advanced AI capabilities for natural language processing,
 * intelligent routing, and predictive analytics
 */

import { OpenAIClient, AzureKeyCredential } from '@azure/openai';

export default class AzureAIFoundryManager {
    constructor() {
        this.client = null;
        this.deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4';
        this.initialized = false;
        this.rateLimiter = new Map(); // Simple rate limiting
        this.cache = new Map(); // Response caching
    }

    /**
     * Initialize Azure AI Foundry client
     */
    async initialize() {
        try {
            const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
            const apiKey = process.env.AZURE_OPENAI_API_KEY;

            if (!endpoint || !apiKey) {
                throw new Error('Azure OpenAI credentials not configured');
            }

            this.client = new OpenAIClient(endpoint, new AzureKeyCredential(apiKey));
            this.initialized = true;

            console.log('✅ Azure AI Foundry initialized successfully');
            return { success: true, message: 'Azure AI Foundry connected' };
        } catch (error) {
            console.error('❌ Azure AI Foundry initialization failed:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Process natural language queries for shuttle services
     */
    async processNaturalLanguageQuery(userMessage, context = {}) {
        if (!this.initialized) {
            await this.initialize();
        }

        const cacheKey = `nlp_${userMessage}_${JSON.stringify(context)}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            const systemPrompt = `You are an AI assistant for Republic of Whitefield shuttle service in Bangalore. 
            Help users with:
            1. Shuttle schedules and route information
            2. Booking assistance and cancellations
            3. Real-time shuttle tracking
            4. Emergency assistance
            5. Multi-modal transport suggestions
            
            Current context: ${JSON.stringify(context)}
            
            Respond in a helpful, concise manner. If you need specific information, ask clarifying questions.
            Always prioritize user safety and provide accurate shuttle information.`;

            const response = await this.client.getChatCompletions(
                this.deploymentName,
                [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                {
                    maxTokens: 500,
                    temperature: 0.7,
                    topP: 0.9
                }
            );

            const result = {
                response: response.choices[0].message.content,
                intent: this.extractIntent(userMessage),
                confidence: response.choices[0].finishReason === 'stop' ? 0.9 : 0.7,
                tokens: response.usage.totalTokens
            };

            // Cache the response for 5 minutes
            this.cache.set(cacheKey, result);
            setTimeout(() => this.cache.delete(cacheKey), 5 * 60 * 1000);

            return result;
        } catch (error) {
            console.error('Error processing natural language query:', error);
            return {
                response: 'I apologize, but I\'m having trouble processing your request right now. Please try again or use specific commands like !help, !schedule, or !book.',
                intent: 'error',
                confidence: 0,
                error: error.message
            };
        }
    }

    /**
     * Generate intelligent route suggestions based on user preferences and real-time data
     */
    async generateIntelligentRoute(from, to, preferences = {}) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            const prompt = `As a transportation AI expert, analyze the journey from "${from}" to "${to}" in Bangalore and provide intelligent route suggestions.

            User preferences: ${JSON.stringify(preferences)}
            
            Consider:
            1. Shuttle routes and schedules
            2. Metro connectivity
            3. Bus routes
            4. Traffic conditions
            5. Time of day
            6. Cost optimization
            7. Comfort preferences
            
            Provide a JSON response with:
            {
                "recommended_routes": [
                    {
                        "mode": "shuttle+metro",
                        "duration": "45 minutes",
                        "cost": "₹35",
                        "steps": ["Walk to Whitefield Station", "Take shuttle to KR Puram", "Metro to destination"],
                        "confidence": 0.9,
                        "reasoning": "Fastest option during peak hours"
                    }
                ],
                "traffic_insights": "Current traffic conditions",
                "best_time": "Optimal departure time",
                "alternatives": "Alternative suggestions if primary route fails"
            }`;

            const response = await this.client.getChatCompletions(
                this.deploymentName,
                [{ role: 'user', content: prompt }],
                {
                    maxTokens: 800,
                    temperature: 0.3
                }
            );

            const aiResponse = response.choices[0].message.content;
            
            // Try to parse JSON response
            try {
                const routeData = JSON.parse(aiResponse);
                return {
                    success: true,
                    data: routeData,
                    timestamp: new Date().toISOString()
                };
            } catch (parseError) {
                // If JSON parsing fails, return formatted response
                return {
                    success: true,
                    data: {
                        ai_recommendation: aiResponse,
                        format: 'text'
                    },
                    timestamp: new Date().toISOString()
                };
            }
        } catch (error) {
            console.error('Error generating intelligent route:', error);
            return {
                success: false,
                error: error.message,
                fallback: 'Please use !journey command for basic route planning'
            };
        }
    }

    /**
     * Analyze user patterns and provide personalized recommendations
     */
    async generatePersonalizedInsights(userId, travelHistory, preferences) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            const prompt = `Analyze travel patterns and provide personalized insights for user ${userId}.

            Travel History: ${JSON.stringify(travelHistory.slice(-10))} // Last 10 trips
            User Preferences: ${JSON.stringify(preferences)}
            
            Provide insights on:
            1. Frequently traveled routes
            2. Optimal travel times
            3. Cost-saving suggestions
            4. Alternative route recommendations
            5. Upcoming schedule predictions
            
            Format as JSON with actionable recommendations.`;

            const response = await this.client.getChatCompletions(
                this.deploymentName,
                [{ role: 'user', content: prompt }],
                {
                    maxTokens: 600,
                    temperature: 0.4
                }
            );

            return {
                success: true,
                insights: response.choices[0].message.content,
                generated_at: new Date().toISOString(),
                tokens_used: response.usage.totalTokens
            };
        } catch (error) {
            console.error('Error generating personalized insights:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Predict demand and optimize shuttle operations
     */
    async predictDemandAndOptimize(currentData, historicalData) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            const prompt = `As a transportation analytics AI, analyze shuttle demand patterns and provide optimization recommendations.

            Current Data: ${JSON.stringify(currentData)}
            Historical Patterns: ${JSON.stringify(historicalData)}
            
            Analyze:
            1. Peak hour predictions
            2. Route demand forecasting
            3. Fleet optimization recommendations
            4. Capacity planning suggestions
            5. Emergency preparedness insights
            
            Provide actionable recommendations in JSON format.`;

            const response = await this.client.getChatCompletions(
                this.deploymentName,
                [{ role: 'user', content: prompt }],
                {
                    maxTokens: 700,
                    temperature: 0.2
                }
            );

            return {
                success: true,
                predictions: response.choices[0].message.content,
                confidence: 0.85,
                generated_at: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error predicting demand:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Handle emergency situations with AI-powered response
     */
    async handleEmergencyWithAI(emergencyType, location, context) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            const prompt = `EMERGENCY RESPONSE SYSTEM: Handle emergency situation with high priority.

            Emergency Type: ${emergencyType}
            Location: ${location}
            Context: ${JSON.stringify(context)}
            
            Provide immediate response including:
            1. Emergency severity assessment
            2. Immediate actions required
            3. Alternative transport options
            4. Notification priorities
            5. Safety recommendations
            
            PRIORITY: SAFETY FIRST. Provide clear, actionable guidance.`;

            const response = await this.client.getChatCompletions(
                this.deploymentName,
                [{ role: 'user', content: prompt }],
                {
                    maxTokens: 500,
                    temperature: 0.1 // Low temperature for consistent emergency responses
                }
            );

            return {
                success: true,
                emergency_response: response.choices[0].message.content,
                priority: 'HIGH',
                timestamp: new Date().toISOString(),
                requires_human_review: emergencyType === 'medical' || emergencyType === 'accident'
            };
        } catch (error) {
            console.error('Error handling emergency with AI:', error);
            return {
                success: false,
                error: error.message,
                fallback_message: 'Emergency protocols activated. Please contact emergency services if needed.'
            };
        }
    }

    /**
     * Extract intent from user message
     */
    extractIntent(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('book') || lowerMessage.includes('reserve')) return 'booking';
        if (lowerMessage.includes('cancel')) return 'cancellation';
        if (lowerMessage.includes('schedule') || lowerMessage.includes('time')) return 'schedule_inquiry';
        if (lowerMessage.includes('track') || lowerMessage.includes('location')) return 'tracking';
        if (lowerMessage.includes('route') || lowerMessage.includes('journey')) return 'route_planning';
        if (lowerMessage.includes('emergency') || lowerMessage.includes('help')) return 'emergency';
        if (lowerMessage.includes('status')) return 'status_check';
        
        return 'general_inquiry';
    }

    /**
     * Get AI Foundry health status
     */
    async getHealthStatus() {
        try {
            if (!this.initialized) {
                return { status: 'not_initialized', healthy: false };
            }

            // Simple health check with a minimal request
            const testResponse = await this.client.getChatCompletions(
                this.deploymentName,
                [{ role: 'user', content: 'Health check' }],
                { maxTokens: 10 }
            );

            return {
                status: 'healthy',
                healthy: true,
                deployment: this.deploymentName,
                response_time: Date.now(),
                cache_size: this.cache.size
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                healthy: false,
                error: error.message
            };
        }
    }

    /**
     * Clear cache and reset rate limits
     */
    clearCache() {
        this.cache.clear();
        this.rateLimiter.clear();
        console.log('🧹 Azure AI Foundry cache cleared');
    }
}