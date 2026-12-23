import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Picker from 'expo-image-picker';
import { SvgXml } from 'react-native-svg';
import { camera } from '../artwork';
import { Customer, Fit, Props, today, uid } from './model';
import { Button, Card, Input, Label, useTheme } from './ui';
import { CustomerPicker, digits } from './Customers';

function removeTemp(file?: File | null) {
  try {
    if (file?.exists) file.delete();
  } catch {
    // The OS may have already evicted an image from the cache.
  }
}

// Limit decoded pixels before allocating a bitmap on budget phones.
async function prepare(uri: string) {
  for (const [edge, compress] of [
    [1800, 0.82],
    [1400, 0.72],
    [1000, 0.6],
  ]) {
    const context = ImageManipulator.manipulate(uri, { maxWidth: edge, maxHeight: edge });
    try {
      const image = await context.renderAsync();
      try {
        const result = await image.saveAsync({ format: SaveFormat.JPEG, compress });
        const temp = new File(result.uri);
        if (temp.size > 0 && temp.size < 1_000_000) return temp;
        removeTemp(temp);
      } finally {
        image.release();
      }
    } finally {
      context.release();
    }
  }
  throw new Error('Image cannot be prepared');
}

function Viewer({ route, t }: Props) {
  const { width, height } = useWindowDimensions();
  const [zoom, setZoom] = useState(false);
  const [ratio, setRatio] = useState(1.3);
  const [failed, setFailed] = useState(false);
  const key = route.photo || '';
  if (failed || !/^[a-zA-Z0-9_-]+\.jpg$/.test(key)) {
    return <Label>{t('تصویر دستیاب نہیں ہے', 'Photo unavailable')}</Label>;
  }
  const file = new File(Paths.document, 'photos', key);
  const w = Math.min(width - 36, 480);
  if (!file.exists)
    return <Label>{t('اس فون میں تصویر نہیں ملی', 'Photo missing on this phone')}</Label>;
  const picture = (
    <Image
      source={{ uri: file.uri }}
      resizeMode="contain"
      accessibilityLabel={t('رجسٹر کی تصویر', 'Register photo')}
      onError={() => setFailed(true)}
      onLoad={({ nativeEvent: { source } }) => {
        if (source.width > 0) setRatio(source.height / source.width);
      }}
      style={{
        width: zoom ? 2 * w : '100%',
        height: zoom ? ratio * 2 * w : Math.min(height * 0.7, w * ratio),
        borderRadius: 14,
      }}
    />
  );
  return (
    <>
      <Button
        kind="secondary"
        label={zoom ? t('چھوٹی کریں', 'Zoom out') : t('بڑی کریں', 'Zoom in')}
        onPress={() => setZoom(!zoom)}
      />
      {zoom ? (
        <ScrollView horizontal nestedScrollEnabled>
          {picture}
        </ScrollView>
      ) : (
        picture
      )}
    </>
  );
}

function Attach(p: Props) {
  const { db, route, go, save, t, notify } = p;
  const theme = useTheme();
  const [personId, setPersonId] = useState(route.customerId);
  const [pickingCustomer, setPickingCustomer] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  const picking = useRef(false);
  const saving = useRef(false);
  const person = db.customers.find((c) => c.id === personId);

  async function accept(result: Picker.ImagePickerResult) {
    if (result.canceled) return;
    const prepared = await prepare(result.assets[0].uri);
    if (alive.current) setImage(prepared);
    else removeTemp(prepared);
  }
  function invalidImage() {
    if (alive.current)
      notify(t('تصویر نہیں کھلی۔ دوسری تصویر چنیں۔', 'Unable to open photo. Try another image.'));
  }

  useEffect(() => () => removeTemp(image), [image]);
  useEffect(() => {
    alive.current = true;
    // Recover Android's pending camera result if the activity was recreated.
    if (Platform.OS === 'android') {
      Picker.getPendingResultAsync()
        .then(async (result) => {
          if (!alive.current || !result || picking.current) return;
          if ('code' in result) {
            invalidImage();
            return;
          }
          picking.current = true;
          setBusy(true);
          try {
            await accept(result);
          } finally {
            picking.current = false;
            if (alive.current) setBusy(false);
          }
        })
        .catch(invalidImage);
    }
    return () => {
      alive.current = false;
    };
  }, []);

  async function choose(useCamera: boolean) {
    if (picking.current) return;
    picking.current = true;
    setBusy(true);
    try {
      if (useCamera) {
        const permission = await Picker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            t('کیمرے کی اجازت دیں', 'Allow camera access'),
            t(
              'فون کی سیٹنگ میں اجازت دیں یا گیلری سے تصویر چنیں۔',
              'Allow the camera in settings or choose a photo from your gallery.',
            ),
            [
              { text: t('واپس', 'Cancel'), style: 'cancel' },
              {
                text: t('سیٹنگ کھولیں', 'Open settings'),
                onPress: () => {
                  Linking.openSettings().catch(invalidImage);
                },
              },
            ],
          );
          return;
        }
      }
      const options: Picker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
      await accept(
        await (useCamera
          ? Picker.launchCameraAsync(options)
          : Picker.launchImageLibraryAsync(options)),
      );
    } catch {
      invalidImage();
    } finally {
      picking.current = false;
      if (alive.current) setBusy(false);
    }
  }

  function submit() {
    if (busy || saving.current || !image || p.readonly) return;
    if (!person && !name.trim()) return notify(t('گاہک کا نام لکھیں', 'Enter a customer name'));
    if (!person && phone.trim() && !/\d/.test(digits(phone)))
      return notify(t('فون نمبر درست کریں', 'Check the phone number'));
    const customer: Customer = person ?? {
      id: uid(),
      name: name.trim(),
      phone: digits(phone.trim()),
      family: '',
    };
    const latest = db.fits.find((x) => x.customerId === customer.id);
    const filename = uid() + '.jpg';
    const folder = new Directory(Paths.document, 'photos');
    const destination = new File(folder, filename);
    const fit: Fit = {
      customerId: customer.id,
      id: uid(),
      date: today(),
      values: { ...latest?.values },
      styles: [...(latest?.styles ?? [])],
      notes: latest?.notes ?? '',
      photos: [filename, ...(latest?.photos ?? [])],
    };
    saving.current = true;
    try {
      folder.create({ idempotent: true, intermediates: true });
      image.copySync(destination);
      if (!destination.exists || destination.size !== image.size)
        throw new Error('Incomplete copy');
      if (
        !save({
          customers: person ? db.customers : [customer, ...db.customers],
          fits: [fit, ...db.fits],
        })
      ) {
        removeTemp(destination);
        saving.current = false;
        return;
      }
    } catch {
      removeTemp(destination);
      saving.current = false;
      return notify(
        t(
          'تصویر محفوظ نہیں ہوئی۔ فون میں جگہ چیک کریں۔',
          'Photo not saved. Check available storage.',
        ),
      );
    }
    go('profile', { customerId: customer.id });
  }

  if (pickingCustomer)
    return (
      <>
        <Button
          kind="secondary"
          label={t('واپس', 'Back to photo')}
          onPress={() => setPickingCustomer(false)}
        />
        <CustomerPicker
          p={p}
          compact
          onSelect={(c) => {
            setPersonId(c.id);
            setPickingCustomer(false);
          }}
        />
      </>
    );
  return (
    <>
      {person ? (
        <Card>
          <Label size={21} bold>
            {person.name}
          </Label>
          {person.phone ? <Label style={s.phone}>{person.phone}</Label> : null}
          {!route.customerId && (
            <Button
              kind="secondary"
              label={t('گاہک بدلیں', 'Change customer')}
              onPress={() => setPersonId(undefined)}
            />
          )}
        </Card>
      ) : (
        <>
          {db.customers.length > 0 && (
            <Button
              kind="secondary"
              label={t('پرانا گاہک چنیں', 'Choose an existing customer')}
              onPress={() => setPickingCustomer(true)}
            />
          )}
          <Input
            label={t('گاہک کا نام', 'Customer name')}
            value={name}
            onChangeText={setName}
            autoCorrect={false}
            maxLength={70}
          />
          <Input
            label={t('فون نمبر (اختیاری)', 'Phone (optional)')}
            value={phone}
            onChangeText={setPhone}
            style={s.phone}
            maxLength={22}
            keyboardType="phone-pad"
          />
        </>
      )}
      <View style={[s.preview, { backgroundColor: theme.soft }]}>
        {busy ? (
          <ActivityIndicator color={theme.accent} size="large" />
        ) : image ? (
          <Image
            source={{ uri: image.uri }}
            resizeMode="contain"
            style={s.thumbnail}
            accessibilityLabel={t('چنی ہوئی تصویر', 'Selected photo')}
          />
        ) : (
          <SvgXml xml={camera} width={95} height={95} />
        )}
      </View>
      {!!image && (
        <Button disabled={busy} label={t('تصویر محفوظ کریں', 'Save photo')} onPress={submit} />
      )}
      <Button
        disabled={busy}
        kind={image ? 'secondary' : 'primary'}
        label={t('تصویر لیں', 'Take photo')}
        onPress={() => choose(true)}
      />
      <Button
        disabled={busy}
        kind="secondary"
        label={t('گیلری سے چنیں', 'Choose from gallery')}
        onPress={() => choose(false)}
      />
    </>
  );
}

export default function Photos(p: Props) {
  if (p.route.screen === 'viewer') return <Viewer key={p.route.photo} {...p} />;
  if (p.readonly) return <Label>{p.t('صرف دیکھ سکتے ہیں', 'Read only')}</Label>;
  return <Attach key={p.route.customerId} {...p} />;
}

const s = StyleSheet.create({
  preview: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 118,
    borderRadius: 20,
    padding: 8,
  },
  thumbnail: { width: '100%', height: 215, borderRadius: 14 },
  phone: { direction: 'ltr', writingDirection: 'ltr', textAlign: 'left' },
});
