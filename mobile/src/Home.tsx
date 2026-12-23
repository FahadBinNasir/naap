import React from 'react';
import { View, Pressable, ScrollView, useWindowDimensions, StyleSheet } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import * as art from '../artwork';
import { Props } from './model';
import { useTheme, Label, Button } from './ui';
const icons = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  chevron: 'M15 6l-6 6 6 6',
  backup:
    'M12 2v9m-4-4 4 4 4-4M5 9H4l-2 6v5q0 1 1 1h18q1 0 1-1v-5l-2-6h-1M2 15h20M6 18h.1M10 18h.1',
  plan: 'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 9h18M8 2v4M16 2v4M8 13h2m4 0h2M8 17h2',
  orders: 'M8 4H5v17h14V4h-3M8 2h8v5H8zM8 11h8M8 15h6',
  device: 'M6 2h12v20H6zM11 18h2',
  settings: 'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h11m4 0h3M11 4h4v4h-4zM5 10h4v4H5zM14 16h4v4h-4z',
  language: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20q9-10 0-20',
  home: 'M3 10l9-8 9 8v11h-7v-7h-4v7H3Z',
};
export function Icon({
  name,
  color,
  size = 23,
  flip = false,
}: {
  name: keyof typeof icons;
  color: string;
  size?: number;
  flip?: boolean;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      <Path
        d={icons[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
const colors = [
  ['#12493d', '#e2f5e9', '#bddfd2'],
  ['#61431c', '#fff0cb', '#efd9a3'],
  ['#273e69', '#e7eefe', '#cfdcf3'],
];
export function Home({ p, notice }: { p: Props; notice: string }) {
  const { db, t, go } = p,
    c = useTheme(),
    { height, width } = useWindowDimensions();
  const small = height < 735 || width < 360;
  const size = small ? 69 : Math.min(94, width * 0.235),
    w = Math.min(158, width * 0.37);
  const actions = [
    { label: t('نیا ناپ', 'New fit'), image: art.shirt, screen: 'add' },
    { label: t('پرانا ناپ', 'Find a fit'), image: art.book, screen: 'people' },
    { label: t('تصویر لیں', 'Take photo'), image: art.camera, screen: 'photos' },
  ];
  return (
    <ScrollView contentContainerStyle={[s.content, small && { gap: 9, padding: 12 }]}>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <View style={s.row}>
          <SvgXml xml={art.logo} width={43} height={43} />
          <Label size={25} bold>
            {t('ناپ', 'Naap')}
          </Label>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => go('more')}
          style={({ pressed }) => [
            s.row,
            {
              minHeight: 46,
              backgroundColor: pressed ? c.soft : c.card,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: c.line,
              borderRadius: 15,
            },
          ]}
        >
          <Icon name="menu" color={c.ink} />
          <Label bold>{t('مزید', 'More')}</Label>
        </Pressable>
      </View>
      <View style={[s.row, s.banner, small && { minHeight: 116, maxHeight: 144 }]}>
        <View style={s.stitches} />
        <View style={{ flex: 1, paddingStart: 4 }}>
          <Label style={{ color: '#bde7d6' }}>{t('السلام علیکم', 'Welcome')}</Label>
          <Label bold size={22} numberOfLines={2} style={{ color: 'white' }}>
            {db.shop || t('ناپ رجسٹر', 'Naap register')}
          </Label>
        </View>
        <SvgXml xml={art.machine} width={w} height={(w * 290) / 360} />
      </View>
      {!!notice && <Button label={notice} kind="secondary" onPress={() => go('plan')} />}
      {!!db.draft && !p.readonly && (
        <Button
          label={
            t('ادھورا ناپ جاری رکھیں', 'Resume fit') +
            ' · ' +
            (db.customers.find((x) => x.id === db.draft?.customerId)?.name || '')
          }
          onPress={() => go('measure')}
        />
      )}
      {actions.map(({ screen, label, image }, i) => {
        const [color, backgroundColor, borderColor] = colors[i];
        return (
          <Pressable
            accessibilityRole="button"
            key={screen}
            onPress={() => go(screen)}
            style={({ pressed }) => [
              s.row,
              s.tile,
              { backgroundColor, borderColor },
              small && { paddingHorizontal: 12, minHeight: 87 },
              pressed && s.pressed,
            ]}
          >
            <SvgXml xml={image} width={size} height={size} />
            <Label bold size={small ? 19 : 22} style={{ color, flex: 1 }}>
              {label}
            </Label>
            <Icon name="chevron" flip={db.english} color={color} />
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        onPress={() => go('backup')}
        style={[s.row, { minHeight: 48, justifyContent: 'center', marginTop: 'auto' }]}
      >
        <Icon name="backup" color={c.muted} />
        <Label size={14} style={{ color: c.muted }}>
          {t('صرف اس فون پر • نقل بنائیں', 'On this device · Back up')}
        </Label>
      </Pressable>
    </ScrollView>
  );
}
export function More(p: Props) {
  const { t, go, db, save } = p;
  const items = [
    ['plan', t('ماہانہ فیس', 'Monthly fee')],
    ['backup', t('نقل بنائیں', 'Back up')],
    ['orders', t('آرڈر', 'Orders')],
    ['device', t('میرا فون', 'My phone')],
    ['settings', t('ترتیبات', 'Settings')],
    ['language', t('English', 'اردو')],
  ] as const;
  return (
    <>
      <View style={[s.row, { flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }]}>
        {items.map(([screen, label], i) => {
          const [color, backgroundColor, borderColor] = colors[[1, 0, 2, 0, 2, 1][i]];
          return (
            <Pressable
              key={screen}
              accessibilityRole="button"
              onPress={() => (screen === 'language' ? save({ english: !db.english }) : go(screen))}
              style={({ pressed }) => [
                {
                  width: '48%',
                  minHeight: 125,
                  borderRadius: 20,
                  borderWidth: 1,
                  backgroundColor,
                  borderColor,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: 9,
                },
                pressed && s.pressed,
              ]}
            >
              <Icon name={screen} color={color} size={32} />
              <Label size={18} bold style={{ color, textAlign: 'center' }}>
                {label}
              </Label>
            </Pressable>
          );
        })}
      </View>
      <Button kind="secondary" label={t('مدد', 'Help')} onPress={() => go('help')} />
      <Button kind="secondary" label={t('اپ ڈیٹ', 'Updates')} onPress={() => go('updates')} />
    </>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  content: { flexGrow: 1, padding: 18, gap: 12 },
  banner: {
    backgroundColor: '#00594b',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 140,
    maxHeight: 195,
    flexGrow: 1,
  },
  stitches: {
    position: 'absolute',
    inset: 7,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#609789',
    borderRadius: 19,
  },
  tile: {
    borderRadius: 23,
    paddingHorizontal: 19,
    minHeight: 106,
    maxHeight: 150,
    flexGrow: 1,
    borderWidth: 1,
    gap: 14,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.986 }] },
});
