import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import { MapPin, Users, Coffee, Wine, UtensilsCrossed, Navigation } from 'lucide-react-native';

// Types for our map data
interface MapLocation {
  latitude: number;
  longitude: number;
}

interface VenueMarker {
  id: string;
  name: string;
  type: 'cafe' | 'bar' | 'restaurant';
  coordinate: MapLocation;
  address: string;
  activeUsers: number;
  isPartner: boolean;
}

interface UserMarker {
  id: string;
  name: string;
  coordinate: MapLocation;
  distance: number; // in meters
  isOnline: boolean;
}

// Native maps components (iOS/Android only)
let MapView: any = null;
let Marker: any = null;
let Callout: any = null;
let PROVIDER_GOOGLE: any = null;

// Conditionally import react-native-maps only on native platforms
if (Platform.OS !== 'web') {
  try {
    const Maps = require('react-native-maps');
    MapView = Maps.default;
    Marker = Maps.Marker;
    Callout = Maps.Callout;
    PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
  } catch (error) {
    console.warn('react-native-maps not available:', error);
  }
}

const { width, height } = Dimensions.get('window');

// Mock data - TODO: Replace with Firestore queries
const mockVenues: VenueMarker[] = [
  {
    id: 'venue_1',
    name: 'Blue Bottle Coffee',
    type: 'cafe',
    coordinate: { latitude: 37.7749, longitude: -122.4194 },
    address: '123 Main St, San Francisco',
    activeUsers: 8,
    isPartner: true,
  },
  {
    id: 'venue_2',
    name: 'The Rusty Anchor',
    type: 'bar',
    coordinate: { latitude: 37.7849, longitude: -122.4094 },
    address: '456 Ocean Ave, San Francisco',
    activeUsers: 12,
    isPartner: true,
  },
  {
    id: 'venue_3',
    name: 'Sunset Bistro',
    type: 'restaurant',
    coordinate: { latitude: 37.7649, longitude: -122.4294 },
    address: '789 Sunset Blvd, San Francisco',
    activeUsers: 5,
    isPartner: false,
  },
];

// Mock nearby users - TODO: Replace with real user data filtered by 200ft radius
const mockNearbyUsers: UserMarker[] = [
  {
    id: 'user_1',
    name: 'Emma',
    coordinate: { latitude: 37.7759, longitude: -122.4184 },
    distance: 45, // meters
    isOnline: true,
  },
  {
    id: 'user_2',
    name: 'Alex',
    coordinate: { latitude: 37.7739, longitude: -122.4204 },
    distance: 67, // meters
    isOnline: true,
  },
];

export default function MapScreen() {
  const [userLocation, setUserLocation] = useState<MapLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [locationPermission, setLocationPermission] = useState<Location.PermissionStatus | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<VenueMarker | null>(null);
  const [showUsers, setShowUsers] = useState(false);
  const mapRef = useRef<any>(null);

  // Initialize location and permissions
  useEffect(() => {
    initializeLocation();
  }, []);

  const initializeLocation = async () => {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status);

      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please enable location access to see nearby venues and people.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => Location.requestForegroundPermissionsAsync() },
          ]
        );
        setIsLoading(false);
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Unable to get your current location.');
    } finally {
      setIsLoading(false);
    }
  };

  const getVenueIcon = (type: 'cafe' | 'bar' | 'restaurant') => {
    switch (type) {
      case 'cafe':
        return <Coffee size={20} color="#8B4513" />;
      case 'bar':
        return <Wine size={20} color="#9333EA" />;
      case 'restaurant':
        return <UtensilsCrossed size={20} color="#059669" />;
      default:
        return <MapPin size={20} color="#E53935" />;
    }
  };

  const getVenueColor = (type: 'cafe' | 'bar' | 'restaurant') => {
    switch (type) {
      case 'cafe':
        return '#8B4513';
      case 'bar':
        return '#9333EA';
      case 'restaurant':
        return '#059669';
      default:
        return '#E53935';
    }
  };

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      if (Platform.OS === 'web') {
        // TODO: Implement web map centering
        console.log('Centering web map on user location');
      } else {
        mapRef.current.animateToRegion({
          ...userLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    }
  };

  // Web Map Implementation
  const WebMapView = () => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const googleMapRef = useRef<any>(null);

    useEffect(() => {
      // TODO: Replace with actual Google Maps API key from environment variable
      const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDQSxUF6PJipyMLI23_jvDpgI6gA0uhwcY';
      
      const initializeGoogleMaps = () => {
        if (!mapContainerRef.current || !window.google) return;

        try {
          const map = new window.google.maps.Map(mapContainerRef.current, {
            center: userLocation || { lat: 37.7749, lng: -122.4194 },
            zoom: 15,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
            ],
          });

          googleMapRef.current = map;

          // Add user location marker
          if (userLocation) {
            new window.google.maps.Marker({
              position: { lat: userLocation.latitude, lng: userLocation.longitude },
              map: map,
              title: 'Your Location',
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: '#4285F4',
                fillOpacity: 1,
                strokeColor: '#FFFFFF',
                strokeWeight: 2,
              },
            });
          }

          // Add venue markers
          mockVenues.forEach((venue) => {
            const marker = new window.google.maps.Marker({
              position: { lat: venue.coordinate.latitude, lng: venue.coordinate.longitude },
              map: map,
              title: venue.name,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: getVenueColor(venue.type),
                fillOpacity: 1,
                strokeColor: '#FFFFFF',
                strokeWeight: 2,
              },
            });

            const infoWindow = new window.google.maps.InfoWindow({
              content: `
                <div style="padding: 8px;">
                  <h3 style="margin: 0 0 4px 0; font-size: 16px;">${venue.name}</h3>
                  <p style="margin: 0; color: #666; font-size: 14px;">${venue.address}</p>
                  <p style="margin: 4px 0 0 0; color: #E53935; font-size: 12px;">${venue.activeUsers} people here</p>
                </div>
              `,
            });

            marker.addListener('click', () => {
              infoWindow.open(map, marker);
              setSelectedVenue(venue);
            });
          });

          // Add nearby user markers if enabled
          if (showUsers) {
            mockNearbyUsers.forEach((user) => {
              new window.google.maps.Marker({
                position: { lat: user.coordinate.latitude, lng: user.coordinate.longitude },
                map: map,
                title: user.name,
                icon: {
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 6,
                  fillColor: user.isOnline ? '#10B981' : '#6B7280',
                  fillOpacity: 1,
                  strokeColor: '#FFFFFF',
                  strokeWeight: 1,
                },
              });
            });
          }
        } catch (error) {
          console.error('Error initializing Google Maps:', error);
        }
      };

      // Load Google Maps API
      if (!window.google) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = initializeGoogleMaps;
        document.head.appendChild(script);
      } else {
        initializeGoogleMaps();
      }
    }, [userLocation, showUsers]);

    return (
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 0,
        }}
      />
    );
  };

  // Native Map Implementation
  const NativeMapView = () => {
    if (!MapView) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Maps not available</Text>
        </View>
      );
    }

    return (
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: userLocation?.latitude || 37.7749,
          longitude: userLocation?.longitude || -122.4194,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
      >
        {/* Venue Markers */}
        {mockVenues.map((venue) => (
          <Marker
            key={venue.id}
            coordinate={venue.coordinate}
            title={venue.name}
            description={`${venue.activeUsers} people here`}
            pinColor={getVenueColor(venue.type)}
            onPress={() => setSelectedVenue(venue)}
          >
            <Callout>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{venue.name}</Text>
                <Text style={styles.calloutAddress}>{venue.address}</Text>
                <View style={styles.calloutStats}>
                  <Users size={12} color="#E53935" />
                  <Text style={styles.calloutUsers}>{venue.activeUsers} people here</Text>
                </View>
              </View>
            </Callout>
          </Marker>
        ))}

        {/* Nearby User Markers */}
        {showUsers &&
          mockNearbyUsers.map((user) => (
            <Marker
              key={user.id}
              coordinate={user.coordinate}
              title={user.name}
              pinColor={user.isOnline ? '#10B981' : '#6B7280'}
            />
          ))}
      </MapView>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E53935" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  if (locationPermission !== 'granted') {
    return (
      <View style={styles.errorContainer}>
        <MapPin size={48} color="#9CA3AF" />
        <Text style={styles.errorTitle}>Location Access Required</Text>
        <Text style={styles.errorText}>
          Please enable location permissions to see nearby venues and people.
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={initializeLocation}>
          <Text style={styles.retryButtonText}>Enable Location</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map Container */}
      <View style={styles.mapContainer}>
        {Platform.OS === 'web' ? <WebMapView /> : <NativeMapView />}
      </View>

      {/* Map Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.controlButton} onPress={centerOnUser}>
          <Navigation size={20} color="#374151" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.controlButton, showUsers && styles.controlButtonActive]}
          onPress={() => setShowUsers(!showUsers)}
        >
          <Users size={20} color={showUsers ? "#FFFFFF" : "#374151"} />
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet - Venue Info */}
      {selectedVenue && (
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHandle} />
          <View style={styles.venueInfo}>
            <View style={styles.venueHeader}>
              <View style={styles.venueIconContainer}>
                {getVenueIcon(selectedVenue.type)}
              </View>
              <View style={styles.venueDetails}>
                <Text style={styles.venueName}>{selectedVenue.name}</Text>
                <Text style={styles.venueAddress}>{selectedVenue.address}</Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedVenue(null)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.venueStats}>
              <View style={styles.statItem}>
                <Users size={16} color="#E53935" />
                <Text style={styles.statText}>{selectedVenue.activeUsers} people here</Text>
              </View>
              {selectedVenue.isPartner && (
                <View style={styles.partnerBadge}>
                  <Text style={styles.partnerText}>Partner Venue</Text>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.checkInButton}>
              <Text style={styles.checkInButtonText}>Check In Here</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    backgroundColor: '#F8F9FA',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: '#E53935',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  controlsContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    gap: 12,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  controlButtonActive: {
    backgroundColor: '#E53935',
  },
  calloutContainer: {
    padding: 12,
    minWidth: 200,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  calloutAddress: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  calloutStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calloutUsers: {
    fontSize: 12,
    color: '#E53935',
    fontWeight: '600',
    marginLeft: 4,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 34,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  bottomSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  venueInfo: {
    paddingHorizontal: 20,
  },
  venueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  venueIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  venueDetails: {
    flex: 1,
  },
  venueName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  venueAddress: {
    fontSize: 14,
    color: '#6B7280',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#6B7280',
    fontWeight: '300',
  },
  venueStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: '#E53935',
    fontWeight: '600',
    marginLeft: 6,
  },
  partnerBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  partnerText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
  },
  checkInButton: {
    backgroundColor: '#E53935',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});