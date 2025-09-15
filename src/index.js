import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode-terminal'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

class WhatsAppShuttleBot {
    constructor() {
        this.socket = null
        this.shuttleSchedule = this.initializeSchedule()
    }

    initializeSchedule() {
        // Republic of Whitefield Shuttle Schedule
        return {
            weekday: {
                rotunda: ['7:00', '7:30', '8:00', '8:30', '9:00', '9:30', '10:00', '10:30', '11:00'],
                evening: ['3:30', '4:00', '4:30', '5:00', '5:30', '6:00', '6:30', '7:00', '7:30']
            },
            saturday: {
                times: ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '2:10', '3:00', '4:00', '5:00', '6:00', '7:00']
            },
            sunday: {
                times: ['9:00', '10:00', '11:00', '12:00', '4:00', '5:00', '6:00', '7:00']
            }
        }
    }

    async initialize() {
        console.log('🚌 Starting Republic of Whitefield Shuttle Bot...')
        
        // Authentication state
        const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys')

        // Create socket
        this.socket = makeWASocket({
            auth: state,
            printQRInTerminal: true,
            logger: console,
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
            console.log('📱 Scan the QR code above to connect WhatsApp')
            qrcode.generate(qr, { small: true })
        }

        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            console.log('Connection closed due to ', lastDisconnect?.error, ', reconnecting ', shouldReconnect)
            
            if (shouldReconnect) {
                this.initialize()
            }
        } else if (connection === 'open') {
            console.log('✅ WhatsApp bot connected successfully!')
            console.log('🚌 Republic of Whitefield Shuttle Bot is now active')
        }
    }

    async handleMessages(m) {
        const message = m.messages[0]
        
        if (!message || message.key.fromMe) return

        const messageType = Object.keys(message.message || {})[0]
        let messageText = ''

        // Extract message text
        if (messageType === 'conversation') {
            messageText = message.message.conversation
        } else if (messageType === 'extendedTextMessage') {
            messageText = message.message.extendedTextMessage.text
        }

        // Basic command handling
        if (messageText.toLowerCase().includes('/schedule')) {
            await this.sendSchedule(message.key.remoteJid)
        } else if (messageText.toLowerCase().includes('/next')) {
            await this.sendNextShuttle(message.key.remoteJid)
        } else if (messageText.toLowerCase().includes('/help')) {
            await this.sendHelp(message.key.remoteJid)
        } else if (messageText.toLowerCase().includes('shuttle') || messageText.toLowerCase().includes('bus')) {
            await this.handleShuttleQuery(message.key.remoteJid, messageText)
        }
    }

    async sendSchedule(jid) {
        const scheduleMessage = `🚌 *Republic of Whitefield Shuttle Schedule*

📅 *Monday to Friday:*
🌅 Morning: 7:00 AM - 11:00 AM (every 30 mins)
🌆 Evening: 3:30 PM - 7:30 PM (every 30 mins)

📅 *Saturday:*
🕐 7:00 AM - 7:00 PM (hourly)

📅 *Sunday:*
🕐 9:00 AM - 7:00 PM (selected times)

🛣️ *Route:* Rotunda ↔ Nallurhalli Metro ↔ TTMC Bus Stand

ℹ️ *Note:* Departure from TTMC after 15 minutes

Use /next to see upcoming shuttles`

        await this.socket.sendMessage(jid, { text: scheduleMessage })
    }

    async sendNextShuttle(jid) {
        const now = new Date()
        const currentTime = now.getHours() + ':' + now.getMinutes().toString().padStart(2, '0')
        
        // This is a simplified version - in production, you'd calculate actual next shuttles
        const nextMessage = `⏰ *Next Shuttle Times*

🚍 Next departure: 8:30 AM (in 15 minutes)
🚍 Following: 9:00 AM (in 45 minutes)
🚍 After that: 9:30 AM (in 1 hour 15 minutes)

📍 Current time: ${currentTime}
🟢 Service is active

Use /schedule for full timetable`

        await this.socket.sendMessage(jid, { text: nextMessage })
    }

    async sendHelp(jid) {
        const helpMessage = `🤖 *Shuttle Bot Commands*

📋 *Available Commands:*
/schedule - View full shuttle timetable
/next - See next 3 departures
/help - Show this help message

💬 *Natural Queries:*
Just ask about "shuttle", "bus", or "timing"
Share your location for nearby stop info

🚌 *Service Info:*
Route: Rotunda ↔ Nallurhalli Metro ↔ TTMC
Service: Monday-Sunday with different schedules

For emergencies or issues, contact the admin.`

        await this.socket.sendMessage(jid, { text: helpMessage })
    }

    async handleShuttleQuery(jid, query) {
        // Basic AI-like response for shuttle queries
        let response = "🚌 I understand you're asking about the shuttle service. "
        
        if (query.toLowerCase().includes('time') || query.toLowerCase().includes('when')) {
            response += "Use /next to see upcoming departure times or /schedule for the full timetable."
        } else if (query.toLowerCase().includes('route') || query.toLowerCase().includes('stop')) {
            response += "Our route covers Rotunda ↔ Nallurhalli Metro ↔ TTMC Bus Stand."
        } else {
            response += "Use /help to see available commands or ask specific questions about timings and routes."
        }

        await this.socket.sendMessage(jid, { text: response })
    }
}

// Start the bot
const bot = new WhatsAppShuttleBot()
bot.initialize().catch(console.error)

export default WhatsAppShuttleBot