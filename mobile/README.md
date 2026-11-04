# 📱 LankaHealth Citizen Mobile App

Cross-platform native mobile application built with **React Native & Expo** for Sri Lankan vector surveillance and public health alerts.

---

## 🌟 Key Features

1. **Single-Tap Incident Logging (තත්පර 15කින් වාර්තා කිරීම)**
   - Captures device hardware GPS and serializes coordinates to PostGIS WKT format: `POINT(lng lat)`.
   - Allows citizens to report **🚨 Suspected Dengue Cases** or **💧 Mosquito Breeding Spots**.

2. **Real-time Proximity Safety Alerts (අවදානම් කලාප අනතුරු ඇඟවීම)**
   - Automatically polls the PostGIS `check_proximity_alerts` RPC function.
   - Triggers an instant red safety alert if the user moves inside an active dengue hotspot (e.g., Colombo Borella 950m, Negombo Lagoon 1200m).

3. **Offline Staging Memory Cache (නොබැඳි මතකය)**
   - When rural cellular signals drop, reports are safely stored on-device using AsyncStorage.
   - When signal restores, one-click or automatic background sync transmits all pending reports to the central Health Management Suite.

4. **Bilingual Localization (සිංහල / English)**
   - Instant language switcher in the header for English and Sinhala.

---

## 🚀 How to Run the Mobile App

### 1. Install Dependencies
```bash
cd mobile
npm install
```

### 2. Start Expo Development Server
```bash
npx expo start
```

### 3. Test on Your Phone
- **Android**: Install **Expo Go** from Google Play Store and scan the QR code displayed in your terminal.
- **iOS**: Install **Expo Go** from Apple App Store and scan the QR code with your Camera app.
- **Web Browser Preview**: Press `w` in the terminal to open the mobile web simulator in Chrome/Edge.

---

## 📁 Directory Structure

```
mobile/
├── App.js                     # Root component with Tab Navigator and state
├── src/
│   ├── translations.js        # Sinhala & English dictionaries
│   └── services/
│       ├── supabase.js        # PostGIS RPC calls & WKT serialization
│       └── offlineCache.js    # AsyncStorage offline queue
├── package.json
└── app.json
```

