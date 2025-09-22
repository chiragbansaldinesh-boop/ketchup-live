import Radar from 'react-native-radar';
import { Platform } from 'react-native';
import { RadarConfig, GeofenceEvent, UserLocation } from '@/types/maps';

class RadarService {
  private static instance: RadarService;
  private isInitialized = false;
  private geofenceListeners: ((event: GeofenceEvent) => void)[] = [];

  static getInstance(): RadarService {
    if (!RadarService.instance) {
      RadarService.instance = new RadarService();
    }
    return RadarService.instance;
  }

  /**
   * Initialize Radar SDK with API key
   */
  async initialize(config: RadarConfig): Promise<boolean> {
    try {
      // TODO: Replace with your actual Radar.io publishable key
      const RADAR_API_KEY = config.publishableKey || 'prj_test_pk_YOUR_RADAR_PUBLISHABLE_KEY_HERE';
      
      await Radar.initialize(RADAR_API_KEY);
      
      if (config.userId) {
        await Radar.setUserId(config.userId);
      }
      
      if (config.description) {
        await Radar.setDescription(config.description);
      }
      
      if (config.metadata) {
        await Radar.setMetadata(config.metadata);
      }

      // Set up event listeners
      this.setupEventListeners();
      
      this.isInitialized = true;
      console.log('Radar SDK initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Radar SDK:', error);
      return false;
    }
  }

  /**
   * Set up Radar event listeners for geofences
   */
  private setupEventListeners() {
    // Listen for geofence events
    Radar.on('events', (result) => {
      console.log('Radar events received:', result);
      
      if (result.events) {
        result.events.forEach((event: any) => {
          if (event.type === 'user.entered_geofence' || event.type === 'user.exited_geofence') {
            const geofenceEvent: GeofenceEvent = {
              type: event.type === 'user.entered_geofence' ? 'enter' : 'exit',
              cafeId: event.geofence?.externalId || event.geofence?.tag || 'unknown',
              cafeName: event.geofence?.description || 'Unknown Venue',
              timestamp: new Date(event.createdAt),
              location: {
                latitude: event.location?.latitude || 0,
                longitude: event.location?.longitude || 0,
                accuracy: event.location?.accuracy,
              },
            };
            
            console.log(`🎯 Geofence ${geofenceEvent.type}:`, geofenceEvent);
            
            // Notify all listeners
            this.geofenceListeners.forEach(listener => listener(geofenceEvent));
          }
        });
      }
    });

    // Listen for location updates
    Radar.on('location', (result) => {
      console.log('📍 Radar location update:', result.location);
    });

    // Listen for errors
    Radar.on('error', (error) => {
      console.error('❌ Radar error:', error);
    });
  }

  /**
   * Start tracking user location
   */
  async startTracking(): Promise<boolean> {
    if (!this.isInitialized) {
      console.error('Radar SDK not initialized');
      return false;
    }

    try {
      // Start continuous tracking for better accuracy
      await Radar.startTrackingContinuous();
      console.log('🚀 Radar tracking started');
      return true;
    } catch (error) {
      console.error('Failed to start Radar tracking:', error);
      return false;
    }
  }

  /**
   * Stop tracking user location
   */
  async stopTracking(): Promise<void> {
    try {
      await Radar.stopTracking();
      console.log('⏹️ Radar tracking stopped');
    } catch (error) {
      console.error('Failed to stop Radar tracking:', error);
    }
  }

  /**
   * Create geofences around café locations
   */
  async createCafeGeofences(cafes: Array<{ id: string; name: string; latitude: number; longitude: number }>): Promise<void> {
    try {
      const geofences = cafes.map(cafe => ({
        _id: cafe.id,
        description: cafe.name,
        tag: 'cafe',
        externalId: cafe.id,
        center: {
          latitude: cafe.latitude,
          longitude: cafe.longitude,
        },
        radius: 60, // 200 feet in meters
      }));

      // Note: In a real implementation, you'd create these geofences on Radar's dashboard
      // or via their API. This is a placeholder for the client-side setup.
      console.log('📍 Would create geofences for cafes:', geofences);
      
      // For now, we'll use Radar's trip tracking which can detect when users
      // enter/exit areas of interest
      await Radar.startTrip({
        externalId: 'cafe_discovery_trip',
        destinationGeofenceTag: 'cafe',
        destinationGeofenceExternalId: cafes[0]?.id,
      });
      
    } catch (error) {
      console.error('Failed to create café geofences:', error);
    }
  }

  /**
   * Get current location using Radar's high-accuracy positioning
   */
  async getCurrentLocation(): Promise<UserLocation | null> {
    try {
      const result = await Radar.getLocation();
      
      if (result.status === 'SUCCESS' && result.location) {
        return {
          latitude: result.location.latitude,
          longitude: result.location.longitude,
          accuracy: result.location.accuracy,
          timestamp: Date.now(),
        };
      }
      
      return null;
    } catch (error) {
      console.error('Failed to get current location from Radar:', error);
      return null;
    }
  }

  /**
   * Add listener for geofence events
   */
  addGeofenceListener(listener: (event: GeofenceEvent) => void): () => void {
    this.geofenceListeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.geofenceListeners.indexOf(listener);
      if (index > -1) {
        this.geofenceListeners.splice(index, 1);
      }
    };
  }

  /**
   * Check if user is currently within any café geofence
   */
  async checkCurrentGeofences(): Promise<any[]> {
    try {
      const result = await Radar.searchGeofences({
        radius: 100,
        tags: ['cafe'],
        limit: 10,
      });
      
      return result.geofences || [];
    } catch (error) {
      console.error('Failed to check current geofences:', error);
      return [];
    }
  }
}

export const radarService = RadarService.getInstance();