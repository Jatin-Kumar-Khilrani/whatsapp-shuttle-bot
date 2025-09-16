/**
 * Multi-Modal Transport Integration
 * Integrates shuttle service with other transport modes for comprehensive journey planning
 */

import axios from 'axios';

class MultiModalTransportManager {
    constructor() {
        // Transport API configurations
        this.config = {
            // Bangalore Metro API (BMRCL)
            metro: {
                baseUrl: process.env.BMRCL_API_URL || 'https://api.bmrcl.com/v1',
                apiKey: process.env.BMRCL_API_KEY || '',
                enabled: true
            },
            
            // BMTC Bus API
            bmtc: {
                baseUrl: process.env.BMTC_API_URL || 'https://api.mybmtc.karnataka.gov.in/v1',
                apiKey: process.env.BMTC_API_KEY || '',
                enabled: false // Limited API access
            },
            
            // Google Maps (for auto-rickshaw and taxi)
            googleMaps: {
                apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
                enabled: !!process.env.GOOGLE_MAPS_API_KEY
            },
            
            // Ola/Uber integration (mock for now)
            rideshare: {
                olaApiKey: process.env.OLA_API_KEY || '',
                uberApiKey: process.env.UBER_API_KEY || '',
                enabled: false
            }
        };
        
        // Transport mode definitions
        this.transportModes = {
            shuttle: {
                name: 'Republic Shuttle',
                cost: { min: 30, max: 50 },
                speed: 25, // km/h average
                comfort: 4,
                reliability: 5,
                availability: 'scheduled'
            },
            metro: {
                name: 'Namma Metro',
                cost: { min: 10, max: 60 },
                speed: 35,
                comfort: 4,
                reliability: 5,
                availability: 'frequent'
            },
            bus: {
                name: 'BMTC Bus',
                cost: { min: 8, max: 25 },
                speed: 20,
                comfort: 2,
                reliability: 3,
                availability: 'frequent'
            },
            auto: {
                name: 'Auto Rickshaw',
                cost: { min: 25, max: 150 },
                speed: 30,
                comfort: 2,
                reliability: 4,
                availability: 'on-demand'
            },
            cab: {
                name: 'Taxi/Cab',
                cost: { min: 50, max: 300 },
                speed: 35,
                comfort: 5,
                reliability: 4,
                availability: 'on-demand'
            }
        };
        
        // Key locations in our service area
        this.keyLocations = {
            'rotunda': { name: 'Rotunda Circle', coords: [12.9716, 77.7499], metro: null, bus: true },
            'nallurhalli': { name: 'Nallurhalli Metro', coords: [12.9698, 77.7499], metro: 'Nallurhalli', bus: true },
            'ttmc': { name: 'TTMC Bus Stand', coords: [12.9695, 77.7540], metro: null, bus: true },
            'whitefield': { name: 'Whitefield Railway Station', coords: [12.9698, 77.7499], metro: null, bus: true },
            'forum_mall': { name: 'Forum Value Mall', coords: [12.9716, 77.7499], metro: 'Nallurhalli', bus: true },
            'itpl': { name: 'ITPL', coords: [12.9845, 77.7266], metro: null, bus: true }
        };
        
        console.log('🚌 Multi-Modal Transport Manager initialized');
        this.validateConfiguration();
    }

    validateConfiguration() {
        console.log('🔧 Transport Integration Status:');
        console.log(`  Metro API: ${this.config.metro.enabled ? '✅' : '❌'} Enabled`);
        console.log(`  BMTC Bus: ${this.config.bmtc.enabled ? '✅' : '⚠️'} Limited`);
        console.log(`  Google Maps: ${this.config.googleMaps.enabled ? '✅' : '❌'} ${this.config.googleMaps.enabled ? 'Configured' : 'No API Key'}`);
        console.log(`  Rideshare: ${this.config.rideshare.enabled ? '✅' : '❌'} Not Available`);
    }

    // === JOURNEY PLANNING ===

    async planJourney(from, to, preferences = {}) {
        try {
            console.log(`🗺️ Planning journey from ${from} to ${to}`);
            
            const fromLocation = this.resolveLocation(from);
            const toLocation = this.resolveLocation(to);
            
            if (!fromLocation || !toLocation) {
                return {
                    success: false,
                    error: 'Could not resolve locations',
                    suggestions: Object.keys(this.keyLocations)
                };
            }
            
            // Generate multiple route options
            const routes = await this.generateRouteOptions(fromLocation, toLocation, preferences);
            
            // Sort by user preferences or default criteria
            const sortedRoutes = this.sortRoutesByPreference(routes, preferences);
            
            return {
                success: true,
                from: fromLocation,
                to: toLocation,
                routes: sortedRoutes,
                totalOptions: routes.length,
                bestRoute: sortedRoutes[0],
                metadata: {
                    timestamp: new Date().toISOString(),
                    preferences: preferences
                }
            };
            
        } catch (error) {
            console.error('Error in journey planning:', error);
            return {
                success: false,
                error: 'Journey planning failed',
                fallback: 'Try checking individual transport modes'
            };
        }
    }

    generateRouteOptions(from, to, preferences) {
        const routes = [];
        
        // Route 1: Direct shuttle (if available)
        const shuttleRoute = this.generateShuttleRoute(from, to);
        if (shuttleRoute) routes.push(shuttleRoute);
        
        // Route 2: Metro + Shuttle combination
        const metroShuttleRoute = this.generateMetroShuttleRoute(from, to);
        if (metroShuttleRoute) routes.push(metroShuttleRoute);
        
        // Route 3: Bus + Shuttle combination
        const busShuttleRoute = this.generateBusShuttleRoute(from, to);
        if (busShuttleRoute) routes.push(busShuttleRoute);
        
        // Route 4: Auto rickshaw direct
        const autoRoute = this.generateAutoRoute(from, to);
        if (autoRoute) routes.push(autoRoute);
        
        // Route 5: Mixed mode (Bus + Metro + Shuttle)
        const mixedRoute = this.generateMixedModeRoute(from, to);
        if (mixedRoute) routes.push(mixedRoute);
        
        return routes;
    }

    generateShuttleRoute(from, to) {
        // Check if direct shuttle route exists
        const shuttleStops = ['rotunda', 'nallurhalli', 'ttmc'];
        const fromKey = this.getLocationKey(from);
        const toKey = this.getLocationKey(to);
        
        if (shuttleStops.includes(fromKey) && shuttleStops.includes(toKey)) {
            return {
                id: 'shuttle-direct',
                name: 'Direct Shuttle',
                modes: ['shuttle'],
                steps: [{
                    mode: 'shuttle',
                    from: from.name,
                    to: to.name,
                    duration: 25,
                    cost: 40,
                    description: `Take Republic Shuttle from ${from.name} to ${to.name}`
                }],
                totalDuration: 25,
                totalCost: 40,
                totalDistance: this.calculateDistance(from.coords, to.coords),
                comfort: 4,
                reliability: 5,
                advantages: ['Direct route', 'Reliable timing', 'Comfortable'],
                disadvantages: ['Fixed schedule', 'Limited stops']
            };
        }
        return null;
    }

    generateMetroShuttleRoute(from, to) {
        const fromKey = this.getLocationKey(from);
        const toKey = this.getLocationKey(to);
        
        // Example: From ITPL to Rotunda via Metro + Shuttle
        if (fromKey === 'itpl' && toKey === 'rotunda') {
            return {
                id: 'metro-shuttle',
                name: 'Metro + Shuttle',
                modes: ['walk', 'metro', 'shuttle'],
                steps: [
                    {
                        mode: 'walk',
                        from: 'ITPL',
                        to: 'Nallurhalli Metro',
                        duration: 8,
                        cost: 0,
                        description: 'Walk to Nallurhalli Metro Station'
                    },
                    {
                        mode: 'metro',
                        from: 'Nallurhalli',
                        to: 'Nallurhalli',
                        duration: 0,
                        cost: 0,
                        description: 'Already at metro station'
                    },
                    {
                        mode: 'shuttle',
                        from: 'Nallurhalli Metro',
                        to: 'Rotunda Circle',
                        duration: 15,
                        cost: 35,
                        description: 'Take shuttle to Rotunda Circle'
                    }
                ],
                totalDuration: 23,
                totalCost: 35,
                totalDistance: 5.2,
                comfort: 4,
                reliability: 4,
                advantages: ['Cost effective', 'Good connectivity'],
                disadvantages: ['Multiple transfers', 'Walking required']
            };
        }
        return null;
    }

    generateBusShuttleRoute(from, to) {
        // Simplified bus + shuttle combination
        return {
            id: 'bus-shuttle',
            name: 'BMTC Bus + Shuttle',
            modes: ['walk', 'bus', 'shuttle'],
            steps: [
                {
                    mode: 'walk',
                    from: from.name,
                    to: 'Nearest Bus Stop',
                    duration: 5,
                    cost: 0,
                    description: 'Walk to nearest bus stop'
                },
                {
                    mode: 'bus',
                    from: 'Bus Stop',
                    to: 'Whitefield',
                    duration: 20,
                    cost: 15,
                    description: 'Take BMTC bus to Whitefield'
                },
                {
                    mode: 'shuttle',
                    from: 'Whitefield',
                    to: to.name,
                    duration: 10,
                    cost: 30,
                    description: 'Take shuttle to destination'
                }
            ],
            totalDuration: 35,
            totalCost: 45,
            totalDistance: 8.5,
            comfort: 3,
            reliability: 3,
            advantages: ['Economical', 'Frequent buses'],
            disadvantages: ['Crowded', 'Less reliable timing']
        };
    }

    generateAutoRoute(from, to) {
        const distance = this.calculateDistance(from.coords, to.coords);
        const estimatedCost = Math.max(25, distance * 12); // ₹12 per km minimum
        const estimatedTime = (distance / 30) * 60; // 30 km/h average
        
        return {
            id: 'auto-direct',
            name: 'Auto Rickshaw',
            modes: ['auto'],
            steps: [{
                mode: 'auto',
                from: from.name,
                to: to.name,
                duration: Math.round(estimatedTime),
                cost: Math.round(estimatedCost),
                description: `Direct auto ride from ${from.name} to ${to.name}`
            }],
            totalDuration: Math.round(estimatedTime),
            totalCost: Math.round(estimatedCost),
            totalDistance: distance,
            comfort: 2,
            reliability: 4,
            advantages: ['Door to door', 'Flexible timing', 'No waiting'],
            disadvantages: ['Weather dependent', 'Traffic affected', 'Higher cost']
        };
    }

    generateMixedModeRoute(from, to) {
        // Complex multi-modal route
        return {
            id: 'mixed-mode',
            name: 'Mixed Transport',
            modes: ['walk', 'bus', 'metro', 'shuttle'],
            steps: [
                {
                    mode: 'walk',
                    from: from.name,
                    to: 'Bus Stop',
                    duration: 5,
                    cost: 0,
                    description: 'Walk to bus stop'
                },
                {
                    mode: 'bus',
                    from: 'Bus Stop',
                    to: 'Metro Station',
                    duration: 15,
                    cost: 12,
                    description: 'Take bus to nearest metro'
                },
                {
                    mode: 'metro',
                    from: 'Metro Station',
                    to: 'Nallurhalli',
                    duration: 10,
                    cost: 25,
                    description: 'Take metro to Nallurhalli'
                },
                {
                    mode: 'shuttle',
                    from: 'Nallurhalli',
                    to: to.name,
                    duration: 15,
                    cost: 35,
                    description: 'Take shuttle to final destination'
                }
            ],
            totalDuration: 45,
            totalCost: 72,
            totalDistance: 12.5,
            comfort: 3,
            reliability: 3,
            advantages: ['Comprehensive coverage', 'Uses all modes'],
            disadvantages: ['Complex', 'Multiple transfers', 'Time consuming']
        };
    }

    // === REAL-TIME INFORMATION ===

    async getRealtimeInfo(mode, location) {
        switch (mode) {
            case 'metro':
                return await this.getMetroInfo(location);
            case 'bus':
                return await this.getBusInfo(location);
            case 'shuttle':
                return await this.getShuttleInfo(location);
            default:
                return { available: false, message: 'Real-time info not available' };
        }
    }

    async getMetroInfo(station) {
        try {
            // Mock metro API call
            return {
                station: station,
                nextTrains: [
                    { line: 'Purple Line', destination: 'Challaghatta', arrival: '3 min', platform: '1' },
                    { line: 'Purple Line', destination: 'Whitefield', arrival: '8 min', platform: '2' }
                ],
                operational: true,
                lastUpdated: new Date().toISOString()
            };
        } catch (error) {
            return { available: false, error: 'Metro info unavailable' };
        }
    }

    async getBusInfo(stop) {
        try {
            // Mock BMTC API call
            return {
                stop: stop,
                buses: [
                    { route: '500K', destination: 'KR Puram', arrival: '5 min', crowding: 'Medium' },
                    { route: '500D', destination: 'Domlur', arrival: '12 min', crowding: 'Low' },
                    { route: '201', destination: 'Shivajinagar', arrival: '18 min', crowding: 'High' }
                ],
                operational: true,
                lastUpdated: new Date().toISOString()
            };
        } catch (error) {
            return { available: false, error: 'Bus info unavailable' };
        }
    }

    async getShuttleInfo(stop) {
        // Integration with existing shuttle system
        return {
            stop: stop,
            nextShuttles: [
                { destination: 'TTMC', arrival: '12 min', seats: 'Available' },
                { destination: 'Rotunda', arrival: '25 min', seats: 'Available' }
            ],
            operational: true,
            lastUpdated: new Date().toISOString()
        };
    }

    // === UTILITY METHODS ===

    resolveLocation(locationInput) {
        const input = locationInput.toLowerCase().trim();
        
        // Direct match
        if (this.keyLocations[input]) {
            return this.keyLocations[input];
        }
        
        // Fuzzy matching
        for (const [key, location] of Object.entries(this.keyLocations)) {
            if (location.name.toLowerCase().includes(input) || input.includes(key)) {
                return location;
            }
        }
        
        return null;
    }

    getLocationKey(location) {
        for (const [key, loc] of Object.entries(this.keyLocations)) {
            if (loc.name === location.name) {
                return key;
            }
        }
        return null;
    }

    calculateDistance(coords1, coords2) {
        // Haversine formula for distance calculation
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.degreesToRadians(coords2[0] - coords1[0]);
        const dLon = this.degreesToRadians(coords2[1] - coords1[1]);
        
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(this.degreesToRadians(coords1[0])) * Math.cos(this.degreesToRadians(coords2[0])) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return Math.round(distance * 10) / 10; // Round to 1 decimal place
    }

    degreesToRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    sortRoutesByPreference(routes, preferences = {}) {
        const weights = {
            cost: preferences.priorityCost || 0.3,
            time: preferences.priorityTime || 0.4,
            comfort: preferences.priorityComfort || 0.2,
            reliability: preferences.priorityReliability || 0.1
        };
        
        return routes.sort((a, b) => {
            const scoreA = this.calculateRouteScore(a, weights);
            const scoreB = this.calculateRouteScore(b, weights);
            return scoreB - scoreA; // Higher score is better
        });
    }

    calculateRouteScore(route, weights) {
        // Normalize values (lower cost and time are better, higher comfort and reliability are better)
        const costScore = Math.max(0, 100 - route.totalCost); // Invert cost
        const timeScore = Math.max(0, 100 - route.totalDuration); // Invert time
        const comfortScore = route.comfort * 20; // Scale to 100
        const reliabilityScore = route.reliability * 20; // Scale to 100
        
        return (costScore * weights.cost +
                timeScore * weights.time +
                comfortScore * weights.comfort +
                reliabilityScore * weights.reliability);
    }

    // === ROUTE COMPARISON ===

    compareRoutes(routes) {
        if (routes.length < 2) return null;
        
        const comparison = {
            fastest: routes.reduce((min, route) => route.totalDuration < min.totalDuration ? route : min),
            cheapest: routes.reduce((min, route) => route.totalCost < min.totalCost ? route : min),
            mostComfortable: routes.reduce((max, route) => route.comfort > max.comfort ? route : max),
            mostReliable: routes.reduce((max, route) => route.reliability > max.reliability ? route : max)
        };
        
        return comparison;
    }

    // === INTEGRATION METHODS ===

    async getIntegratedSchedule(location, timeWindow = 60) {
        try {
            const [metroInfo, busInfo, shuttleInfo] = await Promise.all([
                this.getRealtimeInfo('metro', location),
                this.getRealtimeInfo('bus', location),
                this.getRealtimeInfo('shuttle', location)
            ]);
            
            return {
                location: location,
                timeWindow: `${timeWindow} minutes`,
                transport: {
                    metro: metroInfo,
                    bus: busInfo,
                    shuttle: shuttleInfo
                },
                summary: `${this.countUpcomingServices(metroInfo, busInfo, shuttleInfo)} services in next ${timeWindow} minutes`
            };
            
        } catch (error) {
            return {
                available: false,
                error: 'Unable to fetch integrated schedule'
            };
        }
    }

    countUpcomingServices(metroInfo, busInfo, shuttleInfo) {
        let count = 0;
        
        if (metroInfo.nextTrains) count += metroInfo.nextTrains.length;
        if (busInfo.buses) count += busInfo.buses.length;
        if (shuttleInfo.nextShuttles) count += shuttleInfo.nextShuttles.length;
        
        return count;
    }
}

export default MultiModalTransportManager;