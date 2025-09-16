/**
 * Azure AI Agent Integration
 * Connects to Azure AI services including Copilot Studio and Azure OpenAI
 */

import axios from 'axios';

class AzureAIAgentManager {
    constructor(config = {}) {
        // Azure AI Configuration
        this.config = {
            // Azure OpenAI Service
            openai: {
                endpoint: process.env.AZURE_OPENAI_ENDPOINT || config.openai?.endpoint,
                apiKey: process.env.AZURE_OPENAI_API_KEY || config.openai?.apiKey,
                deploymentName: process.env.AZURE_OPENAI_DEPLOYMENT || config.openai?.deploymentName || 'gpt-4o',
                apiVersion: '2024-02-15-preview'
            },
            
            // Azure AI Studio
            aiStudio: {
                endpoint: process.env.AZURE_AI_STUDIO_ENDPOINT || config.aiStudio?.endpoint,
                apiKey: process.env.AZURE_AI_STUDIO_API_KEY || config.aiStudio?.apiKey,
                projectId: process.env.AZURE_AI_PROJECT_ID || config.aiStudio?.projectId
            },
            
            // Copilot Studio (if using)
            copilotStudio: {
                endpoint: process.env.COPILOT_STUDIO_ENDPOINT || config.copilotStudio?.endpoint,
                apiKey: process.env.COPILOT_STUDIO_API_KEY || config.copilotStudio?.apiKey,
                botId: process.env.COPILOT_BOT_ID || config.copilotStudio?.botId
            },
            
            // Azure AI Search (for knowledge base)
            aiSearch: {
                endpoint: process.env.AZURE_SEARCH_ENDPOINT || config.aiSearch?.endpoint,
                apiKey: process.env.AZURE_SEARCH_API_KEY || config.aiSearch?.apiKey,
                indexName: process.env.AZURE_SEARCH_INDEX || config.aiSearch?.indexName || 'shuttle-knowledge'
            }
        };
        
        // Initialize axios instances for different services
        this.openaiClient = this.createOpenAIClient();
        this.aiStudioClient = this.createAIStudioClient();
        this.searchClient = this.createSearchClient();
        
        // Conversation history (in production, use Redis/CosmosDB)
        this.conversationHistory = new Map();
        
        // Knowledge base cache
        this.knowledgeBase = {
            shuttleRoutes: [],
            schedules: {},
            locations: [],
            trafficPatterns: {}
        };
        
        console.log('🤖 Azure AI Agent Manager initialized');
        this.validateConfiguration();
    }

    // === CONFIGURATION & SETUP ===

    validateConfiguration() {
        const validations = [];
        
        if (this.config.openai.endpoint && this.config.openai.apiKey) {
            validations.push('✅ Azure OpenAI configured');
        } else {
            validations.push('⚠️ Azure OpenAI not configured');
        }
        
        if (this.config.aiStudio.endpoint && this.config.aiStudio.apiKey) {
            validations.push('✅ Azure AI Studio configured');
        } else {
            validations.push('⚠️ Azure AI Studio not configured');
        }
        
        if (this.config.aiSearch.endpoint && this.config.aiSearch.apiKey) {
            validations.push('✅ Azure AI Search configured');
        } else {
            validations.push('⚠️ Azure AI Search not configured');
        }
        
        console.log('🔧 Azure AI Configuration:', validations.join(', '));
    }

    createOpenAIClient() {
        if (!this.config.openai.endpoint || !this.config.openai.apiKey) {
            return null;
        }
        
        return axios.create({
            baseURL: `${this.config.openai.endpoint}/openai/deployments/${this.config.openai.deploymentName}`,
            headers: {
                'api-key': this.config.openai.apiKey,
                'Content-Type': 'application/json'
            },
            timeout: 30000
        });
    }

    createAIStudioClient() {
        if (!this.config.aiStudio.endpoint || !this.config.aiStudio.apiKey) {
            return null;
        }
        
        return axios.create({
            baseURL: this.config.aiStudio.endpoint,
            headers: {
                'Ocp-Apim-Subscription-Key': this.config.aiStudio.apiKey,
                'Content-Type': 'application/json'
            },
            timeout: 30000
        });
    }

    createSearchClient() {
        if (!this.config.aiSearch.endpoint || !this.config.aiSearch.apiKey) {
            return null;
        }
        
        return axios.create({
            baseURL: `${this.config.aiSearch.endpoint}/indexes/${this.config.aiSearch.indexName}`,
            headers: {
                'api-key': this.config.aiSearch.apiKey,
                'Content-Type': 'application/json'
            },
            timeout: 15000
        });
    }

    // === AZURE OPENAI INTEGRATION ===

    async generateAIResponse(userId, message, context = {}) {
        if (!this.openaiClient) {
            return this.generateFallbackResponse(message, context);
        }

        try {
            // Get conversation history
            const history = this.getConversationHistory(userId);
            
            // Build system prompt with shuttle-specific context
            const systemPrompt = this.buildSystemPrompt(context);
            
            // Prepare messages for OpenAI
            const messages = [
                { role: 'system', content: systemPrompt },
                ...history.slice(-10), // Keep last 10 exchanges
                { role: 'user', content: message }
            ];

            const response = await this.openaiClient.post('/chat/completions', {
                messages: messages,
                max_tokens: 800,
                temperature: 0.7,
                top_p: 0.9,
                frequency_penalty: 0.0,
                presence_penalty: 0.0
            }, {
                params: {
                    'api-version': this.config.openai.apiVersion
                }
            });

            const aiResponse = response.data.choices[0].message.content;
            
            // Update conversation history
            this.updateConversationHistory(userId, message, aiResponse);
            
            return {
                response: aiResponse,
                source: 'azure_openai',
                confidence: 0.9,
                metadata: {
                    model: this.config.openai.deploymentName,
                    tokens_used: response.data.usage.total_tokens
                }
            };

        } catch (error) {
            console.error('Azure OpenAI error:', error.response?.data || error.message);
            return this.generateFallbackResponse(message, context);
        }
    }

    buildSystemPrompt(context = {}) {
        const currentTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        
        return `You are an intelligent WhatsApp assistant for the Republic of Whitefield Shuttle Service in Bangalore, India.

CURRENT CONTEXT:
- Time: ${currentTime}
- Service Route: Rotunda Circle → Nallurhalli Metro → TTMC
- Your personality: Helpful, friendly, and informative
- Traffic Status: ${context.trafficStatus || 'Normal'}
- Weather: ${context.weather || 'Clear'}

CAPABILITIES:
- Provide shuttle schedule and timing information
- Help with route planning and directions
- Share real-time traffic updates
- Assist with location-based queries
- Handle emergency situations with appropriate urgency

SHUTTLE SERVICE DETAILS:
- Operating Hours: 6:00 AM to 11:00 PM (Monday-Sunday)
- Route: Rotunda Circle → Nallurhalli Metro → TTMC (25-30 minutes)
- Frequency: Every 15-20 minutes during peak hours, 20-30 minutes off-peak
- Fare: ₹30-50 depending on distance

RESPONSE GUIDELINES:
- Be concise but informative
- Use Indian English and local context
- Include relevant emojis for better engagement
- Provide specific timing when possible
- If uncertain, clearly state limitations
- For emergencies, prioritize safety information
- Mention traffic delays when relevant

Always be helpful and remember this is a real shuttle service that people depend on for their daily commute.`;
    }

    // === AZURE AI SEARCH INTEGRATION ===

    async searchKnowledgeBase(query) {
        if (!this.searchClient) {
            return this.searchLocalKnowledge(query);
        }

        try {
            const response = await this.searchClient.post('/docs/search', {
                search: query,
                top: 5,
                searchFields: 'content,title,category',
                select: 'title,content,category,confidence',
                highlightFields: 'content',
                queryType: 'semantic'
            }, {
                params: {
                    'api-version': '2023-11-01'
                }
            });

            return response.data.value.map(result => ({
                title: result.title,
                content: result.content,
                category: result.category,
                relevance: result['@search.score']
            }));

        } catch (error) {
            console.error('Azure Search error:', error.response?.data || error.message);
            return this.searchLocalKnowledge(query);
        }
    }

    searchLocalKnowledge(query) {
        // Fallback local knowledge search
        const localKnowledge = [
            {
                title: 'Shuttle Route Information',
                content: 'The shuttle operates from Rotunda Circle to TTMC via Nallurhalli Metro. Journey time is approximately 25-30 minutes.',
                category: 'route',
                relevance: 0.8
            },
            {
                title: 'Operating Hours',
                content: 'Shuttle service runs from 6:00 AM to 11:00 PM, Monday through Sunday.',
                category: 'schedule',
                relevance: 0.7
            },
            {
                title: 'Fare Information',
                content: 'Shuttle fare ranges from ₹30 to ₹50 depending on the distance traveled.',
                category: 'fare',
                relevance: 0.6
            }
        ];

        const lowerQuery = query.toLowerCase();
        return localKnowledge.filter(item => 
            item.content.toLowerCase().includes(lowerQuery) ||
            item.title.toLowerCase().includes(lowerQuery)
        );
    }

    // === CONVERSATION MANAGEMENT ===

    getConversationHistory(userId) {
        return this.conversationHistory.get(userId) || [];
    }

    updateConversationHistory(userId, userMessage, aiResponse) {
        const history = this.getConversationHistory(userId);
        
        history.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: aiResponse }
        );
        
        // Keep only last 20 messages (10 exchanges)
        if (history.length > 20) {
            history.splice(0, history.length - 20);
        }
        
        this.conversationHistory.set(userId, history);
    }

    clearConversationHistory(userId) {
        this.conversationHistory.delete(userId);
    }

    // === ENHANCED CAPABILITIES ===

    async processComplexQuery(userId, message, context = {}) {
        try {
            // First, search knowledge base for relevant information
            const knowledgeResults = await this.searchKnowledgeBase(message);
            
            // Enhance context with knowledge base results
            const enhancedContext = {
                ...context,
                knowledgeBase: knowledgeResults.slice(0, 3), // Top 3 results
                hasRelevantKnowledge: knowledgeResults.length > 0
            };
            
            // Generate AI response with enhanced context
            const aiResult = await this.generateAIResponse(userId, message, enhancedContext);
            
            // Add knowledge base references if relevant
            if (knowledgeResults.length > 0 && aiResult.confidence > 0.7) {
                aiResult.references = knowledgeResults.map(r => r.title);
            }
            
            return aiResult;
            
        } catch (error) {
            console.error('Complex query processing error:', error);
            return this.generateFallbackResponse(message, context);
        }
    }

    generateFallbackResponse(message, context = {}) {
        // Rule-based fallback responses
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('schedule') || lowerMessage.includes('time')) {
            return {
                response: "🚌 The shuttle runs from 6:00 AM to 11:00 PM. During peak hours (7-10 AM, 5-8 PM), shuttles run every 15-20 minutes. During off-peak hours, every 20-30 minutes.\n\nUse /next for upcoming departures or /schedule for full timetable.",
                source: 'fallback',
                confidence: 0.6
            };
        }
        
        if (lowerMessage.includes('route') || lowerMessage.includes('direction')) {
            return {
                response: "🗺️ Our shuttle route: Rotunda Circle → Nallurhalli Metro → TTMC\n\nJourney time: 25-30 minutes\nFare: ₹30-50 based on distance\n\nUse /route for detailed stop information.",
                source: 'fallback',
                confidence: 0.6
            };
        }
        
        if (lowerMessage.includes('traffic') || lowerMessage.includes('delay')) {
            return {
                response: `🚦 Current traffic status: ${context.trafficStatus || 'Normal'}\n\nFor real-time traffic updates, use /traffic command or share your location for personalized timing.`,
                source: 'fallback',
                confidence: 0.5
            };
        }
        
        return {
            response: "🤖 I'm here to help with shuttle information! Try asking about:\n• Schedule & timing (/schedule)\n• Route information (/route)\n• Next departures (/next)\n• Traffic updates (/traffic)\n\nOr just ask naturally like 'When is the next shuttle?'",
            source: 'fallback',
            confidence: 0.4
        };
    }

    // === ANALYTICS & MONITORING ===

    async getAIAnalytics() {
        return {
            totalConversations: this.conversationHistory.size,
            averageConversationLength: this.calculateAverageConversationLength(),
            azureOpenAIConfigured: !!this.openaiClient,
            aiSearchConfigured: !!this.searchClient,
            aiStudioConfigured: !!this.aiStudioClient,
            fallbackUsageRate: this.calculateFallbackUsage()
        };
    }

    calculateAverageConversationLength() {
        const conversations = Array.from(this.conversationHistory.values());
        if (conversations.length === 0) return 0;
        
        const totalMessages = conversations.reduce((sum, conv) => sum + conv.length, 0);
        return totalMessages / conversations.length;
    }

    calculateFallbackUsage() {
        // This would track usage in production
        return this.openaiClient ? 0.1 : 1.0;
    }

    // === UTILITY METHODS ===

    async testConnections() {
        const results = {
            azureOpenAI: false,
            aiSearch: false,
            aiStudio: false
        };

        // Test Azure OpenAI
        if (this.openaiClient) {
            try {
                await this.openaiClient.post('/chat/completions', {
                    messages: [{ role: 'user', content: 'test' }],
                    max_tokens: 1
                }, {
                    params: { 'api-version': this.config.openai.apiVersion }
                });
                results.azureOpenAI = true;
            } catch (error) {
                console.warn('Azure OpenAI connection test failed:', error.response?.status);
            }
        }

        // Test Azure AI Search
        if (this.searchClient) {
            try {
                await this.searchClient.get('/docs/$count', {
                    params: { 'api-version': '2023-11-01' }
                });
                results.aiSearch = true;
            } catch (error) {
                console.warn('Azure AI Search connection test failed:', error.response?.status);
            }
        }

        return results;
    }
}

export default AzureAIAgentManager;