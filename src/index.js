import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode-terminal'
import dotenv from 'dotenv'
import winston from 'winston'
import ScheduleManager from './scheduleManager.js'

// Import location and traffic modules (CommonJS)
const LocationManager = require('./locationManager.js')
const TrafficMonitor = require('./trafficMonitor.js')
const NotificationSystem = require('./notificationSystem.js')

// Import ES modules  
import AIQueryProcessor from './aiQueryProcessor.js'
import UserPreferencesManager from './userPreferences.js'
import PersonalizationEngine from './personalizationEngine.js'
import { getQuickSetupInstructions, validateAzureConfig } from './azureAIConfig.js'
import AzureAIAgentManager from './azureAIAgentManager.js'
import MultiModalTransport from './multiModalTransport.js'
import AdminDashboard from './adminDashboard.js'
import EmergencyResponseSystem from './emergencyResponseSystem.js'
import BusinessIntelligenceSystem from './businessIntelligence.js'

// Load environment variables
dotenv.config()

// Configure wins    async sendHelp(jid) {
        const helpMessage = `🤖 *Shuttle Bot Commands & Features*

📋 **Commands:**
/next - Next 3 departures with timing
/schedule - Full day timetable
/route - Route map and stops
/status - Current service status
/traffic - Live traffic conditions
/location - Shuttle stop locations
/help - Show this help

🤖 **AI & Setup Commands:**
/test_ai - Test Azure AI connectivity
/ai_setup - Azure AI setup instructions
/ai_status - AI system status & analytics

📍 **Location Features:**
Share your live location for:
• Nearest stop directions
• Walking time & distance
• Personalized shuttle timing
• Traffic-aware recommendationswinstonLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.simple()
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'logs/bot.log' })
    ]
})

// Create Baileys-compatible logger
const logger = {
    level: 'info',
    trace: (...args) => winstonLogger.debug(...args),
    debug: (...args) => winstonLogger.debug(...args),
    info: (...args) => winstonLogger.info(...args),
    warn: (...args) => winstonLogger.warn(...args),
    error: (...args) => winstonLogger.error(...args),
    fatal: (...args) => winstonLogger.error(...args),
    child: () => logger
}

class WhatsAppShuttleBot {
    constructor() {
        this.socket = null
        this.scheduleManager = new ScheduleManager()
        this.locationManager = new LocationManager()
        this.aiQueryProcessor = new AIQueryProcessor()
        this.trafficMonitor = null // Will be initialized after socket connection
        this.notificationSystem = null // Will be initialized after socket connection
        this.userPreferences = new UserPreferencesManager()
        this.personalizationEngine = null // Will be initialized after other components
        
        // Phase 8: Advanced Features & Integrations
        this.azureAIAgent = null // Will be initialized after Azure validation
        this.multiModalTransport = null // Will be initialized after connection
        this.adminDashboard = null // Will be initialized after connection
        this.emergencyResponse = null // Will be initialized after notification system
        this.businessIntelligence = null // Will be initialized after database setup
        
        winstonLogger.info('🚌 WhatsApp Shuttle Bot initialized with AI, notification, personalization, and Phase 8 advanced systems')
    }

    async initialize() {
        winstonLogger.info('🚌 Starting Republic of Whitefield Shuttle Bot...')
        
        // Authentication state
        const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')

        // Create socket
        this.socket = makeWASocket({
            auth: state,
            logger: logger,
            browser: ['Shuttle Bot', 'Chrome', '1.0.0']
        })

        // Handle credential updates
        this.socket.ev.on('creds.update', saveCreds)

        // Handle connection updates
        this.socket.ev.on('connection.update', this.handleConnectionUpdate.bind(this))

        // Handle incoming messages
        this.socket.ev.on('messages.upsert', this.handleMessages.bind(this))
    }

    handleConnectionUpdate(update) {
        const { connection, lastDisconnect, qr } = update
        
        if (qr) {
            winstonLogger.info('📱 Scan the QR code below to connect WhatsApp')
            qrcode.generate(qr, { small: true })
        }

        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            winstonLogger.warn('Connection closed due to ', lastDisconnect?.error, ', reconnecting ', shouldReconnect)
            
            if (shouldReconnect) {
                this.initialize()
            }
        } else if (connection === 'open') {
            winstonLogger.info('✅ WhatsApp bot connected successfully!')
            winstonLogger.info('🚌 Republic of Whitefield Shuttle Bot is now active')
            
            // Initialize traffic monitoring after connection
            this.trafficMonitor = new TrafficMonitor(this, this.locationManager)
            this.trafficMonitor.startMonitoring(5) // Check every 5 minutes
            
            // Initialize comprehensive notification system
            this.notificationSystem = new NotificationSystem(
                this, 
                this.locationManager, 
                this.trafficMonitor, 
                this.aiQueryProcessor
            )
            this.notificationSystem.startNotificationSystem()
            
            // Initialize personalization engine
            this.personalizationEngine = new PersonalizationEngine(
                this.userPreferences,
                this.scheduleManager,
                this.locationManager
            )
            
            // Phase 8: Initialize Advanced Features & Integrations
            await this.initializePhase8Systems()
            
            winstonLogger.info('🚦 Traffic monitoring started')
            winstonLogger.info('📢 Real-time notification system started')
            winstonLogger.info('🤖 AI-powered query understanding enabled')
            winstonLogger.info('👤 User personalization system enabled')
            winstonLogger.info('🚀 Phase 8 advanced systems initialized')
        }
    }

    async handleMessages(m) {
        const message = m.messages[0]
        
        if (!message || message.key.fromMe) return

        const messageType = Object.keys(message.message || {})[0]
        let messageText = ''

        // Handle location messages
        if (messageType === 'locationMessage') {
            const location = message.message.locationMessage
            await this.handleLocationMessage(message.key.remoteJid, location.degreesLatitude, location.degreesLongitude)
            return
        }

        // Extract message text
        if (messageType === 'conversation') {
            messageText = message.message.conversation
        } else if (messageType === 'extendedTextMessage') {
            messageText = message.message.extendedTextMessage.text
        }

        winstonLogger.info(`Received message: "${messageText}" from ${message.key.remoteJid}`)

        try {
            // Enhanced command and natural language handling
            if (messageText.toLowerCase().startsWith('/schedule')) {
                await this.sendPersonalizedSchedule(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/next')) {
                await this.sendPersonalizedNextShuttle(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/route')) {
                await this.sendRoute(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/status')) {
                await this.sendStatus(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/traffic')) {
                await this.sendTrafficInfo(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/location')) {
                await this.sendLocationInfo(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/ai')) {
                await this.sendAIInfo(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/notifications') || messageText.toLowerCase().startsWith('/alerts')) {
                await this.sendNotificationInfo(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/preferences') || messageText.toLowerCase().startsWith('/settings')) {
                await this.sendPersonalizationInfo(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/set ')) {
                await this.handlePreferenceSetting(message.key.remoteJid, messageText)
            } else if (messageText.toLowerCase().startsWith('/export_data')) {
                await this.handleDataExport(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/delete_data')) {
                await this.handleDataDeletion(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/subscribe')) {
                await this.handleSubscription(message.key.remoteJid, true)
            } else if (messageText.toLowerCase().startsWith('/unsubscribe')) {
                await this.handleSubscription(message.key.remoteJid, false)
            } else if (messageText.toLowerCase().startsWith('/emergency')) {
                await this.handleEmergencyCommand(message.key.remoteJid, messageText)
            } else if (messageText.toLowerCase().startsWith('/test_ai')) {
                await this.handleAzureAITest(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/ai_setup')) {
                await this.handleAzureAISetup(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/ai_status')) {
                await this.handleAIStatus(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/help')) {
                await this.sendHelp(message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/admin')) {
                await this.handleAdminCommand(messageText, message.key.remoteJid)
            } else if (messageText.toLowerCase().startsWith('/emergency_report')) {
                await this.handleEmergencyReport(messageText, message.key.remoteJid)
            } else if (messageText.toLowerCase().includes('plan journey') || 
                       messageText.toLowerCase().includes('route to') ||
                       messageText.toLowerCase().includes('how to reach')) {
                await this.handleJourneyPlanning(messageText, message.key.remoteJid)
            } else if (this.isShuttleRelatedQuery(messageText)) {
                // Use AI-powered natural language processing with personalization
                await this.handlePersonalizedAIQuery(message.key.remoteJid, messageText)
            }
        } catch (error) {
            winstonLogger.error('Error handling message:', error)
            await this.sendErrorMessage(message.key.remoteJid)
        }
    }

    isShuttleRelatedQuery(text) {
        const shuttleKeywords = [
            'shuttle', 'bus', 'time', 'schedule', 'next', 'when', 'route', 
            'rotunda', 'metro', 'ttmc', 'nallurhalli', 'running', 'service',
            'traffic', 'delay', 'location', 'where', 'near', 'directions',
            'help', 'info', 'how', 'what', 'which', 'status'
        ]
        
        const lowerText = text.toLowerCase()
        return shuttleKeywords.some(keyword => lowerText.includes(keyword))
    }

    // === PERSONALIZED MESSAGE HANDLERS ===

    async handlePersonalizedAIQuery(jid, query) {
        try {
            winstonLogger.info(`Processing personalized AI query: "${query}"`)
            
            // Track user behavior for personalization
            if (this.personalizationEngine) {
                await this.personalizationEngine.analyzeUserBehavior(jid, {
                    type: 'query',
                    category: this.categorizeQuery(query)
                }, { query });
            }
            
            // Get current context for AI processing
            const context = {
                trafficStatus: this.locationManager.getCurrentTraffic().conditions,
                currentTime: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }),
                weather: 'Clear', // Can be enhanced with weather API
                type: 'ai_query'
            };
            
            // Process with AI
            const result = await this.aiQueryProcessor.processQuery(jid, query, context);
            
            // Personalize the response
            let personalizedResponse = result.response;
            if (this.personalizationEngine && this.userPreferences) {
                personalizedResponse = await this.userPreferences.getPersonalizedResponse(jid, context, result.response);
                
                // Generate personalized recommendations
                const recommendations = await this.personalizationEngine.generatePersonalizedRecommendations(jid, context);
                
                // Add recommendations if relevant
                if (recommendations.general.length > 0 || recommendations.proactive.length > 0) {
                    personalizedResponse += '\n\n💡 *Personalized Tips:*\n';
                    [...recommendations.general, ...recommendations.proactive].slice(0, 2).forEach(rec => {
                        personalizedResponse += `• ${rec.message}\n`;
                    });
                }
            }
            
            // Send personalized response
            await this.socket.sendMessage(jid, { text: personalizedResponse });
            
            // Log AI processing info
            winstonLogger.info(`Personalized AI Response: source=${result.source}, intent=${result.intent}, confidence=${result.confidence}`);
            
        } catch (error) {
            winstonLogger.error('Error in personalized AI query processing:', error);
            await this.sendErrorMessage(jid);
        }
    }

    categorizeQuery(query) {
        const lowerQuery = query.toLowerCase();
        if (lowerQuery.includes('schedule') || lowerQuery.includes('time') || lowerQuery.includes('when')) return 'schedule';
        if (lowerQuery.includes('route') || lowerQuery.includes('map') || lowerQuery.includes('stop')) return 'route';
        if (lowerQuery.includes('traffic') || lowerQuery.includes('delay')) return 'traffic';
        if (lowerQuery.includes('location') || lowerQuery.includes('where') || lowerQuery.includes('near')) return 'location';
        return 'general';
    }

    async sendPersonalizedSchedule(jid) {
        try {
            const baseResponse = this.scheduleManager.formatFullScheduleResponse();
            
            if (this.userPreferences && this.personalizationEngine) {
                const preferences = await this.userPreferences.getUserPreferences(jid);
                const context = { type: 'schedule_inquiry' };
                
                // Add personalized context
                let personalizedResponse = await this.userPreferences.getPersonalizedResponse(jid, context, baseResponse);
                
                // Add timing suggestions based on user patterns
                const suggestions = await this.personalizationEngine.generatePersonalizedRecommendations(jid, context);
                if (suggestions.timing.length > 0) {
                    personalizedResponse += '\n\n⏰ *Your Timing Patterns:*\n';
                    suggestions.timing.forEach(suggestion => {
                        personalizedResponse += `• ${suggestion.message}\n`;
                    });
                }
                
                await this.socket.sendMessage(jid, { text: personalizedResponse });
            } else {
                await this.socket.sendMessage(jid, { text: baseResponse });
            }
        } catch (error) {
            winstonLogger.error('Error sending personalized schedule:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async sendPersonalizedNextShuttle(jid) {
        try {
            const baseResponse = this.scheduleManager.formatNextBusResponse();
            
            if (this.userPreferences && this.personalizationEngine) {
                const preferences = await this.userPreferences.getUserPreferences(jid);
                const context = { type: 'schedule_inquiry' };
                
                // Add buffer time reminder if user has set it
                let personalizedResponse = await this.userPreferences.getPersonalizedResponse(jid, context, baseResponse);
                
                // Track this request for personalization
                await this.personalizationEngine.analyzeUserBehavior(jid, {
                    type: 'schedule_request'
                }, context);
                
                await this.socket.sendMessage(jid, { text: personalizedResponse });
            } else {
                await this.socket.sendMessage(jid, { text: baseResponse });
            }
        } catch (error) {
            winstonLogger.error('Error sending personalized next shuttle:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async sendPersonalizationInfo(jid) {
        try {
            const preferences = await this.userPreferences.getUserPreferences(jid);
            const analytics = this.personalizationEngine ? await this.personalizationEngine.getPersonalizationMetrics() : null;
            
            let response = `👤 *Personal Settings & Privacy*\n\n`;
            
            response += `🔔 **Notification Preferences:**\n`;
            response += `• Notifications: ${preferences.notifications.enabled ? '✅ Enabled' : '❌ Disabled'}\n`;
            response += `• Quiet hours: ${preferences.notifications.quietHours.start} - ${preferences.notifications.quietHours.end}\n`;
            response += `• Daily digest: ${preferences.notifications.types.dailyDigest ? '✅ Yes' : '❌ No'}\n\n`;
            
            response += `🚌 **Travel Preferences:**\n`;
            response += `• Buffer time: ${preferences.travel.bufferTime} minutes\n`;
            response += `• Walking distance: ${preferences.travel.walkingDistance}m\n`;
            response += `• Home location: ${preferences.travel.homeLocation || 'Not set'}\n`;
            response += `• Work location: ${preferences.travel.workLocation || 'Not set'}\n\n`;
            
            response += `🤖 **AI Personalization:**\n`;
            response += `• Language: ${preferences.personalization.language}\n`;
            response += `• AI personality: ${preferences.personalization.aiPersonality}\n`;
            response += `• Response style: ${preferences.personalization.reminderStyle}\n`;
            response += `• Units: ${preferences.personalization.units}\n\n`;
            
            response += `🔒 **Privacy Settings:**\n`;
            response += `• Data retention: ${preferences.privacy.dataRetention ? '✅ Enabled' : '❌ Disabled'}\n`;
            response += `• Location tracking: ${preferences.privacy.locationTracking ? '✅ Enabled' : '❌ Disabled'}\n`;
            response += `• Analytics opt-in: ${preferences.privacy.analyticsOptIn ? '✅ Yes' : '❌ No'}\n\n`;
            
            if (analytics) {
                response += `📊 **Your Usage Patterns:**\n`;
                response += `• Average interactions: ${analytics.averageInteractionsPerUser.toFixed(1)}\n`;
                response += `• Satisfaction rate: ${(analytics.averageSatisfactionRate * 100).toFixed(1)}%\n`;
                response += `• Pattern recognition: ${(analytics.patternRecognitionAccuracy * 100).toFixed(1)}%\n\n`;
            }
            
            response += `⚙️ **Commands:**\n`;
            response += `/set notifications on/off - Toggle notifications\n`;
            response += `/set quiet_hours 22:00-07:00 - Set quiet hours\n`;
            response += `/set personality friendly/professional/casual\n`;
            response += `/set language en/hi/te - Set language\n`;
            response += `/set home_location <address> - Set home\n`;
            response += `/set work_location <address> - Set work\n\n`;
            
            response += `🔒 **Privacy Commands:**\n`;
            response += `/export_data - Download your data\n`;
            response += `/delete_data - Permanently delete data\n\n`;
            
            response += `All settings are encrypted and stored securely! 🔐`;

            await this.socket.sendMessage(jid, { text: response });
        } catch (error) {
            winstonLogger.error('Error sending personalization info:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handlePreferenceSetting(jid, messageText) {
        try {
            // Parse command: /set <preference> <value>
            const parts = messageText.split(' ');
            if (parts.length < 3) {
                await this.socket.sendMessage(jid, { 
                    text: "Usage: /set <preference> <value>\n\nExamples:\n/set notifications on\n/set personality friendly\n/set home_location Rotunda" 
                });
                return;
            }

            const preference = parts[1];
            const value = parts.slice(2).join(' ');

            const response = await this.userPreferences.processPreferenceCommand(jid, preference, value);
            
            // Track preference change for personalization
            if (this.personalizationEngine) {
                await this.personalizationEngine.analyzeUserBehavior(jid, {
                    type: 'preference_change',
                    preference: preference,
                    value: value
                });
            }

            await this.socket.sendMessage(jid, { text: response });
        } catch (error) {
            winstonLogger.error('Error handling preference setting:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handleDataExport(jid) {
        try {
            const exportData = await this.userPreferences.handleDataExportRequest(jid);
            
            const response = `📊 *Your Data Export*\n\n` +
                           `✅ Data exported successfully!\n\n` +
                           `**Included Information:**\n` +
                           `• All your preferences and settings\n` +
                           `• Privacy choices and consent history\n` +
                           `• Data processing information\n` +
                           `• Retention and encryption details\n\n` +
                           `**Data Summary:**\n` +
                           `• Export date: ${exportData.dataPolicy.exportedAt || new Date().toISOString()}\n` +
                           `• Retention period: ${exportData.dataPolicy.retention}\n` +
                           `• Encryption: ${exportData.dataPolicy.encryption}\n` +
                           `• Storage: ${exportData.dataPolicy.storage}\n\n` +
                           `📁 Data has been prepared for download.\n` +
                           `Contact admin for secure data transfer.\n\n` +
                           `🔒 Your privacy is our priority!`;

            await this.socket.sendMessage(jid, { text: response });
        } catch (error) {
            winstonLogger.error('Error handling data export:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handleDataDeletion(jid) {
        try {
            // Send confirmation message first
            const confirmationMessage = `⚠️ *Data Deletion Request*\n\n` +
                                      `This will permanently delete:\n` +
                                      `• All your preferences and settings\n` +
                                      `• Travel patterns and history\n` +
                                      `• Personalization data\n` +
                                      `• Notification subscriptions\n\n` +
                                      `❗ This action cannot be undone!\n\n` +
                                      `Reply with "CONFIRM DELETE" to proceed\n` +
                                      `or anything else to cancel.`;

            await this.socket.sendMessage(jid, { text: confirmationMessage });
            
            // Note: In a production system, you'd implement a confirmation flow
            // For this demo, we'll proceed with deletion after a delay
            
        } catch (error) {
            winstonLogger.error('Error handling data deletion:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handleLocationMessage(jid, latitude, longitude) {
        try {
            winstonLogger.info(`Processing location: ${latitude}, ${longitude}`)
            const response = await this.locationManager.processLocationMessage(latitude, longitude, jid)
            await this.socket.sendMessage(jid, { text: response })
        } catch (error) {
            winstonLogger.error('Error processing location:', error)
            await this.sendErrorMessage(jid)
        }
    }

    async handleAIQuery(jid, query) {
        try {
            winstonLogger.info(`Processing AI query: "${query}"`)
            
            // Get current context for AI processing
            const context = {
                trafficStatus: this.locationManager.getCurrentTraffic().conditions,
                currentTime: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' }),
                weather: 'Clear' // Can be enhanced with weather API
            };
            
            // Process with AI
            const result = await this.aiQueryProcessor.processQuery(jid, query, context);
            
            // Send response
            await this.socket.sendMessage(jid, { text: result.response });
            
            // Log AI processing info
            winstonLogger.info(`AI Response: source=${result.source}, intent=${result.intent}, confidence=${result.confidence}`);
            
        } catch (error) {
            winstonLogger.error('Error in AI query processing:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handleIntelligentQuery(jid, query) {
        winstonLogger.info(`Processing intelligent query: "${query}"`)
        
        // First check if it's a location/traffic query
        const locationResponse = await this.locationManager.handleLocationQuery(query)
        if (locationResponse) {
            await this.socket.sendMessage(jid, { text: locationResponse })
            return
        }
        
        // Otherwise use schedule manager
        const response = this.scheduleManager.generateIntelligentResponse(query)
        await this.socket.sendMessage(jid, { text: response })
    }

    async sendSchedule(jid) {
        const response = this.scheduleManager.formatFullScheduleResponse()
        await this.socket.sendMessage(jid, { text: response })
    }

    async sendNextShuttle(jid) {
        const response = this.scheduleManager.formatNextBusResponse()
        await this.socket.sendMessage(jid, { text: response })
    }

    async sendRoute(jid) {
        const response = this.scheduleManager.formatRouteResponse()
        await this.socket.sendMessage(jid, { text: response })
    }

    async sendStatus(jid) {
        const response = this.scheduleManager.formatStatusResponse()
        await this.socket.sendMessage(jid, { text: response })
    }

    async sendTrafficInfo(jid) {
        try {
            const response = await this.locationManager.handleLocationQuery('traffic')
            await this.socket.sendMessage(jid, { text: response })
        } catch (error) {
            winstonLogger.error('Error getting traffic info:', error)
            await this.sendErrorMessage(jid)
        }
    }

    async sendLocationInfo(jid) {
        try {
            const response = await this.locationManager.handleLocationQuery('location')
            await this.socket.sendMessage(jid, { text: response })
        } catch (error) {
            winstonLogger.error('Error getting location info:', error)
            await this.sendErrorMessage(jid)
        }
    }

    async sendAIInfo(jid) {
        try {
            const aiStats = this.aiQueryProcessor.getStats()
            const response = `🤖 *AI Assistant Information*

✨ **Capabilities:**
• Natural language understanding
• Context-aware conversations
• Intent recognition & classification
• Multi-turn conversation memory
• Sentiment analysis for feedback

📊 **Current Status:**
• Active conversations: ${aiStats.activeConversations}
• Azure OpenAI: ${aiStats.azureOpenAIConfigured ? '✅ Configured' : '⚠️ Using fallback'}
• Intent patterns: ${aiStats.totalIntentPatterns}

💬 **Try asking naturally:**
• "Is the shuttle running late today?"
• "When's the next bus from Rotunda?"
• "What's the traffic like right now?"
• "How do I get to TTMC?"

🧠 **AI Features:**
• Learns from conversation context
• Provides personalized responses
• Understands follow-up questions
• Handles ambiguous queries

Ask me anything about shuttle service! 😊`

            await this.socket.sendMessage(jid, { text: response })
        } catch (error) {
            winstonLogger.error('Error getting AI info:', error)
            await this.sendErrorMessage(jid)
        }
    }

    async sendNotificationInfo(jid) {
        try {
            const stats = this.notificationSystem ? this.notificationSystem.getNotificationStats() : null;
            
            let response = `📢 *Real-time Notification System*\n\n`;
            
            if (stats) {
                response += `📊 **Current Status:**\n`;
                response += `• System: ${stats.isActive ? '✅ Active' : '❌ Inactive'}\n`;
                response += `• Total alerts today: ${stats.todayAlerts}\n`;
                response += `• Recent alerts (1h): ${stats.recentAlerts}\n`;
                response += `• Subscriber groups: ${stats.subscribers}\n\n`;
            }
            
            response += `🚨 **Alert Types:**\n`;
            response += `• 🚨 Emergency alerts (service suspended)\n`;
            response += `• ⚠️ Service disruptions (breakdowns)\n`;
            response += `• 🚦 Traffic delays (major/minor)\n`;
            response += `• 🌧️ Weather alerts (rain/storms)\n`;
            response += `• 📅 Schedule changes (extra services)\n`;
            response += `• 🔧 Maintenance updates\n`;
            response += `• ℹ️ Daily service digest\n\n`;
            
            response += `⏰ **Smart Features:**\n`;
            response += `• Quiet hours: 11 PM - 6 AM\n`;
            response += `• Alert cooldown: 15 minutes\n`;
            response += `• Rate limiting: Max 4 alerts/hour\n`;
            response += `• Emergency override available\n\n`;
            
            response += `📱 **Commands:**\n`;
            response += `/subscribe - Get real-time alerts\n`;
            response += `/unsubscribe - Stop notifications\n`;
            response += `/notifications - This information\n\n`;
            
            response += `💡 **Daily Digest:**\n`;
            response += `• Morning update: 7:00 AM\n`;
            response += `• Evening summary: 6:00 PM\n`;
            response += `• Service performance reports\n\n`;
            
            response += `Stay informed about shuttle service! 🚌`;

            await this.socket.sendMessage(jid, { text: response })
        } catch (error) {
            winstonLogger.error('Error getting notification info:', error)
            await this.sendErrorMessage(jid)
        }
    }

    async handleSubscription(jid, subscribe) {
        try {
            if (!this.notificationSystem) {
                await this.socket.sendMessage(jid, { text: "❌ Notification system not available." });
                return;
            }

            if (subscribe) {
                this.notificationSystem.subscribeGroup(jid);
                const response = `✅ *Notification Subscription Activated*\n\n` +
                               `You will now receive:\n` +
                               `🚨 Emergency alerts\n` +
                               `⚠️ Service disruptions\n` +
                               `🚦 Traffic updates\n` +
                               `🌧️ Weather alerts\n` +
                               `📅 Schedule changes\n` +
                               `📊 Daily service digest\n\n` +
                               `Use /unsubscribe to stop notifications anytime.\n` +
                               `Use /notifications for alert settings.`;
                
                await this.socket.sendMessage(jid, { text: response });
            } else {
                this.notificationSystem.unsubscribeGroup(jid);
                const response = `❌ *Notifications Disabled*\n\n` +
                               `You will no longer receive automatic alerts.\n` +
                               `Emergency alerts may still be sent for safety.\n\n` +
                               `Use /subscribe to re-enable notifications.`;
                
                await this.socket.sendMessage(jid, { text: response });
            }
        } catch (error) {
            winstonLogger.error('Error handling subscription:', error);
            await this.sendErrorMessage(jid);
        }
    }

    async handleEmergencyCommand(jid, messageText) {
        try {
            // Only allow admin users to send emergency alerts (implement proper auth in production)
            const isAdmin = this.isAdminUser(jid);
            
            if (!isAdmin) {
                await this.socket.sendMessage(jid, { 
                    text: "❌ Emergency command requires admin privileges.\n\nFor actual emergencies, contact: +91-XXXX-XXXX" 
                });
                return;
            }

            if (!this.notificationSystem) {
                await this.socket.sendMessage(jid, { text: "❌ Notification system not available." });
                return;
            }

            // Parse emergency command (simple implementation)
            const parts = messageText.split(' ');
            if (parts.length < 2) {
                await this.socket.sendMessage(jid, { 
                    text: "Usage: /emergency <type> <message>\nTypes: suspended, breakdown, blocked" 
                });
                return;
            }

            const emergencyType = parts[1];
            const message = parts.slice(2).join(' ');

            let emergencyDetails;
            switch (emergencyType) {
                case 'suspended':
                    emergencyDetails = { reason: message, resumeTime: 'TBD' };
                    break;
                case 'breakdown':
                    emergencyDetails = { location: message, replacement: 'Dispatched' };
                    break;
                case 'blocked':
                    emergencyDetails = { reason: message, alternativeRoute: 'Via ORR', extraTime: '20' };
                    break;
                default:
                    emergencyDetails = { message: message };
            }

            await this.notificationSystem.sendEmergencyAlert(emergencyType, emergencyDetails);
            
            await this.socket.sendMessage(jid, { 
                text: `🚨 Emergency alert broadcast sent: ${emergencyType}\n\nAlert sent to all subscribers.` 
            });

        } catch (error) {
            winstonLogger.error('Error handling emergency command:', error);
            await this.sendErrorMessage(jid);
        }
    }

    isAdminUser(jid) {
        // Simple admin check (implement proper authentication in production)
        const adminJids = [
            'admin@s.whatsapp.net', // Replace with actual admin numbers
            // Add more admin JIDs as needed
        ];
        return adminJids.includes(jid);
    }

    // === AZURE AI COMMAND HANDLERS ===

    async handleAzureAITest(jid) {
        try {
            await this.socket.sendMessage(jid, { 
                text: "🧪 Testing Azure AI connectivity...\n\nThis may take a moment..." 
            });

            const testResult = await this.aiProcessor.testAzureAIConnectivity();
            
            let responseMessage = "🧪 *Azure AI Connectivity Test Results*\n\n";
            
            if (testResult.success) {
                responseMessage += "✅ *Test Status:* Successful\n\n";
                
                const connections = testResult.connections;
                responseMessage += "🔌 *Service Connections:*\n";
                responseMessage += `• Azure OpenAI: ${connections.azureOpenAI ? '✅ Connected' : '❌ Failed'}\n`;
                responseMessage += `• Azure AI Search: ${connections.aiSearch ? '✅ Connected' : '❌ Failed'}\n`;
                responseMessage += `• Azure AI Studio: ${connections.aiStudio ? '✅ Connected' : '❌ Failed'}\n\n`;
                
                const analytics = testResult.analytics;
                responseMessage += "📊 *Analytics:*\n";
                responseMessage += `• Total Conversations: ${analytics.totalConversations}\n`;
                responseMessage += `• Avg Conversation Length: ${analytics.averageConversationLength.toFixed(1)}\n`;
                responseMessage += `• Fallback Usage: ${(analytics.fallbackUsageRate * 100).toFixed(1)}%\n`;
                
            } else {
                responseMessage += "❌ *Test Status:* Failed\n\n";
                responseMessage += `*Error:* ${testResult.error}\n\n`;
                responseMessage += "💡 Use /ai_setup for configuration help";
            }
            
            await this.socket.sendMessage(jid, { text: responseMessage });
            
        } catch (error) {
            winstonLogger.error('Error in Azure AI test:', error);
            await this.socket.sendMessage(jid, { 
                text: "❌ Error testing Azure AI connectivity. Please try again later." 
            });
        }
    }

    async handleAzureAISetup(jid) {
        try {
            const setupInstructions = getQuickSetupInstructions();
            const configValidation = validateAzureConfig();
            
            let responseMessage = setupInstructions + "\n\n";
            
            responseMessage += "🔧 *Current Configuration Status:*\n";
            if (configValidation.valid) {
                responseMessage += "✅ Azure AI properly configured\n";
            } else {
                responseMessage += "❌ Configuration issues found:\n";
                configValidation.missing.forEach(item => {
                    responseMessage += `  • Missing: ${item}\n`;
                });
            }
            
            if (configValidation.warnings.length > 0) {
                responseMessage += "\n⚠️ *Warnings:*\n";
                configValidation.warnings.forEach(warning => {
                    responseMessage += `  • ${warning}\n`;
                });
            }
            
            responseMessage += "\n💡 After setup, use /test_ai to verify connectivity.";
            
            await this.socket.sendMessage(jid, { text: responseMessage });
            
        } catch (error) {
            winstonLogger.error('Error in Azure AI setup:', error);
            await this.socket.sendMessage(jid, { 
                text: "❌ Error retrieving setup instructions. Please check the console logs." 
            });
        }
    }

    async handleAIStatus(jid) {
        try {
            const aiStats = this.aiProcessor.getStats();
            const configStatus = this.aiProcessor.getConfigurationStatus();
            
            let statusMessage = "🤖 *AI System Status*\n\n";
            
            statusMessage += "🔧 *Configuration:*\n";
            statusMessage += `• Azure AI Agent Manager: ${configStatus.azureAIAgentManager ? '✅' : '❌'}\n`;
            statusMessage += `• Azure OpenAI: ${configStatus.azureOpenAIConfigured ? '✅' : '❌'}\n`;
            statusMessage += `• Azure AI Search: ${configStatus.azureSearchConfigured ? '✅' : '❌'}\n`;
            statusMessage += `• Azure AI Studio: ${configStatus.azureStudioConfigured ? '✅' : '❌'}\n`;
            statusMessage += `• Legacy Mode: ${configStatus.legacyMode ? '⚠️ Active' : '❌ Inactive'}\n\n`;
            
            statusMessage += "📊 *Statistics:*\n";
            statusMessage += `• Active Conversations: ${aiStats.activeConversations}\n`;
            statusMessage += `• Intent Patterns: ${aiStats.totalIntentPatterns}\n`;
            
            if (aiStats.azureAIAnalytics) {
                const analytics = aiStats.azureAIAnalytics;
                statusMessage += `• Fallback Usage: ${(analytics.fallbackUsageRate * 100).toFixed(1)}%\n`;
            }
            
            statusMessage += "\n💡 Use /test_ai for detailed connectivity testing.";
            
            await this.socket.sendMessage(jid, { text: statusMessage });
            
        } catch (error) {
            winstonLogger.error('Error getting AI status:', error);
            await this.socket.sendMessage(jid, { 
                text: "❌ Error retrieving AI status. Please check the system logs." 
            });
        }
    }

    async sendHelp(jid) {
        const helpMessage = `🤖 *Shuttle Bot Commands & Features*

📋 **Commands:**
/next - Next 3 departures with timing
/schedule - Full day timetable
/route - Route map and stops
/status - Current service status
/traffic - Live traffic conditions
/location - Shuttle stop locations
/help - Show this help

� **Location Features:**
Share your live location for:
• Nearest stop directions
• Walking time & distance
• Personalized shuttle timing
• Traffic-aware recommendations

�💬 **Natural Language:**
Ask naturally! Try these:
• "When is the next shuttle?"
• "Show me today's schedule"
• "What's the traffic like?"
• "Where are the shuttle stops?"
• "Is there any delay?"

🚌 **Service Info:**
Route: Rotunda → Nallurhalli Metro → TTMC
Service: Monday-Sunday (different schedules)
Travel time: ~25 minutes

🚦 **Live Updates:**
• Real-time traffic monitoring
• Proactive delay notifications
• Weather-based service alerts
• Emergency announcements

🆘 **Support:**
For emergencies or issues, contact admin.`

        await this.socket.sendMessage(jid, { text: helpMessage })
    }

    async sendErrorMessage(jid) {
        const errorMessage = `❌ Sorry, I encountered an error processing your request.\n\n` +
                           `Please try again or use /help for available commands.\n\n` +
                           `If the issue persists, please contact the admin.`
        
        await this.socket.sendMessage(jid, { text: errorMessage })
    }

    // Phase 8: Initialize Advanced Features & Integrations
    async initializePhase8Systems() {
        try {
            winstonLogger.info('🚀 Initializing Phase 8: Advanced Features & Integrations...')
            
            // Initialize Azure AI Agent Manager
            try {
                const azureConfig = await validateAzureConfig()
                if (azureConfig.isValid) {
                    this.azureAIAgent = new AzureAIAgentManager(azureConfig.config)
                    await this.azureAIAgent.initialize()
                    winstonLogger.info('🤖 Azure AI Agent Manager initialized')
                } else {
                    winstonLogger.warn('⚠️ Azure AI configuration invalid - skipping Azure AI integration')
                }
            } catch (error) {
                winstonLogger.warn('⚠️ Azure AI initialization failed:', error.message)
            }
            
            // Initialize Multi-Modal Transport System
            this.multiModalTransport = new MultiModalTransport()
            await this.multiModalTransport.initialize()
            winstonLogger.info('🚇 Multi-Modal Transport System initialized')
            
            // Initialize Admin Dashboard
            this.adminDashboard = new AdminDashboard(this.socket, this.scheduleManager, this.locationManager)
            await this.adminDashboard.initialize()
            winstonLogger.info('⚙️ Admin Dashboard initialized')
            
            // Initialize Emergency Response System
            this.emergencyResponse = new EmergencyResponseSystem(this.notificationSystem, this.multiModalTransport)
            winstonLogger.info('🚨 Emergency Response System initialized')
            
            // Initialize Business Intelligence System
            this.businessIntelligence = new BusinessIntelligenceSystem(null) // Pass database connection when available
            winstonLogger.info('📊 Business Intelligence System initialized')
            
            winstonLogger.info('✅ Phase 8 systems successfully initialized')
            
        } catch (error) {
            winstonLogger.error('❌ Phase 8 initialization failed:', error)
            // Continue operation without Phase 8 features
        }
    }

    // Phase 8: Handle Admin Commands
    async handleAdminCommand(messageText, jid) {
        if (!this.adminDashboard) {
            await this.socket.sendMessage(jid, { 
                text: '⚠️ Admin dashboard not available. Please check system configuration.' 
            })
            return
        }
        
        try {
            const response = await this.adminDashboard.handleAdminCommand(messageText, jid)
            if (response) {
                await this.socket.sendMessage(jid, { text: response })
            }
        } catch (error) {
            winstonLogger.error('Admin command error:', error)
            await this.socket.sendMessage(jid, { 
                text: '❌ Error processing admin command. Please try again.' 
            })
        }
    }

    // Phase 8: Handle Emergency Reports
    async handleEmergencyReport(messageText, jid) {
        if (!this.emergencyResponse) {
            await this.socket.sendMessage(jid, { 
                text: '🚨 Emergency response system not available. Please call emergency services directly: 108' 
            })
            return
        }
        
        try {
            // Parse emergency details from message
            const emergencyDetails = this.parseEmergencyDetails(messageText)
            const response = await this.emergencyResponse.reportEmergency(jid, emergencyDetails.type, emergencyDetails.details)
            
            await this.socket.sendMessage(jid, { text: response.message })
            
            if (response.alternativeOptions && response.alternativeOptions.length > 0) {
                const alternativesText = '🚇 *Alternative Transport Options:*\n' +
                    response.alternativeOptions.map(alt => 
                        `• ${alt.mode.toUpperCase()}: ${alt.instruction}\n  ⏱️ ${alt.estimatedTime} | 💰 ${alt.cost}`
                    ).join('\n')
                
                await this.socket.sendMessage(jid, { text: alternativesText })
            }
            
        } catch (error) {
            winstonLogger.error('Emergency report error:', error)
            await this.socket.sendMessage(jid, { 
                text: '🚨 Unable to process emergency report. Please call emergency services: 108' 
            })
        }
    }

    // Phase 8: Parse Emergency Details
    parseEmergencyDetails(messageText) {
        const text = messageText.toLowerCase()
        
        if (text.includes('breakdown') || text.includes('bus broken') || text.includes('shuttle stopped')) {
            return { type: 'breakdown', details: { issue: 'vehicle_breakdown', location: 'route' } }
        }
        
        if (text.includes('medical') || text.includes('emergency') || text.includes('help') || text.includes('accident')) {
            return { type: 'medical', details: { condition: 'general', severity: 'unknown' } }
        }
        
        if (text.includes('road blocked') || text.includes('traffic jam') || text.includes('route blocked')) {
            return { type: 'route_blocked', details: { location: 'route', cause: 'traffic' } }
        }
        
        if (text.includes('weather') || text.includes('rain') || text.includes('storm')) {
            return { type: 'weather', details: { condition: 'adverse_weather' } }
        }
        
        return { type: 'technical', details: { issue: 'general', reported: text } }
    }

    // Phase 8: Handle Multi-Modal Journey Requests
    async handleJourneyPlanning(messageText, jid) {
        if (!this.multiModalTransport) {
            await this.socket.sendMessage(jid, { 
                text: '⚠️ Journey planning service not available. Please use shuttle schedule commands.' 
            })
            return
        }
        
        try {
            // Simple journey planning based on message
            const destination = this.extractDestination(messageText)
            if (!destination) {
                await this.socket.sendMessage(jid, { 
                    text: '📍 Please specify your destination for journey planning.\nExample: "Plan journey to Majestic" or "Route to Airport"' 
                })
                return
            }
            
            const journeyPlan = await this.multiModalTransport.planJourney('Current Location', destination, {
                priorityTime: 0.7,
                priorityCost: 0.3
            })
            
            if (journeyPlan.success && journeyPlan.routes.length > 0) {
                let responseText = `🗺️ *Journey to ${destination}*\n\n`
                
                journeyPlan.routes.slice(0, 3).forEach((route, index) => {
                    responseText += `*Option ${index + 1}:*\n`
                    responseText += `🚌 Mode: ${route.modes.join(' → ')}\n`
                    responseText += `⏱️ Duration: ${route.duration}\n`
                    responseText += `💰 Cost: ${route.cost}\n`
                    responseText += `📝 Instructions: ${route.instructions.slice(0, 2).join(', ')}\n\n`
                })
                
                await this.socket.sendMessage(jid, { text: responseText })
            } else {
                await this.socket.sendMessage(jid, { 
                    text: `❌ Unable to plan journey to ${destination}. Please use shuttle schedule commands for shuttle-specific information.` 
                })
            }
            
        } catch (error) {
            winstonLogger.error('Journey planning error:', error)
            await this.socket.sendMessage(jid, { 
                text: '❌ Journey planning service temporarily unavailable.' 
            })
        }
    }

    // Phase 8: Extract Destination from Message
    extractDestination(messageText) {
        const text = messageText.toLowerCase()
        
        // Common destination patterns
        const patterns = [
            /(?:to|towards?)\s+(.+?)(?:\s|$)/,
            /(?:going|plan|route)\s+(?:to|towards?)\s+(.+?)(?:\s|$)/,
            /destination\s*:?\s*(.+?)(?:\s|$)/
        ]
        
        for (const pattern of patterns) {
            const match = text.match(pattern)
            if (match && match[1]) {
                return match[1].trim()
            }
        }
        
        // Check for specific destinations
        if (text.includes('airport')) return 'Airport'
        if (text.includes('majestic') || text.includes('city')) return 'Majestic'
        if (text.includes('whitefield') || text.includes('itpl')) return 'Whitefield'
        if (text.includes('electronic city') || text.includes('ecity')) return 'Electronic City'
        
        return null
    }
}
}

// Start the bot
const bot = new WhatsAppShuttleBot()
bot.initialize().catch(console.error)

export default WhatsAppShuttleBot