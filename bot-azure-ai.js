/**
 * WhatsApp Shuttle Bot with Azure AI Integration
 * Simple deployment version for Azure
 */

import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { OpenAI } from 'openai';
import qrcode from 'qrcode-terminal';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.azure' });

console.log('🚀 Starting WhatsApp Shuttle Bot with Azure AI...');

// Bot activation control - per chat basis only
const enabledChats = new Set(); // Track which chats have bot enabled
const adminNumber = '917895601505@s.whatsapp.net'; // Your number as admin

console.log('🔧 Admin number configured as:', adminNumber);

// Initialize Azure OpenAI client
const aiClient = new OpenAI({
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    baseURL: `${process.env.AZURE_OPENAI_ENDPOINT}openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT_NAME}`,
    defaultQuery: { 'api-version': '2024-02-15-preview' },
    defaultHeaders: {
        'api-key': process.env.AZURE_OPENAI_API_KEY,
    },
});

async function getAIResponse(userMessage) {
    try {
        // Get current date and time in Bangalore (IST)
        const now = new Date();
        const bangaloreTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
        const currentDate = bangaloreTime.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            timeZone: 'Asia/Kolkata'
        });
        const currentTime = bangaloreTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
            timeZone: 'Asia/Kolkata'
        });
        const dayOfWeek = bangaloreTime.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Kolkata' });

        const response = await aiClient.chat.completions.create({
            model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
            messages: [
                {
                    role: 'system',
                    content: `You are a helpful WhatsApp shuttle bot for Republic of Whitefield shuttle service.

CURRENT DATE & TIME IN BANGALORE (IST): ${currentDate} at ${currentTime}
TODAY IS: ${dayOfWeek}

ROUTE: Rotunda Circle ↔ Nallurhalli Metro ↔ TTMC Bus Stand

CURRENT SCHEDULE (Monday to Friday):
Peak Hours: 7:00 AM, 7:30 AM, 8:00 AM, 8:30 AM, 9:00 AM, 9:30 AM, 10:00 AM, 10:30 AM, 11:00 AM
Non-Peak: Service temporarily paused due to low demand (3:00 PM slot available)
Evening: 3:30 PM, 4:00 PM, 4:30 PM, 5:00 PM, 5:30 PM, 6:00 PM, 6:30 PM, 7:00 PM, 7:30 PM

SATURDAY:
Non-Peak: 7:00 AM, 8:00 AM, 9:00 AM, 10:00 AM, 11:00 AM
Service paused (12-3 PM)
Evening: 3:00 PM, 4:00 PM, 5:00 PM, 6:00 PM

SUNDAY:
Non-Peak: 9:00 AM, 10:00 AM, 11:00 AM
Service paused (12-4 PM) 
Evening: 4:00 PM, 5:00 PM, 6:00 PM
Service paused after 6 PM

DEPARTURE: From Rotunda Circle (15 minutes later from TTMC)
CONTACT: 90351 38873

When users ask about "next shuttle", "today", or "now", use the current time to determine the next available shuttle. Be specific about timing and tell them if service is currently paused. Keep responses concise and helpful. Use emojis for better engagement.`
                },
                {
                    role: 'user',
                    content: userMessage
                }
            ],
            max_tokens: 200,
            temperature: 0.7
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('AI response error:', error);
        return '🤖 I apologize, but I\'m having trouble processing your request right now. Please try the basic commands: !schedule, !routes, !book, or !help';
    }
}

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed due to ', lastDisconnect?.error, ', reconnecting ', shouldReconnect);
            
            if (shouldReconnect) {
                startBot();
            }
        } else if (connection === 'open') {
            console.log('✅ WhatsApp connection opened - Ready!');
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async (m) => {
        const message = m.messages[0];
        // Handle both incoming messages and your own messages in groups
        if (m.type === 'notify') {
            const messageText = message.message?.conversation || 
                              message.message?.extendedTextMessage?.text || '';
            const chatId = message.key.remoteJid;
            const senderNumber = message.key.participant || message.key.remoteJid;
            const isFromMe = message.key.fromMe;
            const isGroup = chatId.includes('@g.us');
            
            console.log('📱 Received message:', messageText, 'from:', senderNumber, 'isFromMe:', isFromMe, 'isGroup:', isGroup);
            console.log('🔍 Admin check - Sender:', senderNumber, 'Admin:', adminNumber, 'Match:', senderNumber === adminNumber);

            // For group chats, also handle your own messages (admin commands)
            let isAdminMessage = false;
            if (isGroup && isFromMe) {
                // In groups, your messages will have fromMe=true
                isAdminMessage = true;
                console.log('✅ Admin message in group detected!');
            } else if (!isFromMe && senderNumber === adminNumber) {
                // Direct messages from admin
                isAdminMessage = true;
                console.log('✅ Admin direct message detected!');
            }

            // Admin controls (only you can use these)
            if (isAdminMessage) {
                if (messageText.toLowerCase().includes('/bot enable')) {
                    enabledChats.add(chatId);
                    await sock.sendMessage(chatId, {
                        text: '🟢 Bot ENABLED in this chat! I will now respond to messages here.\n\nAdmin commands:\n• /bot disable - Turn off bot in this chat\n• /bot status - Check status'
                    });
                    return;
                }
                
                if (messageText.toLowerCase().includes('/bot disable')) {
                    enabledChats.delete(chatId);
                    await sock.sendMessage(chatId, {
                        text: '🔴 Bot DISABLED in this chat! I will not respond to messages here until you enable me again.\n\nType "/bot enable" to reactivate.'
                    });
                    return;
                }
                
                if (messageText.toLowerCase().includes('/bot status')) {
                    const status = enabledChats.has(chatId) ? 'ENABLED' : 'DISABLED';
                    const totalEnabledChats = enabledChats.size;
                    await sock.sendMessage(chatId, {
                        text: `🤖 Bot Status in this chat: ${status}\n\nCommands:\n• /bot enable - Turn on bot\n• /bot disable - Turn off bot\n\n📊 Total enabled chats: ${totalEnabledChats}`
                    });
                    return;
                }
            }

            // Check if bot is enabled for this specific chat
            if (!enabledChats.has(chatId)) {
                // Only respond to admin activation commands
                if (isAdminMessage && messageText.toLowerCase().includes('/bot')) {
                    await sock.sendMessage(chatId, {
                        text: '🤖 Bot is currently DISABLED in this chat.\n\nType "/bot enable" to activate me!'
                    });
                }
                return; // Don't respond to other messages
            }

            // Skip processing your own messages unless they're admin commands
            if (isFromMe && !messageText.toLowerCase().includes('/bot') && !messageText.toLowerCase().includes('!')) {
                return;
            }

            let response = '';

            // Quick commands for immediate response
            if (messageText.toLowerCase().includes('!schedule')) {
                const now = new Date();
                const bangaloreTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
                const currentTime = bangaloreTime.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                    timeZone: 'Asia/Kolkata'
                });
                const dayOfWeek = bangaloreTime.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Kolkata' });
                
                response = `🕐 Republic of Whitefield Shuttle Schedule:

📍 Route: Rotunda Circle ↔ Nallurhalli Metro ↔ TTMC Bus Stand
🕒 Current Time: ${currentTime} IST (${dayOfWeek})

📅 MONDAY TO FRIDAY:
🌅 Peak Hours: 7:00, 7:30, 8:00, 8:30, 9:00, 9:30, 10:00, 10:30, 11:00 AM
⏸️ Non-Peak: Service paused (3:00 PM available)
🌆 Evening: 3:30, 4:00, 4:30, 5:00, 5:30, 6:00, 6:30, 7:00, 7:30 PM

📅 SATURDAY:
🌅 Morning: 7:00, 8:00, 9:00, 10:00, 11:00 AM
🌆 Evening: 3:00, 4:00, 5:00, 6:00 PM

📅 SUNDAY:
🌅 Morning: 9:00, 10:00, 11:00 AM
🌆 Evening: 4:00, 5:00, 6:00 PM

ℹ️ Departure from TTMC: 15 minutes after Rotunda time
📞 Contact: 90351 38873`;
            }
            else if (messageText.toLowerCase().includes('!next')) {
                // Use AI to determine next shuttle based on current time
                console.log('🤖 Processing next shuttle with current time...');
                response = await getAIResponse("What is the next shuttle timing from now?");
            }
            else if (messageText.toLowerCase().includes('!routes')) {
                response = `🗺️ Republic of Whitefield Shuttle Route:

🚌 SINGLE ROUTE:
📍 Rotunda Circle ↔ Nallurhalli Metro ↔ TTMC Bus Stand

🛤️ ROUTE DETAILS:
• Start: Rotunda Circle
• Middle: Nallurhalli Metro Station  
• End: TTMC Bus Stand
• Return: Same route in reverse

⏰ TIMING:
• Departure times shown are from Rotunda Circle
• TTMC departure: 15 minutes after Rotunda time

📞 For more info: 90351 38873`;
            }
            else if (messageText.toLowerCase().includes('!book')) {
                const now = new Date();
                const bookingId = `ROW-${now.getHours()}${now.getMinutes()}${now.getSeconds()}`;
                response = `🎫 Republic of Whitefield Shuttle Booking:

📍 Route: Rotunda Circle ↔ Nallurhalli Metro ↔ TTMC
🕐 Next Available: Check !schedule for timings
💺 Seat: Reserved for you
📱 Booking ID: ${bookingId}

📞 Contact for confirmation: 90351 38873
🔔 Please arrive 5 minutes before departure!

ℹ️ Note: Booking subject to availability`;
            }
            else if (messageText.toLowerCase().includes('!help')) {
                response = `🚌 Republic of Whitefield Shuttle Bot:

📍 !routes - View shuttle route details
🕐 !schedule - Check complete timetable with current time
🚀 !next - Get next shuttle timing from now
🎫 !book - Reserve your seat
💬 Ask anything - Natural language support!

📞 Contact: 90351 38873
🛤️ Route: Rotunda Circle ↔ Nallurhalli Metro ↔ TTMC

🔧 Admin Controls (Owner only):
• /bot enable - Turn on bot
• /bot disable - Turn off bot  
• /bot status - Check status`;
            }
            else {
                // Use Azure AI for natural language processing
                console.log('🤖 Processing with Azure AI...');
                response = await getAIResponse(messageText);
            }

            // Send response
            await sock.sendMessage(chatId, {
                text: response
            });
        }
    });

    return sock;
}

// Start the bot
startBot().catch(err => {
    console.error('❌ Error starting bot:', err);
    process.exit(1);
});

// Keep the process alive
process.on('SIGINT', () => {
    console.log('👋 Shutting down WhatsApp Shuttle Bot...');
    process.exit(0);
});

console.log('🔥 WhatsApp Shuttle Bot is running!');