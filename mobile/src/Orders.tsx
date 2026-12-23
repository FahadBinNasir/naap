import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Order, Props, today, uid } from './model';
import { Button, Card, Input, Label, useTheme } from './ui';
import { FitSummary } from './Measurements';

const stages = (t: Props['t']) => [
  t('نیا', 'New'),
  t('سلائی جاری', 'Sewing'),
  t('تیار', 'Ready'),
  t('دے دیا', 'Delivered'),
];
const digits = (str: string) =>
  str
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x660));
const amount = (value: string) => (/^\d{1,9}$/.test(value) ? Number(value) : NaN);
const money = (n: number) => 'Rs ' + n.toLocaleString('en-US');
const dateAt = (date: string, days: number) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const prettyDate = (date: string, en: boolean) =>
  new Date(date + 'T12:00:00').toLocaleDateString(en ? 'en-GB' : 'ur-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        s.chip,
        {
          backgroundColor: selected ? '#006653' : c.card,
          borderColor: selected ? '#006653' : c.line,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Label
        size={15}
        bold={selected}
        style={{ color: selected ? 'white' : c.ink, textAlign: 'center' }}
      >
        {label}
      </Label>
    </Pressable>
  );
}

function OrderList({ p }: { p: Props }) {
  const { db, t, go } = p;
  const c = useTheme();
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState('');
  const statuses = stages(t);
  const filters = [t('تمام', 'All'), t('آج تک', 'Due'), t('باقی رقم', 'Unpaid'), ...statuses];
  const customers = new Map(db.customers.map((customer) => [customer.id, customer]));
  const search = digits(query.trim().toLowerCase());
  const now = today();
  const matches = db.orders.filter((o) => {
    const person = customers.get(o.customerId);
    const visible =
      filter === 0 ||
      (filter === 1 && o.due <= now && o.status < 3) ||
      (filter === 2 && o.paid < o.total) ||
      (filter >= 3 && o.status === filter - 3);
    return (
      visible &&
      digits([person?.name, person?.phone, person?.family, o.id].join(' ').toLowerCase()).includes(
        search,
      )
    );
  });
  return (
    <>
      {!p.readonly && <Button label={t('نیا آرڈر', 'New order')} onPress={() => go('people')} />}
      {!!db.orders.length && (
        <>
          <Input
            label={t('نام یا فون نمبر', 'Name or phone number')}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          <View style={s.wrap}>
            {filters.map((f, i) => (
              <Chip key={i} label={f} selected={i === filter} onPress={() => setFilter(i)} />
            ))}
          </View>
        </>
      )}
      {!matches.length && (
        <Card>
          <Label>{t('کوئی آرڈر نہیں', 'No orders found')}</Label>
        </Card>
      )}
      {matches.map((o) => {
        const who = customers.get(o.customerId);
        const late = o.status < 3 && o.due < now;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            onPress={() => go('ticket', { orderId: o.id })}
            style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
          >
            <Card>
              <View style={s.row}>
                <Label size={19} bold>
                  {who?.name || '—'}
                </Label>
                <View style={[s.badge, { backgroundColor: c.soft }]}>
                  <Label size={14} bold style={{ color: c.accent }}>
                    {statuses[o.status]}
                  </Label>
                </View>
              </View>
              <View style={s.row}>
                <Label style={{ color: late ? (c.dark ? '#ffbab0' : '#a03524') : c.muted }}>
                  {prettyDate(o.due, db.english)}
                </Label>
                <Label size={15} bold>
                  {o.total > o.paid
                    ? money(o.total - o.paid) + ' ' + t('باقی', 'due')
                    : t('رقم پوری', 'Paid')}
                </Label>
              </View>
            </Card>
          </Pressable>
        );
      })}
    </>
  );
}

function NewOrder({ p }: { p: Props }) {
  const { db, t, save, go, route, notify } = p;
  const theme = useTheme();
  const customer = db.customers.find((c) => c.id === route.customerId);
  const fit = db.fits.find(
    (f) => f.customerId === route.customerId && (!route.fitId || f.id === route.fitId),
  );
  const [qty, setQty] = useState('1');
  const [due, setDue] = useState(() => dateAt(today(), 7));
  const [total, setTotal] = useState('');
  const [paid, setPaid] = useState('');
  const [notes, setNotes] = useState('');
  const [showFit, setShowFit] = useState(false);
  const committed = useRef(false);
  if (!customer || !fit || p.readonly)
    return <Button label={t('گاہک دیکھیں', 'View customers')} onPress={() => go('people')} />;
  const price = amount(total),
    deposit = amount(paid || '0'),
    count = amount(qty);
  const valid = price >= deposit && deposit >= 0 && count >= 1 && count <= 999;
  const place = () => {
    if (committed.current) return;
    if (!valid) {
      notify(
        !(count >= 1 && count <= 999)
          ? t('جوڑوں کی تعداد لکھیں', 'Enter 1–999 suits')
          : deposit > price
            ? t('وصول رقم کل رقم سے زیادہ ہے', 'Payment exceeds the total')
            : t('درست رقم لکھیں', 'Enter the amount in whole rupees'),
      );
      return;
    }
    committed.current = true;
    const order: Order = {
      id: uid(),
      customerId: customer.id,
      fitId: fit.id,
      qty: count,
      due,
      total: price,
      paid: deposit,
      notes: notes.trim(),
      status: 0,
    };
    if (save({ orders: [order, ...db.orders] })) {
      go('ticket', { orderId: order.id });
      notify(t('آرڈر محفوظ ہو گیا', 'Order saved'));
    } else committed.current = false;
  };
  const now = today();
  return (
    <>
      <View style={s.row}>
        <Label bold size={20}>
          {customer.name}
        </Label>
        <Chip
          label={t('ناپ دیکھیں', 'Show fit')}
          selected={showFit}
          onPress={() => setShowFit(!showFit)}
        />
      </View>
      {showFit && <FitSummary p={p} fit={fit} />}
      <Input
        label={t('جوڑوں کی تعداد', 'Number of suits')}
        keyboardType="number-pad"
        maxLength={3}
        value={qty}
        onChangeText={(v) => setQty(digits(v))}
        selectTextOnFocus
      />
      <Card>
        <Label bold>{t('دینے کی تاریخ', 'Delivery date')}</Label>
        <View style={[s.row, { direction: 'ltr' }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('ایک دن پہلے', 'One day earlier')}
            disabled={due <= now}
            style={[s.step, { backgroundColor: theme.soft, opacity: due <= now ? 0.5 : 1 }]}
            onPress={() => setDue((d) => dateAt(d, -1))}
          >
            <Label size={22} bold>
              −
            </Label>
          </Pressable>
          <Label bold accessibilityLiveRegion="polite">
            {prettyDate(due, db.english)}
          </Label>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('ایک دن بعد', 'One day later')}
            style={[s.step, { backgroundColor: theme.soft }]}
            onPress={() => setDue((d) => dateAt(d, 1))}
          >
            <Label size={22} bold>
              +
            </Label>
          </Pressable>
        </View>
        <View style={s.wrap}>
          {[0, 7, 14, 30].map((n) => (
            <Chip
              key={n}
              label={n === 0 ? t('آج', 'Today') : '+' + n + ' ' + t('دن', 'days')}
              selected={due === dateAt(now, n)}
              onPress={() => setDue(dateAt(now, n))}
            />
          ))}
        </View>
      </Card>
      <Input
        label={t('کل رقم (روپے)', 'Total (Rs)')}
        value={total}
        keyboardType="number-pad"
        maxLength={9}
        placeholder="0"
        onChangeText={(v) => setTotal(digits(v))}
      />
      <Input
        label={t('وصول رقم (روپے)', 'Paid (Rs)')}
        value={paid}
        keyboardType="number-pad"
        maxLength={9}
        placeholder="0"
        onChangeText={(v) => setPaid(digits(v))}
      />
      {valid && (
        <View style={s.row}>
          <Label bold>{t('باقی رقم', 'Balance')}</Label>
          <Label bold>{money(price - deposit)}</Label>
        </View>
      )}
      <Input
        label={t('کپڑا اور ہدایات', 'Fabric and instructions')}
        multiline
        value={notes}
        onChangeText={setNotes}
      />
      <Button label={t('آرڈر محفوظ کریں', 'Save order')} onPress={place} />
    </>
  );
}

function Ticket({ p, order: o }: { p: Props; order: Order }) {
  const { db, t, go, save, notify } = p;
  const c = useTheme();
  const person = db.customers.find((x) => x.id === o.customerId);
  const fit = db.fits.find((f) => f.id === o.fitId && f.customerId === o.customerId);
  const statuses = stages(t);
  const [paid, setPaid] = useState(String(o.paid));
  const patch = (change: Partial<Pick<Order, 'status' | 'paid'>>) => {
    if (p.readonly) return;
    if (save({ orders: db.orders.map((row) => (row.id === o.id ? { ...row, ...change } : row)) }))
      notify(t('محفوظ ہو گیا', 'Saved'));
  };
  return (
    <>
      <View style={s.ticket}>
        <Label style={s.light}>
          {statuses[o.status]} · #{o.id.slice(-5).toUpperCase()}
        </Label>
        <Label bold size={23} style={s.light}>
          {person?.name}
        </Label>
        <Label style={s.light}>
          {t('دینے کی تاریخ', 'Due')} · {prettyDate(o.due, db.english)}
        </Label>
        <Label style={s.light}>
          {t('جوڑے', 'Suits')} · {o.qty}
        </Label>
        {!!o.notes && <Label style={s.light}>{o.notes}</Label>}
      </View>
      {!p.readonly && o.status < 3 && (
        <Button
          label={
            [
              t('سلائی شروع کریں', 'Start sewing'),
              t('تیار ہے', 'Mark ready'),
              t('گاہک کو دے دیا', 'Mark delivered'),
            ][o.status]
          }
          onPress={() => patch({ status: o.status + 1 })}
        />
      )}
      {!p.readonly && o.status > 0 && (
        <Button
          label={t('پچھلی حالت پر جائیں', 'Undo status')}
          kind="secondary"
          onPress={() => patch({ status: o.status - 1 })}
        />
      )}
      <Card>
        <View style={s.row}>
          <Label>{t('کل رقم', 'Total')}</Label>
          <Label>{money(o.total)}</Label>
        </View>
        <View style={s.row}>
          <Label>{t('وصول رقم', 'Received')}</Label>
          <Label>{money(o.paid)}</Label>
        </View>
        <View style={s.row}>
          <Label bold>{t('باقی رقم', 'Balance')}</Label>
          <Label bold size={22} style={{ color: c.accent }}>
            {money(o.total - o.paid)}
          </Label>
        </View>
        {!p.readonly && (
          <>
            <Input
              label={t('اب تک کل وصول رقم', 'Total received so far')}
              value={paid}
              keyboardType="number-pad"
              selectTextOnFocus
              maxLength={9}
              onChangeText={(v) => setPaid(digits(v))}
            />
            {o.paid < o.total && (
              <Chip
                label={t('پوری رقم', 'Fill full amount')}
                selected={paid === String(o.total)}
                onPress={() => setPaid(String(o.total))}
              />
            )}
            <Button
              label={t('رقم محفوظ کریں', 'Update payment')}
              disabled={amount(paid) === o.paid}
              onPress={() => {
                const value = amount(paid);
                if (!(value >= 0 && value <= o.total))
                  return notify(
                    t('درست وصول رقم لکھیں', 'Enter an amount between zero and the total'),
                  );
                patch({ paid: value });
              }}
            />
          </>
        )}
      </Card>
      {fit && <FitSummary p={p} fit={fit} />}
      <Button
        kind="secondary"
        label={t('گاہک دیکھیں', 'Customer details')}
        onPress={() => go('profile', { customerId: o.customerId })}
      />
    </>
  );
}

export default function Orders(p: Props) {
  if (p.route.screen === 'orders') return <OrderList p={p} />;
  if (p.route.screen === 'order') return <NewOrder p={p} />;
  const order = p.db.orders.find((o) => o.id === p.route.orderId);
  return order ? (
    <Ticket key={order.id} p={p} order={order} />
  ) : (
    <Button label={p.t('آرڈر دیکھیں', 'View orders')} onPress={() => p.go('orders')} />
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: 15,
  },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 },
  step: { height: 46, width: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ticket: { padding: 18, gap: 4, borderRadius: 22, backgroundColor: '#00594b' },
  light: { color: 'white' },
});
