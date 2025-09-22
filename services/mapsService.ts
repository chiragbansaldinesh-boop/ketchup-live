import { CafeMarker, UserLocation } from '@/types/maps';

class MapsService {
  private static instance: MapsService;

  static getInstance(): MapsService {
    if (!MapsService.instance) {
      MapsService.instance = new MapsService();
    }
    return MapsService.instance;
  }

  /**
   * Get sample café data - replace with Firestore integration later
   */
  getSampleCafes(): CafeMarker[] {
    return [
      {
        id: 'cafe_001',
        name: 'Blue Bottle Coffee',
        type: 'cafe',
        coordinate: {
          latitude: 37.7749,
          longitude: -122.4194,
        },
        address: '123 Main St, San Francisco, CA',
        rating: 4.8,
        activeUsers: 8,
        isPartner: true,
      },
      {
        id: 'bar_001',
        name: 'The Rusty Anchor',
        type: 'bar',
        coordinate: {
          latitude: 37.7849,
          longitude: -122.4094,
        },
        address: '456 Ocean Ave, San Francisco, CA',
        rating: 4.6,
        activeUsers: 12,
        isPartner: true,
      },
      {
        id: 'restaurant_001',
        name: 'Sunset Bistro',
        type: 'restaurant',
        coordinate: {
          latitude: 37.7649,
          longitude: -122.4294,
        },
        address: '789 Sunset Blvd, San Francisco, CA',
        rating: 4.7,
        activeUsers: 5,
        isPartner: false,
      },
      {
        id: 'cafe_002',
        name: 'Central Park Café',
        type: 'cafe',
        coordinate: {
          latitude: 37.7949,
          longitude: -122.4394,
        },
        address: '321 Park St, San Francisco, CA',
        rating: 4.9,
        activeUsers: 15,
        isPartner: true,
      },
      {
        id: 'bar_002',
        name: 'Rooftop Lounge',
        type: 'bar',
        coordinate: {
          latitude: 37.7549,
          longitude: -122.4494,
        },
        address: '654 High St, San Francisco, CA',
        rating: 4.5,
        activeUsers: 20,
        isPartner: false,
      },
    ];
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(coord1: UserLocation, coord2: { latitude: number; longitude: number }): number {
    const R = 6371000; // Earth's radius in meters
    const φ1 = (coord1.latitude * Math.PI) / 180;
    const φ2 = (coord2.latitude * Math.PI) / 180;
    const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Get cafes within specified radius
   */
  getCafesNearLocation(userLocation: UserLocation, radiusMeters: number = 2000): CafeMarker[] {
    const allCafes = this.getSampleCafes();
    
    return allCafes.filter(cafe => {
      const distance = this.calculateDistance(userLocation, cafe.coordinate);
      return distance <= radiusMeters;
    });
  }

  /**
   * Format distance for display
   */
  formatDistance(distanceMeters: number): string {
    if (distanceMeters < 1000) {
      return `${Math.round(distanceMeters)}m`;
    }
    return `${(distanceMeters / 1000).toFixed(1)}km`;
  }

  /**
   * Get marker color based on venue type
   */
  getMarkerColor(type: 'cafe' | 'bar' | 'restaurant'): string {
    switch (type) {
      case 'cafe':
        return '#8B4513'; // Brown for coffee
      case 'bar':
        return '#9333EA'; // Purple for bars
      case 'restaurant':
        return '#059669'; // Green for restaurants
      default:
        return '#E53935'; // Default red
    }
  }
}

export const mapsService = MapsService.getInstance();