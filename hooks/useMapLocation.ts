import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { UserLocation } from '@/types/maps';
import { radarService } from '@/services/radarService';

export interface UseMapLocationOptions {
  enableRadar?: boolean;
  enableGeofences?: boolean;
  onGeofenceEvent?: (event: any) => void;
}

export interface MapLocationState {
  userLocation: UserLocation | null;
  isLoading: boolean;
  error: string | null;
  permissionStatus: Location.PermissionStatus | null;
  hasBackgroundPermission: boolean;
}

export function useMapLocation({
  enableRadar = true,
  enableGeofences = true,
  onGeofenceEvent,
}: UseMapLocationOptions = {}) {
  const [locationState, setLocationState] = useState<MapLocationState>({
    userLocation: null,
    isLoading: true,
    error: null,
    permissionStatus: null,
    hasBackgroundPermission: false,
  });

  const watchSubscription = useRef<Location.LocationSubscription | null>(null);
  const isMounted = useRef(true);
  const radarInitialized = useRef(false);

  const requestPermissions = async (): Promise<boolean> => {
    try {
      // Request foreground permissions
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        if (!isMounted.current) return false;
        setLocationState(prev => ({
          ...prev,
          error: 'Location permission denied. Please enable location access in settings.',
          permissionStatus: foregroundStatus,
          isLoading: false,
        }));
        return false;
      }

      // Request background permissions for better tracking
      let hasBackground = false;
      if (Platform.OS !== 'web') {
        const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
        hasBackground = backgroundStatus === 'granted';
        
        if (backgroundStatus !== 'granted') {
          console.log('Background location permission not granted, using foreground only');
        }
      }

      if (!isMounted.current) return false;
      setLocationState(prev => ({
        ...prev,
        permissionStatus: foregroundStatus,
        hasBackgroundPermission: hasBackground,
        error: null,
      }));

      return true;
    } catch (error) {
      if (!isMounted.current) return false;
      setLocationState(prev => ({
        ...prev,
        error: `Permission error: ${error}`,
        isLoading: false,
      }));
      return false;
    }
  };

  const initializeRadar = async () => {
    if (!enableRadar || radarInitialized.current || Platform.OS === 'web') {
      return;
    }

    try {
      const success = await radarService.initialize({
        publishableKey: 'prj_test_pk_YOUR_RADAR_PUBLISHABLE_KEY_HERE', // TODO: Replace with actual key
        userId: 'user_123', // TODO: Replace with actual user ID
        description: 'Ketchup.live user',
        metadata: { app: 'ketchup-live' },
      });

      if (success) {
        radarInitialized.current = true;
        
        // Set up geofence listener
        if (enableGeofences && onGeofenceEvent) {
          radarService.addGeofenceListener(onGeofenceEvent);
        }
        
        // Start Radar tracking
        await radarService.startTracking();
      }
    } catch (error) {
      console.error('Failed to initialize Radar:', error);
    }
  };

  const updateLocation = (location: Location.LocationObject) => {
    if (!isMounted.current) return;
    
    const userLocation: UserLocation = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy || undefined,
      timestamp: location.timestamp,
    };

    setLocationState(prev => ({
      ...prev,
      userLocation,
      isLoading: false,
      error: null,
    }));
  };

  const startLocationTracking = async () => {
    try {
      // Get initial location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      updateLocation(location);

      // Start watching location changes
      watchSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        updateLocation
      );
    } catch (error) {
      if (!isMounted.current) return;
      setLocationState(prev => ({
        ...prev,
        error: `Location tracking error: ${error}`,
        isLoading: false,
      }));
    }
  };

  const stopLocationTracking = () => {
    if (watchSubscription.current && typeof watchSubscription.current.remove === 'function') {
      watchSubscription.current.remove();
      watchSubscription.current = null;
    }
  };

  const getCurrentLocation = async (): Promise<UserLocation | null> => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || undefined,
        timestamp: location.timestamp,
      };
    } catch (error) {
      console.error('Failed to get current location:', error);
      return null;
    }
  };

  useEffect(() => {
    isMounted.current = true;
    
    const initializeLocation = async () => {
      const hasPermission = await requestPermissions();
      if (hasPermission) {
        await startLocationTracking();
        await initializeRadar();
      }
    };

    initializeLocation();

    return () => {
      isMounted.current = false;
      stopLocationTracking();
      if (enableRadar && Platform.OS !== 'web') {
        radarService.stopTracking();
      }
    };
  }, [enableRadar, enableGeofences]);

  return {
    ...locationState,
    getCurrentLocation,
    requestPermissions,
    startTracking: startLocationTracking,
    stopTracking: stopLocationTracking,
  };
}