import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { NotoSansArabic_400Regular } from '@expo-google-fonts/noto-sans-arabic/400Regular';
import { NotoSansArabic_700Bold } from '@expo-google-fonts/noto-sans-arabic/700Bold';
import Shell from './src/Shell';

class RegisterBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <View
          style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fffdf7' }}
        >
          <Text style={{ fontSize: 20, color: '#123d35' }}>
            رجسٹر نہیں کھل سکا۔ ایپ دوبارہ کھولیں۔ ڈیٹا نہ مٹائیں۔
          </Text>
          <Text style={{ color: '#123d35' }}>Reopen Naap. Keep the app data intact.</Text>
        </View>
      );
    return this.props.children;
  }
}
export default function App() {
  const [loaded, error] = useFonts({
    Urdu: NotoSansArabic_400Regular,
    UrduBold: NotoSansArabic_700Bold,
  });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: '#fffdf7' }} />;
  return (
    <SafeAreaProvider>
      <RegisterBoundary>
        <Shell />
      </RegisterBoundary>
    </SafeAreaProvider>
  );
}
