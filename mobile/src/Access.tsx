import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { Props, today } from './model';
import { Label, Input, Card, Button, useTheme } from './ui';
import { get, set } from './store';

export type Session = {
  simulate?: boolean;
  signedOut: boolean;
  account: string;
  trial: boolean;
  end: string;
  offlineUntil: string;
  grace: string;
  events: string[];
  paid: string;
  method: string;
  override: 'auto' | 'offline' | 'sms' | 'none';
};
function after(days: number) {
  const d = new Date(today() + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function session(): Session {
  const s = get<Session | null>('demo', null);
  if (s) return s;
  const first: Session = {
    signedOut: false,
    account: '',
    trial: true,
    end: after(14),
    offlineUntil: after(7),
    grace: '',
    paid: '',
    method: '',
    events: [],
    override: 'auto',
  };
  set('demo', first);
  return first;
}
export function access(a: Session, connected: boolean) {
  const online = a.override === 'auto' && connected;
  const grace = !!a.simulate && a.end < today() && a.grace >= today();
  const expired = !!a.simulate && a.end < today() && !grace;
  const check = !!a.simulate && !online && a.offlineUntil < today();
  return { online, expired, grace, check, locked: expired || check };
}
export type AuthProps = {
  a: Session;
  connected: boolean;
  apply: (patch: Partial<Session>, event?: string) => boolean;
  login: (phone: string, transfer: boolean) => void;
  requested: string;
};
export default function Access({ p, auth }: { p: Props; auth: AuthProps }) {
  const {
    route: { screen },
    go,
    t,
    notify,
  } = p;
  const { a, connected, apply, login, requested } = auth;
  const { expired, online, grace, locked } = access(a, connected),
    c = useTheme();
  const [phone, setPhone] = useState(requested || a.account || '03000000000');
  const [code, entry] = useState(''),
    [method, pick] = useState('EasyPaisa');
  const demo = (
    <View style={{ padding: 12, borderRadius: 14, backgroundColor: '#fff0cb' }}>
      <Label size={14} style={{ color: '#61431c' }}>
        {t(
          'آزمائشی نظام • میسج اور رقم نہیں بھیجے جائیں گے۔',
          'Demo only · No SMS, identity check or real payment.',
        )}
      </Label>
    </View>
  );
  const connect = (
    <Button
      kind="secondary"
      label={t('دوبارہ انٹرنیٹ چیک کریں', 'Retry internet')}
      onPress={() => {
        if (!connected) return notify(t('انٹرنیٹ بند ہے', 'No internet'));
        if (apply({ override: 'auto', offlineUntil: after(7) }, 'Online'))
          go(a.signedOut ? 'login' : 'plan');
      }}
    />
  );
  const status = !a.simulate
    ? t('مقامی رجسٹر', 'Local register')
    : expired
      ? t('فیس باقی ہے', 'Expired')
      : grace
        ? t('فیس کی مہلت', 'Grace period')
        : a.trial
          ? t('مفت آزمائش', 'Free trial')
          : t('سروس جاری ہے', 'Active');
  const confirm = (s: string, title: string) =>
    Alert.alert(
      title,
      t(
        'یہ صرف نمونہ ہے۔ مقامی ریکارڈ اسی فون پر رہیں گے۔',
        'Demo only. Local records stay on this phone.',
      ),
      [
        { text: t('واپس', 'Cancel') },
        {
          text: t('جاری رکھیں', 'Continue'),
          onPress: () => {
            if (apply({ signedOut: true }, s)) go(s);
          },
        },
      ],
    );
  if (screen === 'welcome')
    return (
      <>
        {demo}
        <Label size={26} bold>
          {t('ناپ رجسٹر', 'Naap')}
        </Label>
        <Button label={t('نیا اکاؤنٹ', 'Sign up')} onPress={() => go('signup')} />
        <Button label={t('لاگ اِن', 'Sign in')} kind="secondary" onPress={() => go('login')} />
        <Button
          kind="secondary"
          label={t('نیا فون', 'Replacement phone')}
          onPress={() => go('transfer')}
        />
      </>
    );
  if (['signup', 'login', 'transfer'].includes(screen))
    return (
      <>
        {demo}
        {screen === 'transfer' && (
          <Label>
            {t(
              'اس مثال میں پرانے فون کی اجازت بدلے گی۔ ناپ واپس لانے کے لیے فائل چاہیے۔',
              'Simulate replacing a phone. Restoring records needs a backup file.',
            )}
          </Label>
        )}
        <Input
          label={t('نمونے کا نمبر', 'Demo phone number')}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={16}
          style={{ textAlign: 'left' }}
        />
        {online ? (
          <Button
            label={t('کوڈ لیں', 'Get test code')}
            onPress={() => {
              const n = phone.replace(/[ -]/g, '').replace(/^\+92/, '0');
              if (!/^03\d{9}$/.test(n))
                return notify(
                  t('03 سے شروع ہونے والے 11 ہندسے لکھیں', 'Use 11 digits starting with 03'),
                );
              if (a.account && n !== a.account)
                return notify(
                  t('اس فون کا پہلے والا نمبر لکھیں', 'Use the original demo number on this phone'),
                );
              login(n, screen === 'transfer');
            }}
          />
        ) : (
          <>
            <Label>{t('لاگ اِن کے لیے انٹرنیٹ چاہیے۔', 'Sign-in requires internet.')}</Label>
            {connect}
          </>
        )}
      </>
    );
  if (screen === 'otp')
    return (
      <>
        {demo}
        <Label>{requested}</Label>
        <Label size={22} bold>
          {t('نمونے کا کوڈ', 'Test code')} · 1234
        </Label>
        <Input
          label={t('چار ہندسے', 'Four digits')}
          keyboardType="numeric"
          value={code}
          onChangeText={entry}
          maxLength={4}
        />
        <Button
          label={t('تصدیق کریں', 'Verify')}
          onPress={() => {
            if (!online) return notify(t('انٹرنیٹ چیک کریں', 'Check connection'));
            if (code !== '1234') {
              apply({}, 'Code rejected');
              return notify(t('غلط کوڈ', 'Wrong code'));
            }
            const transfer = !!p.route.transfer;
            if (
              apply(
                { signedOut: false, account: requested, offlineUntil: after(7) },
                transfer ? 'Demo replacement' : 'Demo sign in',
              )
            )
              go(transfer ? 'restore' : !p.db.shop ? 'shop' : 'home');
          }}
        />
        <Button
          label={t('دوبارہ کوڈ لیں', 'Resend')}
          kind="secondary"
          onPress={() => {
            apply({}, 'Resent');
            notify('1234');
          }}
        />
      </>
    );
  if (screen === 'device')
    return (
      <>
        {demo}
        <Card>
          <Label bold>{t('مقامی نمونہ', 'Local demo')}</Label>
          <Label>{a.account || t('ابھی نمبر درج نہیں', 'No number yet')}</Label>
          <Label>
            {t(
              'لاگ آؤٹ مقامی معلومات کی حفاظت نہیں کرتا۔',
              'Sign-out is simulated and does not secure local data.',
            )}
          </Label>
        </Card>
        <Button
          label={
            a.account
              ? t('نیا فون آزمائیں', 'Simulate device transfer')
              : t('اکاؤنٹ بنائیں', 'Create demo account')
          }
          onPress={() => confirm(a.account ? 'transfer' : 'signup', t('آزمائش', 'Demo'))}
        />
        <Button kind="secondary" label={t('سرگرمی', 'Activity')} onPress={() => go('events')} />
        <Button
          kind="danger"
          label={t('لاگ آؤٹ', 'Sign out')}
          onPress={() => confirm('welcome', t('لاگ آؤٹ؟', 'Sign out?'))}
        />
      </>
    );
  if (screen === 'events')
    return (
      <>
        {demo}
        {a.events.length ? (
          a.events.map((e, i) => <Label key={i}>{e}</Label>)
        ) : (
          <Label>{t('کوئی سرگرمی نہیں', 'No activity yet')}</Label>
        )}
      </>
    );
  if (screen === 'scenarios')
    return (
      <>
        {demo}
        <Label>{t('یہ صرف مقامی آزمائش ہے۔', 'Local access simulation only.')}</Label>
        {[
          ['trial', 'مفت آزمائش', 'Trial'],
          ['offline', 'آف لائن', 'Offline'],
          ['sms', 'صرف میسج', 'SMS only'],
          ['none', 'سگنل نہیں', 'No signal'],
          ['expired', 'فیس باقی', 'Expired'],
          ['grace', 'مہلت', 'Grace period'],
          ['auto', 'عام حالت', 'Normal access'],
        ].map(([id, u, e]) => (
          <Button
            key={id}
            kind="secondary"
            label={t(u, e)}
            onPress={() => {
              const test: Partial<Session> = {
                simulate: id !== 'auto',
                trial: id === 'trial',
                override: id === 'offline' || id === 'sms' || id === 'none' ? id : 'auto',
                offlineUntil: after(id === 'sms' || id === 'none' ? -1 : 7),
                end: after(id === 'expired' || id === 'grace' ? -1 : 14),
                grace: id === 'grace' ? after(2) : '',
                paid: '',
                method: '',
              };
              if (apply(test, 'Test ' + id)) go('home');
            }}
          />
        ))}
      </>
    );
  if (screen === 'checkout')
    return (
      <>
        {demo}
        <Label bold size={24}>
          Rs 299 · {t('ایک ماہ', 'One month')}
        </Label>
        {['EasyPaisa', 'JazzCash', 'Bank'].map((x) => (
          <Button
            label={method === x ? '✓ ' + x : x}
            key={x}
            kind={method === x ? 'primary' : 'secondary'}
            onPress={() => pick(x)}
          />
        ))}
        {online ? (
          <>
            <Button
              label={t('نمونہ ادائیگی', 'Simulate successful payment')}
              onPress={() => {
                const date = new Date((a.end > today() ? a.end : today()) + 'T12:00:00Z'),
                  day = date.getUTCDate();
                date.setUTCMonth(date.getUTCMonth() + 1);
                if (date.getUTCDate() !== day) date.setUTCDate(0);
                if (
                  apply(
                    {
                      simulate: true,
                      method,
                      trial: false,
                      paid: today(),
                      end: date.toISOString().slice(0, 10),
                      grace: '',
                      offlineUntil: after(7),
                    },
                    'Demo payment',
                  )
                )
                  go('receipt');
              }}
            />
            <Button
              kind="secondary"
              label={t('ناکام ادائیگی آزمائیں', 'Simulate failure')}
              onPress={() => {
                apply({}, 'Payment failed');
                notify(t('ادائیگی نہیں ہوئی', 'Payment failed'));
              }}
            />
          </>
        ) : (
          connect
        )}
      </>
    );
  if (screen === 'receipt')
    return (
      <>
        {demo}
        <Card>
          <Label bold size={22}>
            Rs 299 · {a.method}
          </Label>
          <Label>{a.paid}</Label>
          <Label>
            {t('اگلی تاریخ', 'Next due')} · {a.end}
          </Label>
        </Card>
        <Button label={t('گھر', 'Home')} onPress={() => go('home')} />
      </>
    );
  if (screen === 'sms')
    return (
      <>
        {demo}
        <Label>
          {t(
            'اسی فون پر پہلے سے جاری سروس کی تصدیق کی مثال',
            'Simulate an access check on this active device.',
          )}
        </Label>
        <Button
          label={t('جواب آ گیا', 'Simulate reply')}
          onPress={() => {
            if (!expired && a.override === 'sms' && apply({ offlineUntil: after(7) }, 'Demo SMS'))
              go('home');
          }}
        />
        <Button
          kind="secondary"
          label={t('جواب نہیں آیا', 'No reply')}
          onPress={() => notify(t('آف لائن صرف پرانے ناپ دیکھیں', 'Read-only until verified'))}
        />
      </>
    );
  return (
    <>
      {demo}
      <Card>
        <Label bold size={22}>
          {status}
        </Label>
        {a.simulate && (
          <Label>
            {t('آخری تاریخ', 'Paid or trial end')} · {a.end}
          </Label>
        )}
        <Label>{online ? t('انٹرنیٹ موجود', 'Connected') : t('آف لائن', 'Offline')}</Label>
        {a.simulate && !expired && (
          <Label>
            {t('آف لائن اجازت تا', 'Offline until')} ·{' '}
            {[grace ? a.grace : a.end, a.offlineUntil].sort()[0]}
          </Label>
        )}
      </Card>
      {locked && (
        <Label style={{ color: c.muted }}>
          {t(
            'آپ پرانے ناپ دیکھ اور ان کی نقل بنا سکتے ہیں۔',
            'You can still read and export existing records.',
          )}
        </Label>
      )}
      {!online && connect}
      {!expired && a.override === 'sms' && locked && (
        <Button label={t('میسج سے تصدیق', 'SMS check')} onPress={() => go('sms')} />
      )}
      {online && (
        <Button label={t('فیس ادا کریں', 'Pay monthly fee')} onPress={() => go('checkout')} />
      )}
      {!!a.paid && <Button label={t('رسید', 'Receipt')} onPress={() => go('receipt')} />}
      <Button
        kind="secondary"
        label={t('مختلف حالتیں آزمائیں', 'Test access scenarios')}
        onPress={() => go('scenarios')}
      />
      <Button kind="secondary" label={t('گھر', 'Home')} onPress={() => go('home')} />
    </>
  );
}
