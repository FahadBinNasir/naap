import React, { createContext, useContext } from 'react';
import { Pressable, Text, TextInput, View, TextInputProps, TextProps } from 'react-native';
export function theme(english = false, large = false, dark = false) {
  return {
    english,
    large,
    dark,
    ...(dark
      ? {
          ink: '#f3faf6',
          muted: '#b2cbc4',
          card: '#173933',
          line: '#43635a',
          accent: '#8aebca',
          bg: '#0d2623',
          soft: '#204a40',
        }
      : {
          ink: '#123d35',
          muted: '#506961',
          card: '#ffffff',
          line: '#cfdfd7',
          accent: '#006653',
          bg: '#fffdf7',
          soft: '#e2f5e9',
        }),
  };
}
export const Theme = createContext(theme());
export const useTheme = () => useContext(Theme);
export function Label({
  bold,
  size = 16,
  style,
  ...rest
}: TextProps & { bold?: boolean; size?: number }) {
  const c = useTheme();
  return (
    <Text
      {...rest}
      style={[
        {
          color: c.ink,
          fontSize: size * (c.large ? 1.16 : 1),
          textAlign: c.english ? 'left' : 'right',
          fontFamily: bold ? 'UrduBold' : 'Urdu',
          flexShrink: 1,
        },
        style,
      ]}
    />
  );
}
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const c = useTheme(),
    primary = kind === 'primary',
    danger = kind === 'danger';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        borderRadius: 16,
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 11,
        borderWidth: 1,
        borderColor: primary ? '#007660' : danger ? '#efc5bc' : c.line,
        backgroundColor: primary ? '#006653' : danger ? '#ffebe5' : c.card,
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
      })}
    >
      <Label
        size={17}
        bold
        style={{ textAlign: 'center', color: primary ? '#fff' : danger ? '#8b301f' : c.accent }}
      >
        {label}
      </Label>
    </Pressable>
  );
}
export function Input({ label, style, ...rest }: TextInputProps & { label: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <Label bold>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        selectionColor={c.accent}
        {...rest}
        style={[
          {
            fontFamily: 'Urdu',
            fontSize: c.large ? 20 : 17,
            color: c.ink,
            textAlign: c.english ? 'left' : 'right',
            borderWidth: 1,
            borderColor: c.line,
            backgroundColor: c.card,
            borderRadius: 14,
            minHeight: 54,
            padding: 12,
          },
          style,
        ]}
      />
    </View>
  );
}
export function Card({ children }: { children: React.ReactNode }) {
  const c = useTheme();
  return (
    <View
      style={{
        backgroundColor: c.card,
        borderRadius: 20,
        borderColor: c.line,
        borderWidth: 1,
        padding: 14,
        gap: 10,
      }}
    >
      {children}
    </View>
  );
}
