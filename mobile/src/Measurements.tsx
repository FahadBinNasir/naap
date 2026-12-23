import React, { useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Draft, Fit, Props, fraction, today, uid } from './model';
import { Button, Card, Input, Label, useTheme } from './ui';

const options = [
  ['چورس دامن', 'Straight hem'],
  ['گول دامن', 'Round hem'],
  ['کالر', 'Collar'],
  ['بین', 'Band'],
  ['کف', 'Cuffs'],
  ['جیب', 'Pocket'],
];

export function styleLabel(value: string, t: Props['t']) {
  const match = options.find(([ur]) => ur === value);
  return match ? t(match[0], match[1]) : value;
}

const highlights: Record<string, string> = {
  length: 'M30 15V90',
  sleeve: 'M70 15 94 57',
  shoulder: 'M30 15H70',
  neck: 'M41 10Q50 31 59 10',
  shalwar: 'M77 10V90',
  opening: 'M58 90H79',
  cuff: 'M82 63 94 57',
  chest: 'M30 41H70',
  hem: 'M27 90H73',
};

function Guide({ field, size }: { field: string; size: number }) {
  const pants = field === 'shalwar' || field === 'opening';
  return (
    <Svg
      accessible={false}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      stroke="#166657"
      strokeWidth={2.5}
      strokeLinejoin="round"
      fill="#fffdf7"
    >
      {!highlights[field] ? (
        <>
          <Path d="M9 70 70 9 91 30 30 91Z" fill="#ffe4a5" />
          <Path d="M20 59l10 10m0-20 6 6m4-16 10 10m0-20 6 6m4-16 10 10" />
        </>
      ) : (
        <>
          <Path
            d={
              pants
                ? 'M23 10H77L83 51 79 90H58L50 48 42 90H21L17 51Z'
                : 'M30 15 41 10H59L70 15 94 57 82 63 70 37 73 90H27L30 37 18 63 6 57Z'
            }
          />
          <Path
            fill="none"
            d={
              pants
                ? 'M23 18H77M21 84H42M58 84H79'
                : 'M41 10Q50 31 59 10M50 21V33M29 82H71M80 58 91 52M9 52 20 58'
            }
          />
          <Path
            d={highlights[field]}
            stroke="#c34313"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </Svg>
  );
}

export function FitSummary({ fit, p }: { fit: Fit; p: Props }) {
  const theme = useTheme();
  const { db, t } = p;
  const ordered = [...new Set([...db.fields.map((f) => f.id), ...Object.keys(fit.values)])];
  return (
    <Card>
      <View style={s.row}>
        <Label bold>{t('ناپ · انچ', 'Fit · inches')}</Label>
        <Label size={14} style={{ color: theme.muted }}>
          {fit.date}
        </Label>
      </View>
      {ordered
        .filter((id) => fit.values[id] > 0)
        .map((id) => {
          const f = db.fields.find((field) => field.id === id);
          return (
            <View key={id} style={[s.row, s.measurement, { borderColor: theme.line }]}>
              <Label style={s.grow}>{f ? t(f.ur, f.en) : id}</Label>
              <Label size={19} bold style={s.numeric}>
                {fraction(fit.values[id])}
              </Label>
            </View>
          );
        })}
      {fit.styles.length > 0 && (
        <Label bold>{fit.styles.map((v) => styleLabel(v, t)).join(' · ')}</Label>
      )}
      {!!fit.notes && <Label>{fit.notes}</Label>}
      {fit.photos.map((photo, i) => (
        <Button
          key={photo + i}
          kind="secondary"
          label={
            t('رجسٹر کی تصویر', 'Register photo') + (fit.photos.length > 1 ? ' ' + (i + 1) : '')
          }
          onPress={() => p.go('viewer', { photo })}
        />
      ))}
    </Card>
  );
}

const pad = [
  ['1', '2', '3', '¼'],
  ['4', '5', '6', '½'],
  ['7', '8', '9', '¾'],
  ['clear', '0', 'delete', 'next'],
];
const parts = ['', '¼', '½', '¾'];

// Keep a whole number of quarter-inches. Entering a digit after a fraction starts a new value.
function enter(q: number, key: string, replace: boolean) {
  const whole = Math.floor(q / 4);
  if (key === 'clear') return 0;
  if (key === 'delete') return (q % 4 ? whole : Math.floor(whole / 10)) * 4;
  const part = parts.indexOf(key);
  if (part > 0) return whole * 4 + part;
  if (replace || q % 4) return Number(key) * 4;
  return whole >= 100 ? q : (whole * 10 + Number(key)) * 4;
}

function Editor({ p, draft }: { p: Props; draft: Draft }) {
  const { db, t, go, save, notify } = p;
  const theme = useTheme();
  const { height, width } = useWindowDimensions();
  const compact = height < 730 || width < 360;
  const [jump, setJump] = useState(false);
  const first = useRef(true);
  const index = Math.min(Math.max(0, draft.field), db.fields.length - 1);
  const field = db.fields[index];
  if (!field) return <Label>{t('ناپ کے خانے شامل کریں', 'Add measurement fields first')}</Label>;
  const q = draft.values[field.id] ?? 0;
  const last = index + 1 === db.fields.length;
  const select = (next: number) => {
    if (save({ draft: { ...draft, field: next } })) {
      first.current = true;
      setJump(false);
    }
  };
  const keypress = (key: string) => {
    if (key === 'next') return last ? go('details') : select(index + 1);
    const newValue = enter(q, key, first.current);
    const values = { ...draft.values };
    if (newValue) values[field.id] = newValue;
    else delete values[field.id];
    if (save({ draft: { ...draft, values } })) first.current = false;
  };
  const review = () => {
    if (draft.photos.length || Object.values(draft.values).some((v) => v > 0)) go('review');
    else notify(t('پہلے ناپ لکھیں', 'Enter a measurement first'));
  };
  const labels: Record<string, string> = {
    next: last ? t('تفصیل', 'Details') : t('اگلا', 'Next'),
    clear: t('صاف', 'Clear'),
    delete: '⌫',
  };
  const reads: Record<string, string> = {
    delete: t('ایک ہندسہ مٹائیں', 'Delete one digit'),
    '¼': t('پاؤ انچ', 'A quarter inch'),
    '½': t('آدھا انچ', 'Half an inch'),
    '¾': t('پون انچ', 'Three quarters of an inch'),
  };
  return (
    <>
      <View style={s.row}>
        <Pressable style={s.tap} accessibilityRole="button" onPress={() => go('home')}>
          <Label size={15} bold>
            {t('بعد میں', 'Pause')}
          </Label>
        </Pressable>
        <Pressable
          style={[s.tap, s.pill, { backgroundColor: theme.soft }]}
          accessibilityRole="button"
          onPress={() => setJump(true)}
        >
          <Label size={14} bold>
            {t('سب ناپ', 'Fields')} {index + 1}/{db.fields.length} ▾
          </Label>
        </Pressable>
        <Pressable
          style={s.tap}
          accessibilityRole="button"
          disabled={!index}
          onPress={() => select(index - 1)}
        >
          <Label size={15} bold style={!index ? { opacity: 0.38 } : undefined}>
            {t('پچھلا', 'Previous')}
          </Label>
        </Pressable>
      </View>
      <View style={[s.row, s.focus, { backgroundColor: theme.soft }]}>
        <Guide field={field.id} size={compact ? 64 : 83} />
        <Label size={compact ? 18 : 21} bold style={s.grow}>
          {t(field.ur, field.en)}
        </Label>
        <View style={{ alignItems: 'center' }}>
          <Label accessibilityLiveRegion="polite" size={compact ? 25 : 31} bold style={s.numeric}>
            {q ? fraction(q) : '—'}
          </Label>
          <Label size={13} style={{ color: theme.muted }}>
            {t('انچ', 'inches')}
          </Label>
        </View>
      </View>
      <View style={s.pad}>
        {pad.map((row) => (
          <View key={row[0]} style={s.row}>
            {row.map((key, col) => (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={reads[key] || labels[key] || key}
                onPress={() => keypress(key)}
                style={({ pressed }) => [
                  s.key,
                  {
                    minHeight: compact ? 47 : 54,
                    borderColor: theme.line,
                    backgroundColor:
                      key === 'next' ? '#006653' : col === 3 ? theme.soft : theme.card,
                    opacity: pressed ? 0.66 : 1,
                  },
                ]}
              >
                <Label
                  size={key === 'next' || key === 'clear' ? 15 : 24}
                  bold
                  style={{ color: key === 'next' ? 'white' : theme.ink, textAlign: 'center' }}
                >
                  {labels[key] || key}
                </Label>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <Button label={t('ناپ دیکھیں', 'Review')} onPress={review} />
      <Button
        label={t('سلائی کی تفصیل', 'Stitching details')}
        kind="secondary"
        onPress={() => go('details')}
      />
      <Pressable
        accessibilityRole="button"
        style={s.tap}
        onPress={() =>
          Alert.alert(
            t('ادھورا ناپ مٹائیں؟', 'Discard this draft?'),
            t('پرانے ناپ محفوظ رہیں گے۔', 'Previous records will be kept.'),
            [
              { text: t('واپس', 'Cancel'), style: 'cancel' },
              {
                text: t('مٹائیں', 'Discard'),
                style: 'destructive',
                onPress: () => {
                  if (save({ draft: undefined })) go('profile', { customerId: draft.customerId });
                },
              },
            ],
          )
        }
      >
        <Label size={14} style={{ color: theme.dark ? '#ffbcb8' : '#92342d' }}>
          {t('ادھورا ناپ مٹائیں', 'Discard draft')}
        </Label>
      </Pressable>
      <Modal visible={jump} transparent animationType="fade" onRequestClose={() => setJump(false)}>
        <View style={s.overlay}>
          <View
            style={[s.sheet, { backgroundColor: theme.bg, direction: db.english ? 'ltr' : 'rtl' }]}
          >
            <Label bold size={20}>
              {t('خانہ چنیں', 'Choose a field')}
            </Label>
            <ScrollView>
              {db.fields.map((f, i) => (
                <Pressable
                  key={f.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: index === i }}
                  style={({ pressed }) => [
                    s.row,
                    s.jump,
                    {
                      borderColor: theme.line,
                      backgroundColor: i === index || pressed ? theme.soft : theme.card,
                    },
                  ]}
                  onPress={() => select(i)}
                >
                  <Label bold={i === index} style={s.grow}>
                    {t(f.ur, f.en)}
                  </Label>
                  <Label bold style={s.numeric}>
                    {draft.values[f.id] ? fraction(draft.values[f.id]) : '—'}
                  </Label>
                </Pressable>
              ))}
            </ScrollView>
            <Button label={t('واپس', 'Back')} kind="secondary" onPress={() => setJump(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

export default function Measurements(p: Props) {
  const { db, t, go, route, save, notify } = p;
  const theme = useTheme();
  const committed = useRef(false);
  const d = db.draft;
  if (!d || p.readonly)
    return <Button label={t('گھر واپس جائیں', 'Back to home')} onPress={() => go('home')} />;
  const customer = db.customers.find((c) => c.id === d.customerId);
  const ready = !!d.photos.length || Object.values(d.values).some((v) => v > 0);
  const commit = () => {
    if (committed.current || !ready || !customer) return;
    committed.current = true;
    const fit: Fit = {
      id: uid(),
      date: today(),
      customerId: d.customerId,
      values: d.values,
      styles: d.styles,
      notes: d.notes.trim(),
      photos: d.photos,
    };
    if (!save({ fits: [fit, ...db.fits], draft: undefined })) {
      committed.current = false;
      return;
    }
    go('profile', { customerId: d.customerId });
    notify(t('ناپ محفوظ ہو گیا', 'Measurements saved'));
  };
  const toggle = (i: number) => {
    const key = options[i][0];
    const other = i < 4 ? options[i ^ 1][0] : undefined;
    const styles = d.styles.includes(key)
      ? d.styles.filter((v) => v !== key)
      : [...d.styles.filter((v) => v !== other), key];
    save({ draft: { ...d, styles } });
  };
  if (route.screen === 'review')
    return (
      <>
        <Label bold size={20}>
          {customer?.name}
        </Label>
        <FitSummary p={p} fit={d} />
        <Button
          label={t('ناپ محفوظ کریں', 'Save measurements')}
          onPress={commit}
          disabled={!ready}
        />
        <Button
          kind="secondary"
          label={t('ناپ بدلیں', 'Edit measurements')}
          onPress={() => go('measure')}
        />
        <Button
          kind="secondary"
          label={t('سلائی کی تفصیل', 'Stitching details')}
          onPress={() => go('details')}
        />
      </>
    );
  if (route.screen === 'details')
    return (
      <>
        <Label bold size={20}>
          {customer?.name}
        </Label>
        {[0, 2, 4].map((base) => (
          <View key={base} style={s.row}>
            {[base, base + 1].map((i) => {
              const text = options[i][0];
              const selected = d.styles.includes(text);
              return (
                <Pressable
                  key={i}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggle(i)}
                  style={[
                    s.option,
                    {
                      backgroundColor: selected ? theme.soft : theme.card,
                      borderColor: selected ? theme.accent : theme.line,
                    },
                  ]}
                >
                  <Label bold={selected} style={{ textAlign: 'center' }}>
                    {selected ? '✓ ' : ''}
                    {styleLabel(text, t)}
                  </Label>
                </Pressable>
              );
            })}
          </View>
        ))}
        <Input
          label={t('خاص ہدایات', 'Special instructions')}
          multiline
          textAlignVertical="top"
          value={d.notes}
          style={{ minHeight: 110 }}
          onChangeText={(notes) => save({ draft: { ...d, notes } })}
        />
        <Button label={t('ناپ دیکھیں', 'Review')} disabled={!ready} onPress={() => go('review')} />
        <Button
          kind="secondary"
          label={t('ناپ لکھیں', 'Enter measurements')}
          onPress={() => go('measure')}
        />
      </>
    );
  return <Editor p={p} draft={d} />;
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  grow: { flex: 1 },
  numeric: { writingDirection: 'ltr', textAlign: 'center', fontVariant: ['tabular-nums'] },
  measurement: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 },
  tap: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  focus: { borderRadius: 20, padding: 12, gap: 10 },
  pad: { direction: 'ltr', gap: 7 },
  key: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  option: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    borderWidth: 1,
    padding: 8,
  },
  overlay: {
    backgroundColor: '#001b1688',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  sheet: { padding: 16, borderRadius: 23, width: '100%', maxWidth: 500, maxHeight: '88%', gap: 12 },
  jump: { borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, minHeight: 50, marginBottom: 6 },
  pill: { paddingHorizontal: 11, borderRadius: 16 },
});
