import React, { useEffect, useState, useRef } from 'react';
import * as Secure from 'expo-secure-store';
import { AppState } from 'react-native';
import { Button, Label, Card, Input } from './ui';
import { Props } from './model';

export const live = !__DEV__ || process.env.EXPO_PUBLIC_NAAP_LIVE === '1';
const url = 'https://naap.fahadbinnasir.tech/v1/';
const key = 'naap.lease.v1';
type Lease = {
  phone: string;
  token: string;
  now: number;
  until: number;
  expiry: number;
  received: number;
};
function read(): Lease | null {
  if (!live) return null;
  const stored = Secure.getItem(key);
  return stored ? JSON.parse(stored) : null;
}
export function useLive(connected: boolean) {
  const [record, update] = useState(read);
  const current = useRef(record);
  const [busy, setBusy] = useState(false),
    running = useRef(false);
  const [error, setError] = useState(false);
  function locked() {
    const a = current.current;
    const elapsed = a ? Date.now() - a.received : 0;
    return !a || elapsed < 0 || !(a.now + elapsed < a.until);
  }
  async function check(code?: string) {
    if (!live || running.current || (!code && !current.current)) return;
    running.current = true;
    setBusy(true);
    setError(false);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const old = current.current;
      const response = await fetch(url + (code ? 'pair' : 'status'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(code ? { code } : { token: old?.token }),
        signal: controller.signal,
      });
      if (!response.ok) {
        if (!code && old && response.status === 401) {
          const denied = { ...old, until: 0 };
          current.current = denied;
          update(denied);
          Secure.setItem(key, JSON.stringify(denied));
        }
        throw Error();
      }
      const result = await response.json();
      const next: Lease = { ...result, token: result.token ?? old?.token, received: Date.now() };
      if (
        !next.token ||
        !next.phone ||
        ![next.now, next.expiry, next.until].every(Number.isSafeInteger) ||
        next.until > next.expiry
      )
        throw Error();
      Secure.setItem(key, JSON.stringify(next));
      current.current = next;
      update(next);
    } catch {
      setError(true);
    } finally {
      clearTimeout(timeout);
      running.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!live || !connected) return;
    void check();
    const timer = setInterval(() => void check(), 3600000);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [connected]);
  return { record, busy, error, check, locked };
}
export function LivePlan({ state, t }: { state: ReturnType<typeof useLive>; t: Props['t'] }) {
  const [input, change] = useState('');
  const code = input.toLowerCase().replace(/[\s-]/g, '');
  const a = state.record;
  return (
    <Card>
      <Label bold>
        {state.locked() ? t('رسائی چیک کریں', 'Check access') : t('سروس جاری ہے', 'Active')}
      </Label>
      {a && (
        <>
          <Label>{a.phone}</Label>
          <Label>
            {t('فیس ادا شدہ تا', 'Paid through')} · {new Date(a.expiry).toLocaleDateString()}
          </Label>
          <Button
            disabled={state.busy}
            label={t('دوبارہ چیک کریں', 'Refresh payment')}
            onPress={() => void state.check()}
          />
        </>
      )}
      {(!a || state.locked()) && (
        <>
          <Label>
            {t(
              'فیس کی تصدیق کے بعد ناپ سے کوڈ لیں۔ پہلی بار انٹرنیٹ ضروری ہے۔',
              'Get a code from Naap after payment confirmation. Activation requires internet.',
            )}
          </Label>
          <Input
            label={t('ایک بار استعمال کا کوڈ', 'One-time pairing code')}
            value={input}
            onChangeText={change}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ textAlign: 'left' }}
          />
          <Button
            disabled={state.busy || !/^[a-f0-9]{16}$/.test(code)}
            label={t('فون چلائیں', 'Activate phone')}
            onPress={() => void state.check(code)}
          />
        </>
      )}
      {state.error && (
        <Label>
          {t(
            'تصدیق نہیں ہوئی۔ انٹرنیٹ یا کوڈ چیک کریں۔',
            'Check your connection or request a fresh code.',
          )}
        </Label>
      )}
    </Card>
  );
}
