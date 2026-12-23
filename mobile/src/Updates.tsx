import { useState } from 'react';
import { Alert } from 'react-native';
import * as Updates from 'expo-updates';
import config from '../app.json';
import { Props } from './model';
import { Label, Button, Card } from './ui';
type Phase = 'initial' | 'checking' | 'current' | 'available' | 'downloading' | 'ready' | 'failed';
export default function UpdatePage({ t, db }: Props) {
  const [state, phase] = useState<Phase>('initial');
  const live = Updates.isEnabled && !__DEV__;
  const messages: Record<Phase, string> = {
    initial: t('نیا ورژن چیک کریں', 'Check for a new version'),
    checking: t('چیک ہو رہا ہے…', 'Checking…'),
    current: t('تازہ ورژن ہے', 'Up to date'),
    available: t('نیا ورژن دستیاب ہے', 'An update is available'),
    downloading: t('ڈاؤن لوڈ ہو رہا ہے…', 'Downloading…'),
    ready: t('نیا ورژن تیار ہے', 'Ready to restart'),
    failed: t(
      'عمل ناکام رہا۔ موجودہ ورژن دستیاب ہے۔',
      'Update failed. Your current version is available.',
    ),
  };
  async function check() {
    phase('checking');
    try {
      const r = await Updates.checkForUpdateAsync();
      phase(r.isAvailable ? 'available' : 'current');
    } catch {
      phase('failed');
    }
  }
  async function download() {
    phase('downloading');
    try {
      const r = await Updates.fetchUpdateAsync();
      phase(r.isNew ? 'ready' : 'current');
    } catch {
      phase('failed');
    }
  }
  return (
    <>
      <Card>
        <Label bold size={24}>
          Naap · {config.expo.version}
        </Label>
        <Label>
          {live
            ? messages[state]
            : t(
                'یہ مشق کا ورژن ہے۔ اپ ڈیٹ سروس ابھی منسلک نہیں۔',
                'Development preview. No release service is connected.',
              )}
        </Label>
      </Card>
      {live &&
        (state === 'available' ? (
          <Button label={t('ڈاؤن لوڈ کریں', 'Download')} onPress={download} />
        ) : state === 'ready' ? (
          <Button
            label={t('دوبارہ کھولیں', 'Restart')}
            onPress={() =>
              Alert.alert(
                messages.ready,
                db.draft ? t('ادھورا ناپ فون پر محفوظ ہے۔', 'Draft saved on this device.') : '',
                [
                  { text: t('بعد میں', 'Later') },
                  {
                    text: t('ابھی', 'Now'),
                    onPress: () => Updates.reloadAsync().catch(() => phase('failed')),
                  },
                ],
              )
            }
          />
        ) : (
          <Button
            disabled={state === 'checking' || state === 'downloading'}
            label={t('چیک کریں', 'Check now')}
            onPress={check}
          />
        ))}
      {!live && (
        <Card>
          <Label bold>{t('اپ ڈیٹ کی مثال', 'Update walkthrough')}</Label>
          <Label>{messages[state]}</Label>
          <Button
            label={
              state === 'available'
                ? t('ڈاؤن لوڈ کی مثال', 'Simulate download')
                : state === 'ready'
                  ? t('مکمل', 'Finish')
                  : t('نیا ورژن آزمائیں', 'Preview available update')
            }
            onPress={() =>
              phase(state === 'available' ? 'ready' : state === 'ready' ? 'current' : 'available')
            }
          />
          <Button
            kind="secondary"
            label={t('خرابی کی مثال', 'Simulate error')}
            onPress={() => phase('failed')}
          />
        </Card>
      )}
    </>
  );
}
