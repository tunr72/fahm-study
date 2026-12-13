import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Temporary: replace with a Bundle ID registered to your Apple Developer team.
  // After `ios/` exists, change it in Xcode (Signing & Capabilities) as well.
  appId: 'com.fahm.study',
  appName: 'فهم',
  // Produced by `npm run build:ios` (web build + iOS-only additions).
  webDir: 'dist/ios',
  backgroundColor: '#f7f8fc',
  ios: {
    // Safe areas are handled in native/ios.css.
    contentInset: 'never',
  },
};

export default config;
