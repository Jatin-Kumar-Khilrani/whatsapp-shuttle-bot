// Schedule utilities for Republic of Whitefield Shuttle Service
// Route: Rotunda ↔ Nallurhalli Metro ↔ TTMC Bus Stand

export class ScheduleManager {
    constructor() {
        this.scheduleData = this.initializeScheduleData()
    }

    initializeScheduleData() {
        return {
            weekdays: {
                // Monday to Friday schedule
                morning: {
                    rotunda_departures: ['7:00', '7:30', '8:00', '8:30', '9:00', '9:30', '10:00', '10:30', '11:00'],
                    description: "Morning service from Rotunda to TTMC via Nallurhalli Metro"
                },
                evening: {
                    rotunda_departures: ['15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'],
                    description: "Evening service from Rotunda to TTMC via Nallurhalli Metro"
                }
            },
            saturday: {
                all_day: {
                    rotunda_departures: ['7:00', '8:00', '9:00', '10:00', '11:00', '12:00', '14:10', '15:00', '16:00', '17:00', '18:00', '19:00'],
                    description: "Saturday service from Rotunda to TTMC via Nallurhalli Metro"
                }
            },
            sunday: {
                all_day: {
                    rotunda_departures: ['9:00', '10:00', '11:00', '12:00', '16:00', '17:00', '18:00', '19:00'],
                    description: "Sunday service from Rotunda to TTMC via Nallurhalli Metro"
                }
            },
            stops: {
                rotunda: { 
                    name: "Rotunda", 
                    position: 1,
                    travel_time_to_next: 15 // minutes to Nallurhalli Metro
                },
                nallurhalli_metro: { 
                    name: "Nallurhalli Metro", 
                    position: 2,
                    travel_time_to_next: 10 // minutes to TTMC
                },
                ttmc: { 
                    name: "TTMC Bus Stand", 
                    position: 3,
                    note: "Return departure after 15 minutes"
                }
            }
        }
    }

    getCurrentTime() {
        const now = new Date()
        return {
            hours: now.getHours(),
            minutes: now.getMinutes(),
            timeString: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
            dayOfWeek: now.getDay(), // 0 = Sunday, 1 = Monday, etc.
            isWeekend: now.getDay() === 0 || now.getDay() === 6
        }
    }

    getTodaysSchedule() {
        const { dayOfWeek } = this.getCurrentTime()
        
        if (dayOfWeek === 0) { // Sunday
            return this.scheduleData.sunday.all_day.rotunda_departures
        } else if (dayOfWeek === 6) { // Saturday
            return this.scheduleData.saturday.all_day.rotunda_departures
        } else { // Monday to Friday
            return [
                ...this.scheduleData.weekdays.morning.rotunda_departures,
                ...this.scheduleData.weekdays.evening.rotunda_departures
            ]
        }
    }

    getNextDepartures(count = 3, fromStop = 'rotunda') {
        const currentTime = this.getCurrentTime()
        const todaysSchedule = this.getTodaysSchedule()
        
        // Convert current time to minutes for easier comparison
        const currentMinutes = currentTime.hours * 60 + currentTime.minutes
        
        const nextDepartures = []
        
        for (const timeString of todaysSchedule) {
            const [hours, minutes] = timeString.split(':').map(Number)
            const departureMinutes = hours * 60 + minutes
            
            if (departureMinutes > currentMinutes) {
                const minutesUntil = departureMinutes - currentMinutes
                const hoursUntil = Math.floor(minutesUntil / 60)
                const minsUntil = minutesUntil % 60
                
                let timeUntilString = ""
                if (hoursUntil > 0) {
                    timeUntilString = `${hoursUntil}h ${minsUntil}m`
                } else {
                    timeUntilString = `${minsUntil}m`
                }
                
                nextDepartures.push({
                    time: timeString,
                    minutesUntil,
                    timeUntilString,
                    stop: fromStop,
                    arrivalAtNext: this.calculateArrivalTime(timeString, fromStop)
                })
                
                if (nextDepartures.length >= count) break
            }
        }
        
        // If no more departures today, show tomorrow's first departures
        if (nextDepartures.length < count) {
            const tomorrowSchedule = this.getTomorrowsFirstDepartures(count - nextDepartures.length)
            nextDepartures.push(...tomorrowSchedule)
        }
        
        return nextDepartures
    }

    calculateArrivalTime(departureTime, fromStop) {
        const [hours, minutes] = departureTime.split(':').map(Number)
        const stops = this.scheduleData.stops
        
        let arrivalTimes = {}
        
        if (fromStop === 'rotunda') {
            // Calculate arrival at Nallurhalli Metro
            const nalluMetroMinutes = minutes + stops.rotunda.travel_time_to_next
            const nalluMetroHours = hours + Math.floor(nalluMetroMinutes / 60)
            arrivalTimes.nallurhalli_metro = `${nalluMetroHours}:${(nalluMetroMinutes % 60).toString().padStart(2, '0')}`
            
            // Calculate arrival at TTMC
            const ttmcMinutes = nalluMetroMinutes + stops.nallurhalli_metro.travel_time_to_next
            const ttmcHours = nalluMetroHours + Math.floor(ttmcMinutes / 60)
            arrivalTimes.ttmc = `${ttmcHours}:${(ttmcMinutes % 60).toString().padStart(2, '0')}`
        }
        
        return arrivalTimes
    }

    getTomorrowsFirstDepartures(count) {
        // For simplicity, assume tomorrow follows the same pattern
        // In a real implementation, you'd check tomorrow's actual day
        const todaysSchedule = this.getTodaysSchedule()
        const tomorrowDepartures = []
        
        for (let i = 0; i < Math.min(count, todaysSchedule.length); i++) {
            tomorrowDepartures.push({
                time: todaysSchedule[i],
                minutesUntil: "tomorrow",
                timeUntilString: "tomorrow",
                stop: 'rotunda',
                note: "Tomorrow's departure"
            })
        }
        
        return tomorrowDepartures
    }

    parseNaturalLanguageQuery(query) {
        const lowercaseQuery = query.toLowerCase()
        
        // Intent recognition
        const intents = {
            nextBus: /next (bus|shuttle)|when.*(next|coming)|bus.*time|shuttle.*time/i,
            fullSchedule: /schedule|timetable|all.*time|full.*schedule/i,
            specificTime: /(\d{1,2}):?(\d{2})?\s*(am|pm)?/i,
            route: /route|stops|direction|where.*go/i,
            status: /running|status|operating|service.*on/i,
            weekend: /weekend|saturday|sunday/i
        }
        
        // Time-related patterns
        const timePatterns = {
            now: /now|right now|current/i,
            morning: /morning|am/i,
            evening: /evening|pm/i,
            today: /today/i,
            tomorrow: /tomorrow/i
        }
        
        // Stop-related patterns
        const stopPatterns = {
            rotunda: /rotunda/i,
            metro: /metro|nallurhalli/i,
            ttmc: /ttmc|bus stand/i
        }
        
        const result = {
            intent: 'unknown',
            timeContext: null,
            stopContext: null,
            specificTime: null,
            confidence: 0
        }
        
        // Determine intent
        for (const [intent, pattern] of Object.entries(intents)) {
            if (pattern.test(lowercaseQuery)) {
                result.intent = intent
                result.confidence += 0.3
                break
            }
        }
        
        // Determine time context
        for (const [timeType, pattern] of Object.entries(timePatterns)) {
            if (pattern.test(lowercaseQuery)) {
                result.timeContext = timeType
                result.confidence += 0.2
                break
            }
        }
        
        // Determine stop context
        for (const [stop, pattern] of Object.entries(stopPatterns)) {
            if (pattern.test(lowercaseQuery)) {
                result.stopContext = stop
                result.confidence += 0.2
                break
            }
        }
        
        // Extract specific time if mentioned
        const timeMatch = lowercaseQuery.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/)
        if (timeMatch) {
            result.specificTime = timeMatch[0]
            result.confidence += 0.3
        }
        
        return result
    }

    generateIntelligentResponse(query) {
        const analysis = this.parseNaturalLanguageQuery(query)
        const currentTime = this.getCurrentTime()
        
        switch (analysis.intent) {
            case 'nextBus':
                return this.formatNextBusResponse(analysis.stopContext)
                
            case 'fullSchedule':
                return this.formatFullScheduleResponse()
                
            case 'route':
                return this.formatRouteResponse()
                
            case 'status':
                return this.formatStatusResponse()
                
            case 'weekend':
                return this.formatWeekendScheduleResponse()
                
            default:
                return this.formatDefaultResponse(query)
        }
    }

    formatNextBusResponse(stopContext = 'rotunda') {
        const nextDepartures = this.getNextDepartures(3, stopContext)
        const currentTime = this.getCurrentTime()
        
        if (nextDepartures.length === 0) {
            return `🚌 No more shuttles today. Service resumes tomorrow.\n\n⏰ Current time: ${currentTime.timeString}`
        }
        
        let response = `⏰ *Next Shuttle Departures*\n\n`
        
        nextDepartures.forEach((departure, index) => {
            const emoji = index === 0 ? '🚍' : '🚌'
            if (departure.timeUntilString === 'tomorrow') {
                response += `${emoji} Tomorrow ${departure.time}\n`
            } else {
                response += `${emoji} ${departure.time} (in ${departure.timeUntilString})\n`
                if (departure.arrivalAtNext) {
                    response += `   📍 Nallurhalli Metro: ${departure.arrivalAtNext.nallurhalli_metro}\n`
                    response += `   📍 TTMC: ${departure.arrivalAtNext.ttmc}\n`
                }
            }
        })
        
        response += `\n🕐 Current time: ${currentTime.timeString}\n`
        response += `🗓️ ${this.getDayName(currentTime.dayOfWeek)} service`
        
        return response
    }

    formatFullScheduleResponse() {
        const currentTime = this.getCurrentTime()
        const dayName = this.getDayName(currentTime.dayOfWeek)
        
        let response = `📅 *${dayName} Schedule*\n\n`
        
        if (currentTime.dayOfWeek === 0) { // Sunday
            response += `🕐 *Sunday Service:*\n`
            response += this.scheduleData.sunday.all_day.rotunda_departures.join(', ') + '\n\n'
        } else if (currentTime.dayOfWeek === 6) { // Saturday
            response += `🕐 *Saturday Service:*\n`
            response += this.scheduleData.saturday.all_day.rotunda_departures.join(', ') + '\n\n'
        } else { // Weekdays
            response += `🌅 *Morning (7:00-11:00):*\n`
            response += this.scheduleData.weekdays.morning.rotunda_departures.join(', ') + '\n\n'
            response += `🌆 *Evening (15:30-19:30):*\n`
            response += this.scheduleData.weekdays.evening.rotunda_departures.join(', ') + '\n\n'
        }
        
        response += `🛣️ *Route:* Rotunda → Nallurhalli Metro → TTMC\n`
        response += `⏱️ *Travel time:* ~25 minutes end-to-end\n`
        response += `💡 *Note:* Return from TTMC after 15 minutes`
        
        return response
    }

    formatRouteResponse() {
        return `🛣️ *Republic of Whitefield Shuttle Route*\n\n` +
               `1️⃣ **Rotunda** (Starting point)\n` +
               `   ⬇️ 15 minutes\n` +
               `2️⃣ **Nallurhalli Metro Station**\n` +
               `   ⬇️ 10 minutes\n` +
               `3️⃣ **TTMC Bus Stand** (End point)\n\n` +
               `🔄 **Return Journey:**\n` +
               `Departure from TTMC after 15 minutes\n\n` +
               `📍 **Service Area:** Whitefield, Bangalore\n` +
               `⏱️ **Total travel time:** ~25 minutes one way`
    }

    formatStatusResponse() {
        const currentTime = this.getCurrentTime()
        const nextDepartures = this.getNextDepartures(1)
        
        const isServiceTime = this.isServiceRunning()
        
        let status = isServiceTime ? '🟢 ACTIVE' : '🔴 NOT RUNNING'
        
        let response = `📊 *Shuttle Service Status*\n\n`
        response += `**Current Status:** ${status}\n`
        response += `**Time:** ${currentTime.timeString}\n`
        response += `**Day:** ${this.getDayName(currentTime.dayOfWeek)}\n\n`
        
        if (nextDepartures.length > 0) {
            response += `**Next departure:** ${nextDepartures[0].time} (${nextDepartures[0].timeUntilString})\n`
        } else {
            response += `**Next departure:** Tomorrow morning\n`
        }
        
        response += `\nUse /next for upcoming shuttles`
        
        return response
    }

    formatWeekendScheduleResponse() {
        return `📅 *Weekend Schedule*\n\n` +
               `**Saturday:** 7:00 AM - 7:00 PM\n` +
               `Departures: ${this.scheduleData.saturday.all_day.rotunda_departures.join(', ')}\n\n` +
               `**Sunday:** 9:00 AM - 7:00 PM\n` +
               `Departures: ${this.scheduleData.sunday.all_day.rotunda_departures.join(', ')}\n\n` +
               `🛣️ *Route:* Rotunda → Nallurhalli Metro → TTMC\n` +
               `💡 *Note:* Regular weekday schedule resumes Monday`
    }

    formatDefaultResponse(query) {
        return `🤖 I understand you're asking about the shuttle service.\n\n` +
               `💬 **Try asking:**\n` +
               `• "When is the next shuttle?"\n` +
               `• "Show me today's schedule"\n` +
               `• "What's the route?"\n` +
               `• "Is the service running?"\n\n` +
               `🔗 **Quick commands:**\n` +
               `/next - Next departures\n` +
               `/schedule - Full timetable\n` +
               `/route - Route information`
    }

    isServiceRunning() {
        const currentTime = this.getCurrentTime()
        const todaysSchedule = this.getTodaysSchedule()
        
        if (todaysSchedule.length === 0) return false
        
        const currentMinutes = currentTime.hours * 60 + currentTime.minutes
        const firstDeparture = todaysSchedule[0].split(':')
        const lastDeparture = todaysSchedule[todaysSchedule.length - 1].split(':')
        
        const firstDepMinutes = parseInt(firstDeparture[0]) * 60 + parseInt(firstDeparture[1])
        const lastDepMinutes = parseInt(lastDeparture[0]) * 60 + parseInt(lastDeparture[1]) + 30 // Allow 30 min buffer
        
        return currentMinutes >= firstDepMinutes && currentMinutes <= lastDepMinutes
    }

    getDayName(dayOfWeek) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        return days[dayOfWeek]
    }
}

export default ScheduleManager