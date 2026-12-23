import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { book, shirt } from '../artwork';
import { Customer, Props, uid } from './model';
import { Button, Card, Input, Label, useTheme } from './ui';
import { FitSummary } from './Measurements';

export const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) & 15));

function localPhone(s: string) {
  return digits(s)
    .replace(/\D/g, '')
    .replace(/^(?:00)?92(?=3\d{9}$)/, '0');
}

// Accept either Urdu or Arabic variants when names come from different keyboards.
function normalized(s: string) {
  return digits(s)
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F\u0640\u200C\u200D\s-]/g, '');
}

type PickerProps = {
  p: Props;
  onSelect: (customer: Customer) => void;
  compact?: boolean;
};

function PersonRow({
  customer,
  onSelect,
  english,
}: {
  customer: Customer;
  onSelect: (c: Customer) => void;
  english: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onSelect(customer)}
      style={({ pressed }) => [
        s.row,
        { borderColor: theme.line, backgroundColor: pressed ? theme.soft : theme.card },
      ]}
    >
      <View style={[s.initial, { backgroundColor: theme.soft }]}>
        <Label bold size={19}>
          {Array.from(customer.name)[0]}
        </Label>
      </View>
      <View style={s.grow}>
        <Label bold size={18}>
          {customer.name}
        </Label>
        {customer.phone ? <Label style={s.number}>{customer.phone}</Label> : null}
        {customer.family ? (
          <Label size={14} style={{ color: theme.muted }}>
            {customer.family}
          </Label>
        ) : null}
      </View>
      <Label size={26} style={{ color: theme.muted }}>
        {english ? '›' : '‹'}
      </Label>
    </Pressable>
  );
}

export function CustomerPicker({ p, onSelect, compact }: PickerProps) {
  const { db, t, go } = p;
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(compact ? 6 : 30);
  const matches = useMemo(() => {
    const q = normalized(query);
    if (!q) return db.customers;
    const phone = /^[+\d()\s-]+$/.test(digits(query)) ? localPhone(query) : '';
    return db.customers.filter(
      (c) =>
        normalized(c.name).includes(q) ||
        normalized(c.family).includes(q) ||
        (!!phone && localPhone(c.phone).includes(phone)),
    );
  }, [db.customers, query]);

  return (
    <>
      <Input
        label={t('نام، خاندان یا فون نمبر', 'Name, family or phone')}
        placeholder={t('تلاش کریں', 'Search')}
        value={query}
        autoCorrect={false}
        onChangeText={(v) => {
          setQuery(v);
          setLimit(compact ? 6 : 30);
        }}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {!p.readonly && !compact && (
        <Button label={t('نیا گاہک', 'New customer')} onPress={() => go('add')} />
      )}
      {!matches.length && (
        <Card>
          <View style={s.center}>
            <SvgXml xml={book} width={70} height={70} />
            <Label bold>
              {db.customers.length
                ? t('گاہک نہیں ملا', 'No matches')
                : t('رجسٹر ابھی خالی ہے', 'No customers yet')}
            </Label>
          </View>
        </Card>
      )}
      {matches.slice(0, limit).map((c) => (
        <PersonRow customer={c} key={c.id} english={db.english} onSelect={onSelect} />
      ))}
      {matches.length > limit && (
        <Button
          kind="secondary"
          label={t('مزید دکھائیں', 'Show more')}
          onPress={() => setLimit((n) => n + 30)}
        />
      )}
    </>
  );
}

function CustomerForm({ p, source }: { p: Props; source?: Customer }) {
  const { route, db, t, save, go, start, notify } = p;
  const editing = route.screen === 'edit';
  const family = route.screen === 'family';
  const [name, setName] = useState(editing ? (source?.name ?? '') : '');
  const [phone, setPhone] = useState(source?.phone ?? '');
  const [group, setGroup] = useState(source?.family ?? '');
  const [expanded, setExpanded] = useState(family || editing);

  function submit(measure: boolean) {
    if (!name.trim()) return notify(t('گاہک کا نام لکھیں', 'Enter a customer name'));
    if (phone.trim() && !localPhone(phone))
      return notify(t('فون نمبر درست کریں', 'Check the phone number'));
    const customer: Customer = {
      id: editing && source ? source.id : uid(),
      name: name.trim(),
      phone: digits(phone.trim()),
      family: group.trim(),
    };
    let customers = db.customers;
    if (editing) {
      customers = customers.map((c) => (c.id === customer.id ? customer : c));
    } else {
      if (family && source && !source.family.trim()) {
        const shared = customer.family || source.name;
        customer.family = shared;
        customers = customers.map((c) => (c.id === source.id ? { ...c, family: shared } : c));
      }
      customers = [customer, ...customers];
    }
    if (!save({ customers })) return;
    if (measure) start(customer.id);
    else go('profile', { customerId: customer.id });
  }

  return (
    <>
      {family && source && (
        <Label bold>
          {t('خاندان', 'Family')} · {source.family || source.name}
        </Label>
      )}
      <Input
        label={t('گاہک کا نام', 'Customer name')}
        value={name}
        onChangeText={setName}
        maxLength={70}
        autoCorrect={false}
      />
      <Input
        label={t('فون نمبر (اختیاری)', 'Phone (optional)')}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={22}
        style={s.number}
      />
      {expanded ? (
        <Input
          label={t('خاندان یا پہچان', 'Family or identifier')}
          value={group}
          onChangeText={setGroup}
          maxLength={65}
        />
      ) : (
        <Button
          kind="secondary"
          label={t('خاندان کا نام شامل کریں', 'Add family name')}
          onPress={() => setExpanded(true)}
        />
      )}
      {family && (
        <Label size={14}>
          {t(
            'گھر کے سب افراد کا فون نمبر ایک ہی ہو سکتا ہے۔',
            'Family members can share a phone number.',
          )}
        </Label>
      )}
      {!editing && (
        <Button label={t('ناپ لکھیں', 'Enter measurements')} onPress={() => submit(true)} />
      )}
      <Button
        kind={editing ? 'primary' : 'secondary'}
        label={t('تفصیل محفوظ کریں', 'Save details')}
        onPress={() => submit(false)}
      />
      {!editing && !family && (
        <Button
          kind="secondary"
          label={t('پرانا گاہک تلاش کریں', 'Find existing customer')}
          onPress={() => go('people')}
        />
      )}
    </>
  );
}

export default function Customers(p: Props) {
  const { db, route, go, t, start, readonly } = p;
  const [limit, setLimit] = useState(8);
  const open = (c: Customer) => go('profile', { customerId: c.id });
  if (route.screen === 'people') return <CustomerPicker p={p} onSelect={open} />;
  const c = db.customers.find((x) => x.id === route.customerId);
  if (!c && route.screen !== 'add')
    return <Label>{t('گاہک نہیں ملا', 'Customer not found')}</Label>;
  if (!c || ['add', 'edit', 'family'].includes(route.screen)) {
    if (readonly) return <Label>{t('صرف دیکھ سکتے ہیں', 'Read only')}</Label>;
    return (
      <CustomerForm
        key={route.screen + (c?.id || '')}
        p={p}
        source={route.screen === 'add' ? undefined : c}
      />
    );
  }
  const fits = db.fits.filter((f) => f.customerId === c.id);
  const latest = fits[0];
  if (route.screen === 'history') {
    return (
      <>
        <Label bold size={21}>
          {c.name}
        </Label>
        {!latest && <Label>{t('کوئی پرانا ناپ نہیں', 'No saved measurements')}</Label>}
        {fits.slice(0, limit).map((fit) => (
          <View key={fit.id} style={s.section}>
            <FitSummary p={p} fit={fit} />
            {!readonly && (
              <Button
                kind="secondary"
                label={t('اس ناپ سے شروع کریں', 'Use this fit')}
                onPress={() => start(c.id, fit.id)}
              />
            )}
          </View>
        ))}
        {fits.length > limit && (
          <Button
            kind="secondary"
            label={t('مزید دکھائیں', 'Show more')}
            onPress={() => setLimit((n) => n + 8)}
          />
        )}
      </>
    );
  }
  const contacts = db.customers.filter(
    (x) =>
      x.id !== c.id &&
      ((c.phone && localPhone(c.phone) === localPhone(x.phone)) ||
        (c.family && normalized(x.family) === normalized(c.family))),
  );
  const orders = db.orders.filter((o) => o.customerId === c.id);
  const stages = [
    t('نیا', 'New'),
    t('سلائی جاری', 'Sewing'),
    t('تیار', 'Ready'),
    t('دے دیا', 'Delivered'),
  ];
  return (
    <>
      <Card>
        <View style={s.inline}>
          <SvgXml xml={shirt} width={56} height={56} />
          <View style={s.grow}>
            <Label bold size={21}>
              {c.name}
            </Label>
            {c.phone ? <Label style={s.number}>{c.phone}</Label> : null}
            {c.family ? <Label>{c.family}</Label> : null}
          </View>
        </View>
        {!readonly && (
          <Button
            kind="secondary"
            label={t('تفصیل بدلیں', 'Edit details')}
            onPress={() => go('edit', { customerId: c.id })}
          />
        )}
      </Card>
      {!readonly && (
        <Button
          label={
            latest ? t('ناپ بدلیں', 'Update measurements') : t('ناپ لکھیں', 'Enter measurements')
          }
          onPress={() => start(c.id, latest?.id)}
        />
      )}
      {latest && <FitSummary p={p} fit={latest} />}
      {latest && !readonly && (
        <Button
          label={t('اسی ناپ پر آرڈر', 'Order with this fit')}
          kind="secondary"
          onPress={() => go('order', { customerId: c.id, fitId: latest.id })}
        />
      )}
      {latest && (
        <Button
          kind="secondary"
          label={t('پرانے ناپ', 'Measurement history')}
          onPress={() => go('history', { customerId: c.id })}
        />
      )}
      {!readonly && (
        <Button
          kind="secondary"
          label={t('تصویر لگائیں', 'Attach photo')}
          onPress={() => go('photos', { customerId: c.id })}
        />
      )}
      {!!orders.length && (
        <Label bold size={19}>
          {t('آرڈر', 'Orders')}
        </Label>
      )}
      {orders.map((o) => (
        <Button
          key={o.id}
          kind="secondary"
          label={stages[o.status] + ' · ' + o.due}
          onPress={() => go('ticket', { orderId: o.id })}
        />
      ))}
      {!!contacts.length && (
        <Label bold size={19}>
          {t('خاندان یا ایک ہی نمبر', 'Family or shared phone')}
        </Label>
      )}
      {contacts.map((x) => (
        <PersonRow key={x.id} customer={x} onSelect={open} english={db.english} />
      ))}
      {!readonly && (
        <Button
          kind="secondary"
          label={t('گھر کا فرد شامل کریں', 'Add family member')}
          onPress={() => go('family', { customerId: c.id })}
        />
      )}
    </>
  );
}

const s = StyleSheet.create({
  section: { gap: 8 },
  grow: { flex: 1 },
  inline: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    padding: 13,
    gap: 12,
  },
  initial: {
    width: 44,
    minHeight: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { writingDirection: 'ltr', direction: 'ltr', textAlign: 'left' },
  center: { alignItems: 'center', gap: 10 },
});
