import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Field, Props, uid } from './model';
import { Button, Card, Input, Label, useTheme } from './ui';

function Icon({ d }: { d: string }) {
  const theme = useTheme();
  return (
    <View style={[s.icon, { backgroundColor: theme.soft }]}>
      <Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}>
        <Path
          d={d}
          fill="none"
          stroke={theme.accent}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

function Menu({ db, go, t, save }: Props) {
  const theme = useTheme();
  const toggles = [
    [
      'english',
      'English / اردو',
      'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2q-8 10 0 20 8-10 0-20',
    ],
    ['large', t('بڑی لکھائی', 'Larger text'), 'M3 19 9 5l6 14M5 14h8M17 19l3-7 3 7M18 17h4'],
    ['dark', t('گہرا رنگ', 'Dark mode'), 'M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z'],
  ] as const;
  const links = [
    [
      'shop',
      t('دکان کی تفصیل', 'Shop details'),
      'M3 10 5 3h14l2 7M3 10q3 5 6 0 3 5 6 0 3 5 6 0M4 12v9h16v-9M9 21v-5h6v5',
    ],
    ['fields', t('ناپ کے خانے', 'Measurement fields'), 'M3 6h18v12H3zM7 6v5m5-5v3m5-3v5'],
    [
      'help',
      t('مدد اور رازداری', 'Help & privacy'),
      'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2M12 17v.25',
    ],
    [
      'updates',
      t('نیا ورژن', 'App updates'),
      'M3 11a9 9 0 0 1 15-5l3 3M21 4v5h-5M21 13a9 9 0 0 1-15 5l-3-3M3 20v-5h5',
    ],
  ];
  return (
    <>
      <Card>
        {toggles.map(([key, label, d]) => (
          <Pressable
            key={key}
            style={s.row}
            accessibilityRole="switch"
            accessibilityLabel={label}
            accessibilityState={{ checked: db[key] }}
            onPress={() => save({ [key]: !db[key] })}
          >
            <Icon d={d} />
            <Label bold style={s.flex}>
              {label}
            </Label>
            <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
              <Switch
                value={db[key]}
                trackColor={{ false: '#899991', true: '#00846a' }}
                thumbColor="#ffffff"
              />
            </View>
          </Pressable>
        ))}
      </Card>
      <Card>
        {links.map(([screen, label, d]) => (
          <Pressable
            key={screen}
            style={({ pressed }) => [s.row, { opacity: pressed ? 0.6 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => go(screen)}
          >
            <Icon d={d} />
            <Label bold style={s.flex}>
              {label}
            </Label>
            <Label style={{ color: theme.muted }} size={25}>
              {db.english ? '›' : '‹'}
            </Label>
          </Pressable>
        ))}
      </Card>
    </>
  );
}

function Shop({ db, save, back, t, notify, readonly }: Props) {
  const [shop, setShop] = useState(db.shop);
  const [owner, setOwner] = useState(db.owner);
  function submit() {
    if (!shop.trim()) return notify(t('دکان کا نام لکھیں', 'Enter a shop name'));
    if (!readonly && save({ shop: shop.trim(), owner: owner.trim() })) back();
  }
  return (
    <Card>
      <Input
        label={t('دکان کا نام', 'Shop name')}
        value={shop}
        onChangeText={setShop}
        maxLength={65}
        editable={!readonly}
      />
      <Input
        label={t('آپ کا نام', 'Your name')}
        value={owner}
        onChangeText={setOwner}
        maxLength={55}
        editable={!readonly}
      />
      {!!db.phone && <Label style={s.ltr}>{db.phone}</Label>}
      {!readonly && <Button label={t('محفوظ کریں', 'Save')} onPress={submit} />}
    </Card>
  );
}

function Fields({ db, t, notify, readonly, save }: Props) {
  const [editing, setEditing] = useState<Field>();
  const theme = useTheme();
  const locked = readonly || !!db.draft;
  const selected = db.fields.find((f) => f.id === editing?.id);
  function submit() {
    if (!editing || locked) return;
    const ur = editing.ur.trim() || editing.en.trim();
    const en = editing.en.trim() || ur;
    if (!ur) return notify(t('خانے کا نام لکھیں', 'Enter a field name'));
    if (
      db.fields.some(
        (f) => f.id !== editing.id && (f.ur === ur || f.en.toLowerCase() === en.toLowerCase()),
      )
    ) {
      return notify(t('یہ نام پہلے ہی موجود ہے', 'That name is already used'));
    }
    const field = { ...editing, ur, en };
    const fields = selected
      ? db.fields.map((f) => (f.id === field.id ? field : f))
      : [...db.fields, field];
    if (save({ fields })) setEditing(undefined);
  }
  function move(from: number, to: number) {
    if (locked || to < 0 || to >= db.fields.length) return;
    const fields = [...db.fields];
    [fields[from], fields[to]] = [fields[to], fields[from]];
    save({ fields });
  }

  if (editing && !locked)
    return (
      <Card>
        <Label bold size={20}>
          {selected ? t('نام بدلیں', 'Rename field') : t('نیا خانہ', 'New field')}
        </Label>
        {selected && (
          <Label size={14}>
            {t(
              'پرانے ناپ میں بھی یہی نام نظر آئے گا۔ خانے کا مطلب نہ بدلیں۔',
              'Previous fits will use this label too. Keep its meaning unchanged.',
            )}
          </Label>
        )}
        <Input
          label="اردو"
          style={s.rtl}
          value={editing.ur}
          maxLength={26}
          onChangeText={(ur) => setEditing({ ...editing, ur })}
        />
        <Input
          label="English"
          style={s.ltr}
          value={editing.en}
          maxLength={26}
          onChangeText={(en) => setEditing({ ...editing, en })}
        />
        <Label size={14}>
          {t('ایک زبان میں نام لکھنا بھی کافی ہے۔', 'One language is enough.')}
        </Label>
        <Button label={t('محفوظ کریں', 'Save')} onPress={submit} />
        <Button
          kind="secondary"
          label={t('رہنے دیں', 'Cancel')}
          onPress={() => setEditing(undefined)}
        />
      </Card>
    );

  return (
    <>
      {locked ? (
        <Label>
          {db.draft
            ? t(
                'پہلے ادھورا ناپ مکمل کریں، پھر خانے بدلیں۔',
                'Finish the open draft before changing fields.',
              )
            : t('صرف دیکھ سکتے ہیں', 'Read only')}
        </Label>
      ) : (
        <>
          <Button
            label={t('نیا خانہ بنائیں', 'Add field')}
            onPress={() => setEditing({ id: uid(), ur: '', en: '' })}
          />
          <Label size={14}>
            {t(
              'نام بدلنے کے لیے اسے دبائیں۔ ترتیب بدلنے کے لیے تیر دبائیں۔',
              'Tap a name to edit it. Use the arrows to change the order.',
            )}
          </Label>
        </>
      )}
      <Card>
        {db.fields.map((f, i) => {
          const name = t(f.ur, f.en);
          return (
            <View style={s.row} key={f.id}>
              <Label size={14} style={{ color: theme.muted }}>
                {i + 1}
              </Label>
              <Pressable
                disabled={locked}
                style={s.field}
                accessibilityRole={locked ? 'text' : 'button'}
                accessibilityLabel={name}
                onPress={() => setEditing(f)}
              >
                <Label bold>{name}</Label>
              </Pressable>
              {!locked &&
                [-1, 1].map((delta) => {
                  const disabled = i + delta < 0 || i + delta >= db.fields.length;
                  return (
                    <Pressable
                      key={delta}
                      style={({ pressed }) => [
                        s.arrow,
                        {
                          opacity: disabled ? 0.3 : pressed ? 0.6 : 1,
                          backgroundColor: theme.soft,
                        },
                      ]}
                      accessibilityRole="button"
                      disabled={disabled}
                      accessibilityState={{ disabled }}
                      accessibilityLabel={
                        name +
                        ' ' +
                        (delta < 0 ? t('اوپر کریں', 'Move up') : t('نیچے کریں', 'Move down'))
                      }
                      onPress={() => move(i, i + delta)}
                    >
                      <Label bold size={21}>
                        {delta < 0 ? '↑' : '↓'}
                      </Label>
                    </Pressable>
                  );
                })}
            </View>
          );
        })}
      </Card>
    </>
  );
}

function Help({ t }: Props) {
  const [expanded, setExpanded] = useState(0);
  const entries = [
    [
      t('نیا ناپ کیسے لکھوں؟', 'Record measurements'),
      t(
        'نیا ناپ دبائیں، نام لکھیں اور ناپ درج کریں۔ ساڑھے تینتالیس کے لیے پہلے 43، پھر ½ دبائیں۔ اگلے خانے کے لیے اگلا دبائیں۔',
        'Choose New fit and enter a name. For 43½ inches, tap 43 then ½. Tap Next to change fields.',
      ),
    ],
    [
      t('پرانا ناپ کیسے ڈھونڈوں؟', 'Find an earlier fit'),
      t(
        'پرانا ناپ دبائیں۔ نام یا فون نمبر لکھیں۔ ایک نمبر پر کئی گاہک ہوں تو نام دیکھ کر چنیں۔',
        'Choose Find a fit and search by name or phone. If several people share a number, select the right name.',
      ),
    ],
    [
      t('تصویر کہاں ملے گی؟', 'Find a register photo'),
      t(
        'تصویر محفوظ کرنے کے بعد گاہک کا ناپ کھولیں۔ رجسٹر کی تصویر دبائیں۔ بڑی کرنے کے لیے بڑی کریں دبائیں۔',
        'After saving a photo, open the customer’s fit. Tap Register photo and use Zoom in for small notes.',
      ),
    ],
    [
      t('فون کھو جائے تو؟', 'What if I lose my phone?'),
      t(
        'رجسٹر کی نقل بنا کر دوسری محفوظ جگہ رکھیں۔ اس کا خفیہ کوڈ الگ سنبھالیں۔ جو ناپ نقل میں نہ ہوں وہ فون کے ساتھ ضائع ہو سکتے ہیں۔',
        'Keep a backup away from your phone and store its recovery key separately. Any changes since that backup could be lost with your phone.',
      ),
    ],
    [
      t('گاہک کی رازداری', 'Customer privacy'),
      t(
        'فون پر لاک لگائیں۔ تصویر لینے سے پہلے اجازت لیں۔ گاہک کے ناپ یا نمبر کسی اور کو نہ بھیجیں۔ نقل بنانے سے پہلے ایپ کا ڈیٹا نہ مٹائیں۔',
        'Lock your phone. Ask before photographing a register. Keep names, numbers and measurements private. Back up before clearing app data.',
      ),
    ],
  ];
  return (
    <>
      {entries.map(([title, text], i) => (
        <Card key={title}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: i === expanded }}
            style={s.row}
            onPress={() => setExpanded(i === expanded ? -1 : i)}
          >
            <Label bold style={s.flex}>
              {title}
            </Label>
            <Label size={23}>{i === expanded ? '−' : '+'}</Label>
          </Pressable>
          {i === expanded && <Label>{text}</Label>}
        </Card>
      ))}
    </>
  );
}

export default function Settings(p: Props) {
  switch (p.route.screen) {
    case 'shop':
      return <Shop {...p} />;
    case 'fields':
      return <Fields {...p} />;
    case 'help':
      return <Help {...p} />;
    default:
      return <Menu {...p} />;
  }
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 8 },
  icon: { borderRadius: 13, height: 42, width: 42, justifyContent: 'center', alignItems: 'center' },
  flex: { flex: 1 },
  arrow: {
    minWidth: 46,
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 13,
  },
  field: { flex: 1, minHeight: 48, justifyContent: 'center' },
  ltr: { direction: 'ltr', writingDirection: 'ltr', textAlign: 'left' },
  rtl: { direction: 'rtl', writingDirection: 'rtl', textAlign: 'right' },
});
