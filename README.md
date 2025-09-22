# Ketchup.live - Location-Based Dating App

A React Native Expo app for meeting people at cafés, bars, and restaurants through QR code check-ins and proximity-based matching.

## Features

- 📍 **Real-time Maps**: Google Maps integration with live café/bar markers
- 🎯 **High-Accuracy Location**: Radar.io SDK for precise geofencing
- 📱 **QR Code Check-ins**: Scan venue QR codes to join location pools
- 💕 **Proximity Matching**: Swipe and match with people at the same venue
- 💬 **Real-time Chat**: Message your matches instantly
- 🏆 **Gamification**: Badges and rewards for venue exploration
- 🔒 **Privacy & Safety**: Block users, report concerns, safety tips

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Google Maps API Keys (TODO: Replace with actual keys)
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY_HERE

# Radar.io API Key (TODO: Replace with actual key)
EXPO_PUBLIC_RADAR_PUBLISHABLE_KEY=prj_test_pk_YOUR_RADAR_PUBLISHABLE_KEY_HERE
```

### 2. Google Maps Setup

1. **Get Google Maps API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable "Maps SDK for Android" and "Maps SDK for iOS"
   - Create credentials (API Key)
   - Restrict the key to your app's bundle ID

2. **Update app.json**:
   - Replace `YOUR_GOOGLE_MAPS_API_KEY_HERE` with your actual API key
   - Replace `YOUR_GOOGLE_MAPS_ANDROID_API_KEY_HERE` with Android-specific key
   - Replace `YOUR_GOOGLE_MAPS_IOS_API_KEY_HERE` with iOS-specific key

### 3. Radar.io Setup

1. **Get Radar.io API Key**:
   - Sign up at [Radar.io](https://radar.io/)
   - Create a new project
   - Get your publishable key from the dashboard

2. **Update Configuration**:
   - Replace `prj_test_pk_YOUR_RADAR_PUBLISHABLE_KEY_HERE` in `.env`
   - Update the key in `services/radarService.ts`

### 4. Supabase Setup

1. **Create Supabase Project**:
   - Go to [Supabase](https://supabase.com/)
   - Create a new project
   - Get your project URL and anon key

2. **Update Environment Variables**:
   - Replace `your_supabase_url_here` with your Supabase URL
   - Replace `your_supabase_anon_key_here` with your anon key

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build:web
```

## Key Components

- **MapScreen**: Google Maps with café markers and geofencing
- **ProximityDetector**: Radar.io integration for high-accuracy location
- **VenueSessionTimer**: Session management for venue check-ins
- **BlockUserModal**: Privacy and safety controls
- **KetchupSplashScreen**: Animated app launch screen

## Location Features

### Google Maps Integration
- Real-time user location with blue dot
- Interactive café/bar/restaurant markers
- Custom callouts with venue info and check-in buttons
- Zoom, pan, and user interaction support

### Radar.io Geofencing
- 200ft radius geofences around partner venues
- Automatic enter/exit event detection
- Background location tracking (with permission)
- High-accuracy positioning for better user experience

### Permissions
- Foreground location: Required for basic functionality
- Background location: Optional, enables automatic café detection
- Camera: Required for QR code scanning

## Platform Support

- **iOS**: Full functionality with native maps and location
- **Android**: Full functionality with native maps and location  
- **Web**: Limited functionality (maps show fallback message)

## Security & Privacy

- Row Level Security (RLS) enabled on all database tables
- User blocking and reporting system
- Privacy policy and safety tips
- Location data encrypted and secured

## TODO Items

- [ ] Replace Google Maps API key placeholders with actual keys
- [ ] Replace Radar.io API key with actual publishable key
- [ ] Set up Firestore integration for real venue data
- [ ] Implement push notifications for matches and messages
- [ ] Add venue partner dashboard
- [ ] Implement premium subscription features

## Architecture

```
app/
├── (tabs)/           # Main tab navigation
│   ├── index.tsx     # Discovery/Swiping screen
│   ├── map.tsx       # Google Maps screen
│   ├── scanner.tsx   # QR code scanner
│   ├── chat.tsx      # Messaging interface
│   └── profile.tsx   # User profile
├── settings/         # Settings screens
components/           # Reusable UI components
services/            # API and business logic
hooks/               # Custom React hooks
types/               # TypeScript type definitions
utils/               # Utility functions
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test on iOS, Android, and Web
5. Submit a pull request

## License

Private - Ketchup Technologies © 2025