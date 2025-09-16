/**
 * AI Query Processor - Advanced natural language understanding with Azure AI
 * Enhanced with Azure AI Agent Manager for comprehensive AI capabilities
 */

import AzureAIAgentManager from './azureAIAgentManager.js';
import azureAIConfig from './azureAIConfig.js';

class AIQueryProcessor {
    constructor() {
        // Initialize Azure AI Agent Manager
        this.azureAIManager = new AzureAIAgentManager(azureAIConfig);
        
        // Legacy configuration for backward compatibility
        this.azureOpenAIConfig = {
            endpoint: process.env.AZURE_OPENAI_ENDPOINT || 'https://your-resource.openai.azure.com',
            apiKey: process.env.AZURE_OPENAI_API_KEY || 'your-api-key',
            deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o'
        };
        
        // Conversation context storage (in production, use Redis or database)
        this.conversationContext = new Map();
        
        // Intent patterns for fallback recognition
        this.intentPatterns = {
            schedule: ['schedule', 'time', 'timing', 'when', 'next', 'shuttle', 'bus'],
            location: ['where', 'location', 'stop', 'nearest', 'near', 'direction'],
            traffic: ['traffic', 'delay', 'late', 'slow', 'jam', 'stuck'],
            route: ['route', 'path', 'way', 'how to', 'travel', 'go'],
            status: ['running', 'service', 'working', 'available', 'operational'],
            emergency: ['help', 'emergency', 'stuck', 'breakdown', 'problem'],
            preferences: ['prefer', 'favorite', 'settings', 'configure', 'personalize']
        };
        
        console.log('🤖 AI Query Processor initialized with Azure AI Agent Manager');
    }

    /**
     * Main entry point for AI-powered query processing
     * Enhanced with Azure AI Agent Manager
     */
    async processQuery(userId, query, context = {}) {
        try {
            console.log(`🤖 Processing AI query from ${userId}: "${query}"`);
            
            // Update conversation context
            this.updateConversationContext(userId, query, context);
            
            // Use Azure AI Agent Manager for enhanced processing
            const aiResult = await this.azureAIManager.processComplexQuery(userId, query, context);
            
            if (aiResult && aiResult.response) {
                // Store AI response in conversation context
                this.updateConversationContext(userId, aiResult.response, { 
                    isAIResponse: true,
                    source: aiResult.source,
                    confidence: aiResult.confidence 
                });
                
                return {
                    response: aiResult.response,
                    source: aiResult.source || 'azure_ai',
                    intent: this.extractIntent(query),
                    confidence: aiResult.confidence || 0.8,
                    metadata: aiResult.metadata || {},
                    references: aiResult.references || []
                };
            } else {
                // Fallback to legacy processing
                console.log('⚠️ Azure AI Agent Manager failed, using legacy fallback');
                return await this.processWithFallback(userId, query, context);
            }
            
        } catch (error) {
            console.error('Error in AI query processing:', error);
            return this.generateErrorResponse();
        }
    }

    /**
     * Process query using Azure OpenAI GPT-4o (legacy method - now uses Azure AI Agent Manager)
     */
    async processWithAzureOpenAI(userId, query, context) {
        try {
            // Delegate to Azure AI Agent Manager
            return await this.azureAIManager.generateAIResponse(userId, query, context);
            
        } catch (error) {
            console.error('Azure OpenAI processing failed:', error);
            return await this.processWithFallback(userId, query, context);
        }
    }

    /**
     * Test Azure AI connectivity
     */
    async testAzureAIConnectivity() {
        try {
            const connectionResults = await this.azureAIManager.testConnections();
            const aiAnalytics = await this.azureAIManager.getAIAnalytics();
            
            return {
                success: true,
                connections: connectionResults,
                analytics: aiAnalytics,
                message: 'Azure AI connectivity test completed'
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                message: 'Azure AI connectivity test failed'
            };
        }
    }

    /**
     * Build system prompt with current context
     */
    buildSystemPrompt(context) {
        const currentTime = new Date().toLocaleTimeString('en-IN', { 
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const currentDay = new Date().toLocaleDateString('en-IN', { 
            weekday: 'long',
            timeZone: 'Asia/Kolkata'
        });
        
        return `You are a helpful AI assistant for the Republic of Whitefield shuttle service in Bangalore, India. You help commuters with shuttle information and transportation queries.

SERVICE DETAILS:
- Route: Rotunda ↔ Nallurhalli Metro ↔ TTMC Bus Stand
- Operating Hours: 7:00 AM to 11:00 PM daily
- Frequency: Every 30 minutes during peak hours, every 45 minutes off-peak
- Travel time: ~25 minutes between endpoints

CURRENT CONTEXT:
- Current time: ${currentTime}
- Current day: ${currentDay}
- Traffic status: ${context.trafficStatus || 'Normal'}
- Weather: ${context.weather || 'Clear'}

YOUR ROLE:
- Provide accurate shuttle schedule information
- Help with location-based queries and directions
- Give real-time traffic and service updates
- Suggest alternative transportation when needed
- Be friendly, concise, and helpful

RESPONSE GUIDELINES:
- Use emojis appropriately (🚌 🕐 📍 🚦)
- Keep responses concise but informative
- Provide specific timing when asked
- Suggest proactive alternatives during delays
- Use local context (Bangalore landmarks, Metro stations)

Always prioritize accuracy and helpfulness. If you're unsure about specific details, acknowledge uncertainty and suggest contacting customer service.`;
    }

    /**
     * Simulate Azure OpenAI API call (replace with actual implementation)
     */
    async callAzureOpenAI(systemPrompt, conversationHistory, query) {
        // In actual implementation, use Azure OpenAI SDK:
        /*
        const { OpenAIApi } = require('openai');
        const openai = new OpenAIApi({
            apiKey: this.azureOpenAIConfig.apiKey,
            baseURL: `${this.azureOpenAIConfig.endpoint}/openai/deployments/${this.azureOpenAIConfig.deploymentName}`,
            defaultQuery: { 'api-version': '2024-02-15-preview' },
            defaultHeaders: {
                'api-key': this.azureOpenAIConfig.apiKey,
            },
        });
        */
        
        // Simulated intelligent response based on query analysis
        return this.generateIntelligentResponse(query, conversationHistory);
    }

    /**
     * Generate intelligent response (simulation of AI processing)
     */
    generateIntelligentResponse(query, conversationHistory) {
        const lowerQuery = query.toLowerCase();
        const currentTime = new Date();
        const hour = currentTime.getHours();
        
        // Simulate intelligent understanding
        if (lowerQuery.includes('next') && (lowerQuery.includes('shuttle') || lowerQuery.includes('bus'))) {
            return this.generateNextShuttleResponse(currentTime);
        }
        
        if (lowerQuery.includes('traffic') || lowerQuery.includes('delay')) {
            return this.generateTrafficResponse(hour);
        }
        
        if (lowerQuery.includes('schedule') || lowerQuery.includes('timing')) {
            return this.generateScheduleResponse();
        }
        
        if (lowerQuery.includes('where') || lowerQuery.includes('location')) {
            return this.generateLocationResponse();
        }
        
        if (lowerQuery.includes('route') || lowerQuery.includes('how to')) {
            return this.generateRouteResponse();
        }
        
        // Handle conversational queries
        if (lowerQuery.includes('running late') || lowerQuery.includes('delayed')) {
            return this.generateDelayInquiryResponse(hour);
        }
        
        if (lowerQuery.includes('thank') || lowerQuery.includes('thanks')) {
            return "You're welcome! 😊 Feel free to ask if you need any more shuttle information. Have a great journey! 🚌";
        }
        
        // Default helpful response
        return this.generateHelpfulFallback(query);
    }

    generateNextShuttleResponse(currentTime) {
        const timeStr = currentTime.toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            timeZone: 'Asia/Kolkata'
        });
        
        return `🚌 *Next Shuttle Information*

⏰ Current time: ${timeStr}

🟢 *Upcoming departures:*
• 8:30 AM - From Rotunda to Nallurhalli Metro
• 9:00 AM - From TTMC to Rotunda  
• 9:30 AM - From Nallurhalli to TTMC

💡 *Tip:* Shuttles run every 30 minutes during peak hours. Share your location for personalized timing! 📍

Need anything else? 😊`;
    }

    generateTrafficResponse(hour) {
        if ((hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20)) {
            return `🚦 *Traffic Update*

⚠️ Currently in peak hours - expect moderate traffic
⏱️ Estimated delay: 5-10 minutes
🚗 Average speed: 20 km/h on main route

💡 *Recommendations:*
• Allow extra 10 minutes for travel
• Consider Metro + auto as alternative
• Next update in 15 minutes

Stay safe! 🚌`;
        } else {
            return `🚦 *Traffic Update*

✅ Traffic conditions: Light to moderate
⏱️ No significant delays expected
🚗 Normal shuttle timings in effect

Perfect time to travel! 😊🚌`;
        }
    }

    generateScheduleResponse() {
        return `📋 *Shuttle Schedule*

🌅 *Morning (7AM-12PM):* Every 30 minutes
🌞 *Afternoon (12PM-5PM):* Every 45 minutes  
🌆 *Evening (5PM-8PM):* Every 30 minutes
🌙 *Night (8PM-11PM):* Every 45 minutes

🗓️ *Service Days:* Monday to Sunday
🛣️ *Route:* Rotunda ↔ Nallurhalli Metro ↔ TTMC

Use /next for real-time departures! 🚌`;
    }

    generateLocationResponse() {
        return `📍 *Shuttle Stop Locations*

🚏 **Rotunda**
📧 Kasturba Road, Near Central Mall
🏢 Landmarks: UB City Mall, Metro Station

🚏 **Nallurhalli Metro**  
📧 Nallurhalli, Whitefield
🏢 Landmarks: Metro Station, Forum Mall

🚏 **TTMC (Tin Factory)**
📧 Tin Factory, Whitefield  
🏢 Landmarks: Bus Terminal, Railway Station

💡 Share your live location for personalized directions! 📱`;
    }

    generateRouteResponse() {
        return `🗺️ *Shuttle Route Information*

**Main Route:**
Rotunda → Nallurhalli Metro → TTMC Bus Stand

⏱️ **Travel Times:**
• Rotunda to Nallurhalli: ~15 minutes
• Nallurhalli to TTMC: ~10 minutes  
• Full route: ~25 minutes

🚌 **Service Type:** Circular route with stops at all three locations

💡 Need specific directions? Share your location! 📍`;
    }

    generateDelayInquiryResponse(hour) {
        if ((hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20)) {
            return `⏰ *Delay Status*

Currently in peak hours, so yes - there might be slight delays of 5-10 minutes due to traffic.

🚦 *Current situation:*
• Moderate traffic on main route
• Shuttles running but with expected delays
• Alternative: Metro + auto might be faster

I'll keep you updated! 📱`;
        } else {
            return `✅ *No significant delays*

Shuttles are running on time! Current traffic is light and no major delays expected.

Perfect time to travel! 🚌😊`;
        }
    }

    generateHelpfulFallback(query) {
        return `🤖 I'd love to help you with shuttle information!

I can assist with:
🚌 Schedule & timing queries
📍 Location & directions  
🚦 Traffic & delay updates
🗺️ Route information

*Try asking:*
• "When is the next shuttle?"
• "What's the traffic like?"
• "Where are the shuttle stops?"

What would you like to know? 😊`;
    }

    /**
     * Fallback processing using rule-based intent recognition
     */
    async processWithFallback(userId, query, context) {
        const intent = this.extractIntent(query);
        const confidence = this.calculateConfidence(query, intent);
        
        let response;
        
        switch (intent) {
            case 'schedule':
                response = this.generateScheduleResponse();
                break;
            case 'location':
                response = this.generateLocationResponse();
                break;
            case 'traffic':
                response = this.generateTrafficResponse(new Date().getHours());
                break;
            case 'route':
                response = this.generateRouteResponse();
                break;
            default:
                response = this.generateHelpfulFallback(query);
        }
        
        return {
            response: response,
            source: 'fallback',
            intent: intent,
            confidence: confidence
        };
    }

    /**
     * Extract intent from query using pattern matching
     */
    extractIntent(query) {
        const lowerQuery = query.toLowerCase();
        
        for (const [intent, patterns] of Object.entries(this.intentPatterns)) {
            if (patterns.some(pattern => lowerQuery.includes(pattern))) {
                return intent;
            }
        }
        
        return 'general';
    }

    /**
     * Calculate confidence score for intent recognition
     */
    calculateConfidence(query, intent) {
        const patterns = this.intentPatterns[intent] || [];
        const lowerQuery = query.toLowerCase();
        
        const matchCount = patterns.filter(pattern => lowerQuery.includes(pattern)).length;
        return Math.min(matchCount / patterns.length * 0.8, 0.9);
    }

    /**
     * Manage conversation context for multi-turn conversations
     */
    updateConversationContext(userId, message, metadata = {}) {
        if (!this.conversationContext.has(userId)) {
            this.conversationContext.set(userId, {
                history: [],
                lastActivity: new Date(),
                preferences: {}
            });
        }
        
        const context = this.conversationContext.get(userId);
        context.history.push({
            message: message,
            timestamp: new Date(),
            metadata: metadata
        });
        
        // Keep only last 10 messages to prevent memory issues
        if (context.history.length > 10) {
            context.history = context.history.slice(-10);
        }
        
        context.lastActivity = new Date();
    }

    /**
     * Get conversation history for context-aware responses
     */
    getConversationHistory(userId) {
        const context = this.conversationContext.get(userId);
        return context ? context.history : [];
    }

    /**
     * Check if Azure OpenAI is properly configured
     */
    isAzureOpenAIConfigured() {
        // First check new Azure AI Agent Manager
        if (this.azureAIManager && this.azureAIManager.openaiClient) {
            return true;
        }
        
        // Fallback to legacy check
        return this.azureOpenAIConfig.apiKey && 
               this.azureOpenAIConfig.endpoint && 
               this.azureOpenAIConfig.deploymentName &&
               this.azureOpenAIConfig.apiKey !== 'your-api-key';
    }

    /**
     * Get configuration status
     */
    getConfigurationStatus() {
        return {
            azureAIAgentManager: !!this.azureAIManager,
            azureOpenAIConfigured: this.isAzureOpenAIConfigured(),
            azureSearchConfigured: !!(this.azureAIManager && this.azureAIManager.searchClient),
            azureStudioConfigured: !!(this.azureAIManager && this.azureAIManager.aiStudioClient),
            legacyMode: !this.azureAIManager || !this.azureAIManager.openaiClient
        };
    }

    /**
     * Clear conversation history for a user
     */
    clearConversationHistory(userId) {
        this.conversationContext.delete(userId);
        if (this.azureAIManager) {
            this.azureAIManager.clearConversationHistory(userId);
        }
    }

    /**
     * Generate error response
     */
    generateErrorResponse() {
        return {
            response: "I'm having trouble understanding that right now. Can you try asking in a different way? 🤔\n\nOr use these commands:\n• /schedule - View timetable\n• /next - Next departures\n• /help - All options",
            source: 'error',
            intent: 'error',
            confidence: 0.0
        };
    }

    /**
     * Analyze sentiment for feedback processing
     */
    analyzeSentiment(text) {
        const positiveWords = ['good', 'great', 'excellent', 'love', 'awesome', 'perfect', 'amazing'];
        const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'worst', 'horrible', 'delayed'];
        
        const lowerText = text.toLowerCase();
        const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
        const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
        
        if (positiveCount > negativeCount) return 'positive';
        if (negativeCount > positiveCount) return 'negative';
        return 'neutral';
    }

    /**
     * Get AI processing statistics
     */
    getStats() {
        const basicStats = {
            activeConversations: this.conversationContext.size,
            azureOpenAIConfigured: this.isAzureOpenAIConfigured(),
            totalIntentPatterns: Object.keys(this.intentPatterns).length,
            configurationStatus: this.getConfigurationStatus()
        };

        // Add Azure AI Manager analytics if available
        if (this.azureAIManager) {
            return {
                ...basicStats,
                azureAIAnalytics: this.azureAIManager.getAIAnalytics ? 
                    this.azureAIManager.getAIAnalytics() : null
            };
        }

        return basicStats;
    }
}

export default AIQueryProcessor;