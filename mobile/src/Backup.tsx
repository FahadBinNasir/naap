import React, { useState, useRef, useEffect } from 'react';
import { Alert, ActivityIndicator } from 'react-native';
import { File } from 'expo-file-system';
import * as Picker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Card, Label, Input, Button, useTheme } from './ui';
import { Props, Data } from './model';
import { get, set, pendingCount } from './store';
import { pack, unpack, makeCode } from './archive';
export default function Backup({ p, restore }: { p: Props; restore: (db: Data) => boolean }) {
  const { t, db, notify } = p,
    c = useTheme();
  const [busy, wait] = useState(false),
    [secret, code] = useState(''),
    [uri, file] = useState(''),
    [name, title] = useState('');
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const run = async (fn: () => Promise<void>) => {
    wait(true);
    try {
      await fn();
    } catch {
      if (alive.current)
        notify(
          t(
            'عمل مکمل نہیں ہوا۔ فائل، کوڈ اور خالی جگہ چیک کریں۔',
            'Could not finish. Check the file, key and available space.',
          ),
        );
    } finally {
      wait(false);
    }
  };
  if (busy)
    return (
      <Card>
        <ActivityIndicator color={c.accent} />
        <Label>{t('براہ کرم انتظار کریں', 'Please wait…')}</Label>
      </Card>
    );
  if (p.route.screen === 'restore')
    return (
      <>
        <Label>
          {t(
            'اپنی ناپ فائل اور اس کا خفیہ کوڈ استعمال کریں۔',
            'Use your .naap file and its recovery key.',
          )}
        </Label>
        <Button
          label={name || t('فائل منتخب کریں', 'Choose backup file')}
          onPress={() =>
            run(async () => {
              const result = await Picker.getDocumentAsync({ copyToCacheDirectory: true });
              if (!result.canceled) {
                file(result.assets[0].uri);
                title(result.assets[0].name);
              }
            })
          }
        />
        <Input
          label={t('خفیہ کوڈ', 'Recovery key')}
          value={secret}
          onChangeText={code}
          autoCorrect={false}
          autoCapitalize="characters"
          style={{ textAlign: 'left' }}
        />
        <Button
          disabled={!uri || !/^[a-f0-9]{32}$/i.test(secret.replace(/[\s-]/g, ''))}
          label={t('فائل چیک کریں', 'Verify file')}
          onPress={() =>
            run(async () => {
              const staged = await unpack(new File(uri), secret);
              if (!alive.current) {
                staged.cleanup();
                return;
              }
              const message =
                staged.db.customers.length +
                ' ' +
                t('گاہک', 'customers') +
                ' · ' +
                staged.db.fits.length +
                ' ' +
                t('ناپ', 'fits') +
                '\n' +
                t(
                  'موجودہ رجسٹر اور ادھورا ناپ بدل جائے گا۔ پہلے ان کی نقل رکھیں۔',
                  'This replaces the register including drafts. Export current records first.',
                );
              await new Promise<void>((resolve) =>
                Alert.alert(
                  t('رجسٹر بدلیں؟', 'Replace register?'),
                  message,
                  [
                    {
                      text: t('واپس', 'Cancel'),
                      style: 'cancel',
                      onPress: () => {
                        staged.cleanup();
                        resolve();
                      },
                    },
                    {
                      text: t('بدلیں', 'Replace'),
                      style: 'destructive',
                      onPress: () => {
                        if (!alive.current || !restore(staged.db)) staged.cleanup();
                        resolve();
                      },
                    },
                  ],
                  { cancelable: false },
                ),
              );
            })
          }
        />
      </>
    );
  const last = get('exported', '');
  return (
    <>
      <Card>
        <Label bold size={20}>
          {t('صرف اس فون پر', 'On this phone only')}
        </Label>
        <Label>
          {db.customers.length} {t('گاہک', 'customers')} · {db.fits.length} {t('ناپ', 'fits')} ·{' '}
          {db.orders.length} {t('آرڈر', 'orders')}
        </Label>
        <Label size={14}>
          {t(
            'کلاؤڈ منسلک نہیں۔ نقل دوسری جگہ رکھیں۔',
            'Cloud is not connected. Keep a copy off this phone.',
          )}
        </Label>
        {!!pendingCount() && (
          <Label size={14}>{t('آن لائن نقل ابھی باقی ہے', 'Upload pending')}</Label>
        )}
        {!!last && (
          <Label size={14}>
            {t('آخری فائل بنائی', 'Last file created')} · {last}
          </Label>
        )}
      </Card>
      {!secret ? (
        <Button
          label={t('محفوظ نقل بنائیں', 'Make encrypted backup')}
          onPress={() => run(async () => code(await makeCode()))}
        />
      ) : (
        <Card>
          <Label bold>
            {t(
              'یہ کوڈ الگ محفوظ کریں۔ اس کے بغیر فائل نہیں کھلے گی۔',
              'Save this key separately. Without it you cannot restore the file.',
            )}
          </Label>
          <Label selectable size={19} style={{ textAlign: 'left', color: c.accent }}>
            {secret.match(/.{4}/g)?.join('-')}
          </Label>
          <Button
            label={t('کوڈ لکھ لیا، فائل بھیجیں', 'I saved the key · Share file')}
            onPress={() =>
              run(async () => {
                if (!(await Sharing.isAvailableAsync())) throw Error();
                const f = await pack(db, secret);
                set('exported', new Date().toLocaleString());
                if (alive.current)
                  await Sharing.shareAsync(f.uri, { mimeType: 'application/octet-stream' });
              })
            }
          />
          <Label size={14}>
            {t(
              'دوسری جگہ فائل محفوظ ہونے کی تصدیق خود کریں۔',
              'Check that the file arrived at its destination.',
            )}
          </Label>
        </Card>
      )}
      <Button
        kind="secondary"
        label={t('نقل سے واپس لائیں', 'Restore from a file')}
        onPress={() => p.go('restore')}
      />
    </>
  );
}
