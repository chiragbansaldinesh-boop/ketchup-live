export interface CafeMarker {
  id: string;
  name: string;
  type: 'cafe' | 'bar' | 'restaurant';
  coordinate: {
    latitude: number;
    longitude: number;
  };
  address: string;
  rating: number;
  activeUsers: number;
  isPartner: boolean;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
}

export interface GeofenceEvent {
  type: 'enter' | 'exit';
  cafeId: string;
  cafeName: string;
  timestamp: Date;
  location: UserLocation;
}

export interface RadarConfig {
  publishableKey: string;
  userId?: string;
  description?: string;
  metadata?: Record<string, any>;
}