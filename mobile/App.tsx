import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { useFonts } from 'expo-font';
import { NotoSansArabic_400Regular } from '@expo-google-fonts/noto-sans-arabic/400Regular';
import { NotoSansArabic_700Bold } from '@expo-google-fonts/noto-sans-arabic/700Bold';
import * as art from './artwork';

const actions = [
  { label: 'نیا ناپ', image: art.shirt, color: '#12493d', backgroundColor: '#e2f5e9', borderColor: '#bddfd2' },
  { label: 'پرانا ناپ', image: art.book, color: '#61431c', backgroundColor: '#fff0cb', borderColor: '#efd9a3' },
  { label: 'تصویر لیں', image: art.camera, color: '#273e69', backgroundColor: '#e7eefe', borderColor: '#cfdcf3' },
];

function preview(label: string) {
  Alert.alert(label, 'ابھی صرف ہوم اسکرین کا نمونہ تیار ہے۔', [{ text: 'ٹھیک ہے' }]);
}

function Glyph({ d, color = '#123d35' }: { d: string; color?: string }) {
  return <Svg width={23} height={23} viewBox="0 0 24 24" accessible={false}>
    <Path d={d} stroke={color} fill="none" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export default function App() {
  const [loaded, error] = useFonts({ Urdu: NotoSansArabic_400Regular, UrduBold: NotoSansArabic_700Bold });
  const { width, height } = useWindowDimensions();
  const small = height < 735 || width < 360;
  const size = small ? 70 : Math.min(94, width * 0.235);
  const machineWidth = Math.min(160, width * 0.37);
  const bold = loaded ? styles.bold : { fontWeight: 'bold' as const };
  if (!loaded && !error) return <View style={styles.page} />;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={[styles.content, small && styles.compact]}>
          <View style={styles.header}>
            <View style={styles.row}>
              <SvgXml xml={art.logo} width={43} height={43} />
              <Text style={[bold, styles.brand]}>ناپ</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="مزید" onPress={() => preview('مزید')}
              style={({pressed}) => [styles.row, styles.menu, pressed && styles.pressed]}>
              <Glyph d="M4 6h16M4 12h16M4 18h16" />
              <Text style={[bold, styles.menuText]}>مزید</Text>
            </Pressable>
          </View>

          <View style={[styles.banner, small && { minHeight: 118, maxHeight: 142 }]}>
            <View style={styles.stitches} />
            <View style={styles.greeting}>
              <Text style={[loaded && styles.regular, styles.salam]}>السلام علیکم</Text>
              <Text accessibilityRole="header" style={[bold, styles.shop]}>گل ٹیلرز</Text>
            </View>
            <SvgXml xml={art.machine} width={machineWidth} height={machineWidth * 290 / 360} />
          </View>

          {actions.map(({label, image, color, borderColor, backgroundColor}) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
              onPress={() => preview(label)}
              style={({pressed}) => [styles.card, {borderColor, backgroundColor},
                small && styles.smallCard, pressed && styles.pressed]}>
              <SvgXml xml={image} width={size} height={size} />
              <Text style={[bold, styles.label, {color, fontSize: small ? 20 : 23}]}>{label}</Text>
              <Glyph d="M15 6l-6 6 6 6" color={color} />
            </Pressable>
          ))}

          <Pressable accessibilityRole="button" onPress={() => preview('نقل بنائیں')}
            style={({pressed}) => [styles.row, styles.footer, pressed && styles.pressed]}>
            <Glyph d="M12 2v9m-4-4 4 4 4-4M5 9H4l-2 6v5q0 1 1 1h18q1 0 1-1v-5l-2-6h-1M2 15h20M6 18h.1M10 18h.1" color="#436058" />
            <Text style={[loaded && styles.regular, styles.footText]}>صرف اس فون پر • نقل بنائیں</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fffdf7' },
  content: { direction: 'ltr', flexGrow: 1, width: '100%', maxWidth: 530, alignSelf: 'center', paddingHorizontal: 19, paddingVertical: 14, gap: 12 },
  compact: { paddingHorizontal: 14, paddingVertical: 8, gap: 9 },
  bold: { fontFamily: 'UrduBold' },
  regular: { fontFamily: 'Urdu' },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 9 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', minHeight: 49 },
  brand: { fontSize: 25, color: '#123d35' },
  menu: { paddingHorizontal: 11, minHeight: 46, borderRadius: 15, borderWidth: 1, borderColor: '#d7e4da', backgroundColor: 'white' },
  menuText: { color: '#123d35', fontSize: 16 },
  banner: { flexDirection: 'row-reverse', alignItems: 'center', flexGrow: 1, flexBasis: 144, maxHeight: 201, minHeight: 144, paddingHorizontal: 15, backgroundColor: '#00594b', borderRadius: 25 },
  stitches: { position: 'absolute', inset: 7, borderRadius: 19, borderWidth: 1, borderColor: '#609789', borderStyle: 'dashed' },
  greeting: { flex: 1, paddingRight: 6 },
  salam: { fontSize: 16, textAlign: 'right', color: '#bde7d6' },
  shop: { fontSize: 23, textAlign: 'right', color: 'white' },
  card: { flexDirection: 'row-reverse', alignItems: 'center', paddingHorizontal: 20, gap: 16, flexGrow: 1, minHeight: 106, maxHeight: 145, borderRadius: 23, borderWidth: 1 },
  smallCard: { minHeight: 88, paddingHorizontal: 13, gap: 11 },
  label: { flex: 1, textAlign: 'right' },
  pressed: { opacity: 0.75, transform: [{scale: 0.985}] },
  footer: { justifyContent: 'center', minHeight: 48, marginTop: 'auto' },
  footText: { fontSize: 15, color: '#436058', flexShrink: 1 },
});
