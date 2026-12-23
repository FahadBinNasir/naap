import { live, useLive, LivePlan } from './Live';
import React, { useEffect, useState, useRef } from 'react';
import {
  Alert,
  AppState,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
  ToastAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import NetInfo from '@react-native-community/netinfo';
import { Props, Data, Route, today, uid } from './model';
import { Theme, Label, theme } from './ui';
import { load, persist, set } from './store';
import { Home, More, Icon } from './Home';
import Customers from './Customers';
import Photos from './Photos';
import Measurements from './Measurements';
import Orders from './Orders';
import Settings from './Settings';
import Backup from './Backup';
import Access, { session, access, Session, AuthProps } from './Access';
import UpdatePage from './Updates';

const titles: Record<string, [string, string]> = {
  more: ['مزید', 'More'],
  people: ['رجسٹر', 'Customers'],
  profile: ['گاہک', 'Profile'],
  edit: ['تفصیل بدلیں', 'Edit profile'],
  family: ['گھر کا فرد', 'Family member'],
  history: ['پرانے ناپ', 'Fit history'],
  add: ['نیا ناپ', 'New fit'],
  photos: ['تصویر لیں', 'Register photo'],
  viewer: ['تصویر', 'Photo'],
  measure: ['ناپ', 'Measure'],
  details: ['سلائی', 'Stitching'],
  review: ['ناپ چیک کریں', 'Review'],
  orders: ['آرڈر', 'Orders'],
  order: ['نیا آرڈر', 'New order'],
  ticket: ['آرڈر کی تفصیل', 'Ticket'],
  settings: ['ترتیبات', 'Settings'],
  fields: ['ناپ کے خانے', 'Fields'],
  shop: ['دکان', 'Shop'],
  help: ['مدد', 'Help'],
  backup: ['نقل بنائیں', 'Backup'],
  restore: ['واپس لائیں', 'Restore'],
  updates: ['اپ ڈیٹ', 'Updates'],
  plan: ['ماہانہ فیس', 'Monthly plan'],
  checkout: ['ادائیگی', 'Payment'],
  receipt: ['رسید', 'Receipt'],
  scenarios: ['آزمائش', 'Test access'],
  sms: ['میسج', 'SMS'],
  device: ['میرا فون', 'My phone'],
  events: ['سرگرمی', 'Activity'],
  welcome: ['ناپ', 'Naap'],
  login: ['لاگ اِن', 'Sign in'],
  transfer: ['نیا فون', 'New phone'],
  signup: ['نیا اکاؤنٹ', 'Sign up'],
  otp: ['تصدیق', 'Verification'],
};
const writes = [
  'restore',
  'add',
  'edit',
  'family',
  'photos',
  'order',
  'measure',
  'details',
  'review',
];
const signedOutRoutes = ['welcome', 'login', 'otp', 'transfer', 'signup'];
const root = { screen: 'home' };
export default function Shell() {
  const [db, update] = useState(load),
    latest = useRef(db);
  const [a, sessionState] = useState(() => (live ? { ...session(), signedOut: false } : session())),
    account = useRef(a);
  const [routes, navigate] = useState<Route[]>([a.signedOut ? { screen: 'welcome' } : root]);
  const [connected, network] = useState(false),
    [requested, request] = useState('');
  const [, refresh] = useState(0);
  useEffect(() => {
    const unsub = NetInfo.addEventListener((s) =>
      network(!!s.isConnected && s.isInternetReachable !== false),
    );
    const fg = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh((x) => x + 1);
    });
    const timer = setInterval(() => refresh((x) => x + 1), 60000);
    return () => {
      unsub();
      fg.remove();
      clearInterval(timer);
    };
  }, []);
  const active = useLive(connected);
  const isLocked = () => (live ? active.locked() : access(account.current, connected).locked);
  const locked = isLocked();
  const { expired, grace, online } = live
    ? { expired: false, grace: false, online: connected }
    : access(a, connected);
  const c = theme(db.english, db.large, db.dark);
  const t: Props['t'] = (u, e) => (db.english ? e : u);
  const notify = (msg: string) =>
    Platform.OS === 'android' ? ToastAndroid.show(msg, ToastAndroid.LONG) : Alert.alert(msg);
  const fail = () =>
    notify(t('محفوظ نہیں ہوا۔ فون کی جگہ چیک کریں۔', 'Not saved. Check device storage.'));
  const apply: AuthProps['apply'] = (patch, event) => {
    const current = account.current;
    const next = {
      ...current,
      ...patch,
      events: event
        ? [new Date().toLocaleString() + ' · ' + event, ...current.events].slice(0, 40)
        : current.events,
    };
    try {
      set('demo', next);
      account.current = next;
      sessionState(next);
      return true;
    } catch {
      fail();
      return false;
    }
  };
  useEffect(() => {
    if (!live && online && !expired && !a.signedOut) {
      const d = new Date(today() + 'T12:00:00Z');
      d.setUTCDate(d.getUTCDate() + 7);
      const date = d.toISOString().slice(0, 10);
      if (a.offlineUntil < date) apply({ offlineUntil: date }, 'Demo online check');
    }
  }, [online, expired, a.signedOut, a.offlineUntil, today()]);
  const save: Props['save'] = (patch) => {
    if (
      (account.current.signedOut || isLocked()) &&
      Object.keys(patch).some((k) => !['english', 'large', 'dark'].includes(k))
    )
      return false;
    const next = { ...latest.current, ...patch };
    try {
      persist(latest.current, next);
      latest.current = next;
      update(next);
      return true;
    } catch {
      fail();
      return false;
    }
  };
  const back = () => navigate((s) => (s.length > 1 ? s.slice(0, -1) : s));
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (routes.length < 2) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [routes.length]);
  const go: Props['go'] = (screen, args = {}) => {
    if (account.current.signedOut && !signedOutRoutes.includes(screen)) screen = 'welcome';
    if (isLocked() && writes.includes(screen)) screen = 'plan';
    const target = { ...args, screen };
    navigate((stack) => {
      if (screen === 'home' || screen === 'welcome') return [target];
      if (!account.current.signedOut && signedOutRoutes.includes(stack[stack.length - 1].screen))
        return [root, target];
      if (screen === 'profile') return [root, { screen: 'people' }, target];
      if (screen === 'ticket') return [root, { screen: 'orders' }, target];
      if (screen === 'receipt') return [root, { screen: 'more' }, { screen: 'plan' }, target];
      if (screen === 'measure') return [root, target];
      const i = stack.findIndex((s) => s.screen === screen);
      return [...(i < 0 ? stack : stack.slice(0, i)), target];
    });
  };
  const start: Props['start'] = (customerId, fitId) => {
    const current = latest.current;
    const source = current.fits.find((x) => x.id === fitId && x.customerId === customerId);
    const create = () => {
      if (
        save({
          draft: {
            id: uid(),
            customerId,
            date: today(),
            field: 0,
            values: { ...source?.values },
            notes: source?.notes ?? '',
            photos: source?.photos ?? [],
            styles: source?.styles ?? [],
          },
        })
      )
        go('measure');
    };
    if (!current.draft) return create();
    const name = current.customers.find((x) => x.id === current.draft?.customerId)?.name;
    Alert.alert(t('ادھورا ناپ موجود ہے', 'Unfinished fit'), name, [
      { text: t('واپس', 'Cancel'), style: 'cancel' },
      { text: t('جاری رکھیں', 'Resume draft'), onPress: () => go('measure') },
      { text: t('پرانا مٹائیں', 'Discard & start'), style: 'destructive', onPress: create },
    ]);
  };
  const raw = live && !active.record ? { screen: 'plan' } : routes[routes.length - 1];
  const route = locked && writes.includes(raw.screen) ? { screen: 'plan' } : raw;
  const s = route.screen;
  const p: Props = { db, route, readonly: locked, save, start, t, go, back, notify };
  const auth: AuthProps = {
    a,
    apply,
    requested,
    connected,
    login: (phone, transfer) => {
      request(phone);
      if (apply({}, 'Demo OTP requested')) go('otp', { transfer });
    },
  };
  const restore = (data: Data) => {
    if (isLocked()) return false;
    try {
      persist(latest.current, data, true);
      latest.current = data;
      update(data);
      go('home');
      notify(t('رجسٹر واپس آ گیا', 'Register restored'));
      return true;
    } catch {
      fail();
      return false;
    }
  };
  function body() {
    switch (s) {
      case 'more':
        return <More {...p} />;
      case 'people':
      case 'add':
      case 'edit':
      case 'profile':
      case 'history':
      case 'family':
        return <Customers {...p} />;
      case 'measure':
      case 'details':
      case 'review':
        return <Measurements {...p} />;
      case 'order':
      case 'ticket':
      case 'orders':
        return <Orders {...p} />;
      case 'photos':
      case 'viewer':
        return <Photos {...p} />;
      case 'settings':
      case 'fields':
      case 'help':
      case 'shop':
        return <Settings {...p} />;
      case 'backup':
      case 'restore':
        return <Backup p={p} restore={restore} />;
      case 'updates':
        return <UpdatePage {...p} />;
      default:
        return live ? <LivePlan state={active} t={t} /> : <Access p={p} auth={auth} />;
    }
  }
  const title =
    (s === 'measure' ? db.customers.find((x) => x.id === db.draft?.customerId)?.name : '') ||
    t(...(titles[s] || titles.welcome));
  const notice = locked
    ? t('صرف دیکھیں • سروس چیک کریں', 'Read only · Check access')
    : grace
      ? t('فیس کی مہلت', 'Payment grace period')
      : !online
        ? t('آف لائن', 'Offline')
        : '';
  return (
    <Theme.Provider value={c}>
      <SafeAreaView style={{ backgroundColor: c.bg, flex: 1 }}>
        <StatusBar style={c.dark ? 'light' : 'dark'} />
        <KeyboardAvoidingView
          style={{
            flex: 1,
            width: '100%',
            alignSelf: 'center',
            maxWidth: 560,
            direction: c.english ? 'ltr' : 'rtl',
          }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {s === 'home' ? (
            <Home p={p} notice={notice} />
          ) : (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 7,
                  borderBottomWidth: 1,
                  borderColor: c.line,
                }}
              >
                {routes.length > 1 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('واپس', 'Back')}
                    onPress={back}
                    style={{ padding: 13 }}
                  >
                    <Icon name="chevron" flip={!db.english} color={c.ink} />
                  </Pressable>
                )}
                <Label bold size={19} numberOfLines={1} style={{ flex: 1, paddingHorizontal: 6 }}>
                  {title}
                </Label>
                {a.signedOut || (live && !active.record) ? (
                  <Pressable onPress={() => save({ english: !db.english })} style={{ padding: 12 }}>
                    <Label bold>{t('EN', 'اردو')}</Label>
                  </Pressable>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('گھر', 'Home')}
                    onPress={() => go('home')}
                    style={{ padding: 13 }}
                  >
                    <Icon name="home" color={c.accent} />
                  </Pressable>
                )}
              </View>
              <ScrollView
                key={s}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  padding: s === 'measure' ? 10 : 16,
                  gap: s === 'measure' ? 8 : 13,
                  paddingBottom: 36,
                }}
              >
                {body()}
              </ScrollView>
            </>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Theme.Provider>
  );
}
