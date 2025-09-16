/**
 * Location Manager - Real-time location tracking and traffic intelligence
 * Integrates with Azure Maps for geolocation services and traffic monitoring
 */

class LocationManager {
    constructor() {
        this.azureMapsApiKey = process.env.AZURE_MAPS_API_KEY || 'your-azure-maps-key';
        
        // Shuttle stops with coordinates (Bangalore area)
        this.shuttleStops = {
            rotunda: {
                name: "Rotunda",
                coordinates: { lat: 12.9716, lon: 77.5946 },
                address: "Kasturba Road, Bangalore",
                landmarks: ["Central Mall", "UB City Mall"]
            },
            nallurhalli: {
                name: "Nallurhalli Metro",
                coordinates: { lat: 12.9391, lon: 77.6909 },
                address: "Nallurhalli, Whitefield, Bangalore",
                landmarks: ["Metro Station", "Forum Shantiniketan"]
            },
            ttmc: {
                name: "TTMC (Tin Factory)",
                coordinates: { lat: 12.9610, lon: 77.6387 },
                address: "Tin Factory, Whitefield, Bangalore",
                landmarks: ["TTMC Bus Terminal", "Whitefield Railway Station"]
            }
        };

        // Main shuttle route coordinates for traffic monitoring
        this.shuttleRoute = [
            { lat: 12.9716, lon: 77.5946 }, // Rotunda
            { lat: 12.9695, lon: 77.6105 }, // Intermediate point 1
            { lat: 12.9650, lon: 77.6280 }, // Intermediate point 2
            { lat: 12.9610, lon: 77.6387 }, // TTMC
            { lat: 12.9500, lon: 77.6650 }, // Intermediate point 3
            { lat: 12.9391, lon: 77.6909 }  // Nallurhalli Metro
        ];

        this.trafficData = {
            lastUpdated: null,
            conditions: 'normal',
            delayMinutes: 0,
            incidents: [],
            averageSpeed: 25
        };
    }

    /**
     * Process location message from WhatsApp user
     */
    async processLocationMessage(latitude, longitude, userId) {
        try {
            console.log(`Processing location for user ${userId}: ${latitude}, ${longitude}`);

            // Find nearest shuttle stop
            const nearestStop = this.findNearestStop(latitude, longitude);
            
            // Calculate walking time and distance
            const walkingInfo = await this.calculateWalkingRoute(latitude, longitude, nearestStop);
            
            // Get next shuttle times
            const scheduleManager = require('./scheduleManager');
            const nextShuttles = scheduleManager.getNextShuttles(nearestStop.name);
            
            // Check current traffic conditions
            await this.updateTrafficConditions();
            
            // Generate location-based response
            return this.generateLocationResponse(nearestStop, walkingInfo, nextShuttles);
            
        } catch (error) {
            console.error('Error processing location:', error);
            return "Sorry, I couldn't process your location. Please try again or type your location manually.";
        }
    }

    /**
     * Find the nearest shuttle stop to user's location
     */
    findNearestStop(userLat, userLon) {
        let nearestStop = null;
        let minDistance = Infinity;

        for (const [key, stop] of Object.entries(this.shuttleStops)) {
            const distance = this.calculateDistance(
                userLat, userLon,
                stop.coordinates.lat, stop.coordinates.lon
            );
            
            if (distance < minDistance) {
                minDistance = distance;
                nearestStop = { ...stop, key, distance };
            }
        }

        return nearestStop;
    }

    /**
     * Calculate distance between two coordinates using Haversine formula
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // Distance in kilometers
    }

    /**
     * Calculate walking route and time to shuttle stop
     */
    async calculateWalkingRoute(fromLat, fromLon, toStop) {
        // Simulated walking route calculation (replace with Azure Maps API)
        const distance = toStop.distance;
        const walkingSpeedKmh = 5; // Average walking speed
        const walkingTimeMinutes = Math.round((distance / walkingSpeedKmh) * 60);
        
        // Basic directions based on coordinates
        const direction = this.getDirection(fromLat, fromLon, toStop.coordinates.lat, toStop.coordinates.lon);
        
        return {
            distance: distance,
            walkingTime: walkingTimeMinutes,
            direction: direction,
            steps: this.generateWalkingDirections(direction, distance, toStop)
        };
    }

    /**
     * Get cardinal direction from user to stop
     */
    getDirection(fromLat, fromLon, toLat, toLon) {
        const dLat = toLat - fromLat;
        const dLon = toLon - fromLon;
        
        const angle = Math.atan2(dLon, dLat) * 180 / Math.PI;
        
        if (angle >= -22.5 && angle < 22.5) return 'north';
        if (angle >= 22.5 && angle < 67.5) return 'northeast';
        if (angle >= 67.5 && angle < 112.5) return 'east';
        if (angle >= 112.5 && angle < 157.5) return 'southeast';
        if (angle >= 157.5 || angle < -157.5) return 'south';
        if (angle >= -157.5 && angle < -112.5) return 'southwest';
        if (angle >= -112.5 && angle < -67.5) return 'west';
        if (angle >= -67.5 && angle < -22.5) return 'northwest';
        return 'north';
    }

    /**
     * Generate simple walking directions
     */
    generateWalkingDirections(direction, distance, stop) {
        const distanceMeters = Math.round(distance * 1000);
        
        return [
            `Head ${direction} for ${distanceMeters}m`,
            `Look for landmarks: ${stop.landmarks.join(', ')}`,
            `Destination: ${stop.name} (${stop.address})`
        ];
    }

    /**
     * Update traffic conditions on shuttle route
     */
    async updateTrafficConditions() {
        try {
            // Simulate traffic API call (replace with Azure Maps Traffic API)
            const hour = new Date().getHours();
            
            // Peak hours simulation
            if ((hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20)) {
                this.trafficData = {
                    lastUpdated: new Date(),
                    conditions: 'heavy',
                    delayMinutes: Math.floor(Math.random() * 15) + 5,
                    incidents: ['Heavy traffic on Whitefield Main Road'],
                    averageSpeed: 15
                };
            } else if ((hour >= 11 && hour <= 16) || (hour >= 21 && hour <= 23)) {
                this.trafficData = {
                    lastUpdated: new Date(),
                    conditions: 'moderate',
                    delayMinutes: Math.floor(Math.random() * 8) + 2,
                    incidents: [],
                    averageSpeed: 20
                };
            } else {
                this.trafficData = {
                    lastUpdated: new Date(),
                    conditions: 'light',
                    delayMinutes: 0,
                    incidents: [],
                    averageSpeed: 30
                };
            }
            
            console.log('Traffic conditions updated:', this.trafficData.conditions);
            
        } catch (error) {
            console.error('Error updating traffic conditions:', error);
        }
    }

    /**
     * Generate location-based response message
     */
    generateLocationResponse(nearestStop, walkingInfo, nextShuttles) {
        const distance = (nearestStop.distance * 1000).toFixed(0);
        const walkTime = walkingInfo.walkingTime;
        
        let response = `📍 *Location Analysis*\n\n`;
        response += `🚩 Nearest Stop: *${nearestStop.name}*\n`;
        response += `📏 Distance: ${distance}m (${walkTime} min walk)\n`;
        response += `🚶‍♂️ Direction: Head ${walkingInfo.direction}\n\n`;
        
        // Add shuttle timing
        response += `🚌 *Next Shuttles:*\n`;
        nextShuttles.slice(0, 3).forEach((shuttle, index) => {
            const prefix = index === 0 ? '🟢' : '⏰';
            response += `${prefix} ${shuttle.time} - ${shuttle.route}\n`;
        });
        
        // Add traffic information
        if (this.trafficData.delayMinutes > 0) {
            response += `\n🚨 *Traffic Alert:*\n`;
            response += `⚠️ ${this.trafficData.conditions.toUpperCase()} traffic detected\n`;
            response += `⏱️ Expected delay: ${this.trafficData.delayMinutes} minutes\n`;
            
            if (this.trafficData.incidents.length > 0) {
                response += `📢 ${this.trafficData.incidents[0]}\n`;
            }
        }
        
        // Add walking directions
        response += `\n🗺️ *Walking Directions:*\n`;
        walkingInfo.steps.forEach((step, index) => {
            response += `${index + 1}. ${step}\n`;
        });
        
        return response;
    }

    /**
     * Get traffic alert for proactive notifications
     */
    getTrafficAlert() {
        if (this.trafficData.delayMinutes > 10) {
            return {
                type: 'traffic_delay',
                severity: 'high',
                message: `🚨 *SHUTTLE ALERT* 🚨\n⏰ ${new Date().toLocaleTimeString()} Update\n🚦 Heavy traffic detected on shuttle route\n⏱️ Expected delay: ${this.trafficData.delayMinutes} minutes\n💡 Consider alternative transportation`
            };
        } else if (this.trafficData.delayMinutes > 5) {
            return {
                type: 'traffic_delay',
                severity: 'medium',
                message: `⚠️ Traffic update: Moderate delays expected (${this.trafficData.delayMinutes} min)`
            };
        }
        return null;
    }

    /**
     * Handle text queries about location and traffic
     */
    async handleLocationQuery(query) {
        const lowerQuery = query.toLowerCase();
        
        if (lowerQuery.includes('traffic') || lowerQuery.includes('delay')) {
            await this.updateTrafficConditions();
            
            let response = `🚦 *Current Traffic Status*\n\n`;
            response += `📊 Conditions: ${this.trafficData.conditions.toUpperCase()}\n`;
            response += `⏱️ Expected delay: ${this.trafficData.delayMinutes} minutes\n`;
            response += `🚗 Average speed: ${this.trafficData.averageSpeed} km/h\n`;
            response += `🕐 Last updated: ${this.trafficData.lastUpdated.toLocaleTimeString()}\n`;
            
            if (this.trafficData.incidents.length > 0) {
                response += `\n📢 *Incidents:*\n`;
                this.trafficData.incidents.forEach(incident => {
                    response += `• ${incident}\n`;
                });
            }
            
            return response;
        }
        
        if (lowerQuery.includes('location') || lowerQuery.includes('stops') || lowerQuery.includes('nearest')) {
            let response = `📍 *Shuttle Stop Locations*\n\n`;
            
            Object.values(this.shuttleStops).forEach(stop => {
                response += `🚏 *${stop.name}*\n`;
                response += `📧 ${stop.address}\n`;
                response += `🏢 Near: ${stop.landmarks.join(', ')}\n\n`;
            });
            
            response += `💡 *Tip:* Share your live location for personalized directions and timing!`;
            return response;
        }
        
        return null; // Not a location-related query
    }

    /**
     * Get all shuttle stops information
     */
    getAllStops() {
        return this.shuttleStops;
    }

    /**
     * Get current traffic conditions
     */
    getCurrentTraffic() {
        return this.trafficData;
    }
}

module.exports = LocationManager;