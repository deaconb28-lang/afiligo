import { useContext, useEffect, useRef, useState } from 'react';
import { Platform, TextInput, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { choose } from '@/lib/actions';
import { Box, Ic, Press, T } from './kit';
import { C, face, scale, TextCtx, useLayout } from './theme';

const outline = Platform.select({ web: { outlineStyle: 'none' } as object, default: {} });

/** Bare text input using board units and the inherited type style. */
export function Input({ value, onChange, style, w = 500, padV = 13, padH = 17, lh = 1.25, area, ...rest }: Omit<TextInputProps, 'onChange' | 'style'> & {
  value: string; onChange: (v: string) => void; style?: StyleProp<ViewStyle>; w?: number; padV?: number; padH?: number; lh?: number; area?: boolean;
}) {
  const { k } = useLayout();
  const c = useContext(TextCtx);
  const [focus, setFocus] = useState(false);
  // Local text keeps partial entries such as "15." intact; outside changes still win when unfocused.
  const [text, setText] = useState(value);
  const seen = useRef(value);
  useEffect(() => {
    if (value !== seen.current) {
      seen.current = value;
      setText(value);
    }
  }, [value]);
  return (
    <TextInput
      {...rest}
      multiline={area}
      value={text}
      onChangeText={(v) => {
        seen.current = v;
        setText(v);
        onChange(v);
      }}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      placeholderTextColor="#858893"
      style={[
        face(c.family, w),
        {
          fontSize: c.size * k, color: c.color, backgroundColor: '#fff', width: '100%',
          borderWidth: 1, borderColor: focus ? '#8ad32b' : C.field, borderRadius: 13 * k,
          paddingVertical: padV * k, paddingHorizontal: padH * k,
          ...(area ? { lineHeight: c.size * 1.25 * k, textAlignVertical: 'top' as const } : { height: (c.size * lh + padV * 2 + 2) * k }),
        },
        outline,
        scale(style, k) as object,
      ]}
    />
  );
}

export function Field({ label, value, onChange, number, gap = 0, padV, lh, style, w }: {
  label: string; value: string | number; onChange: (v: string) => void; number?: boolean; gap?: number; padV?: number; lh?: number; style?: StyleProp<ViewStyle>; w?: number;
}) {
  return (
    <Box gap={gap} style={style}>
      <T w={730} lh={lh}>{label}</T>
      <Input accessibilityLabel={label} value={String(value)} onChange={onChange} padV={padV} lh={lh} w={w} inputMode={number ? 'decimal' : 'text'} />
    </Box>
  );
}

/** Closed state matches the native select in the design; options open in the shared chooser. */
export function Select({ label, value, options, onChange, gap = 0, padV = 13, lh, style }: {
  label: string; value: string | number; options: (string | number)[]; onChange: (v: string) => void; gap?: number; padV?: number; lh?: number; style?: StyleProp<ViewStyle>;
}) {
  const c = useContext(TextCtx);
  return (
    <Box gap={gap} style={style}>
      <T w={730} lh={lh}>{label}</T>
      <Press label={`${label}: ${value}`} onPress={() => choose(label, options.map(String), onChange)} w={500}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: C.field, borderRadius: 13, backgroundColor: '#fff', height: c.size * 1.28 + padV * 2 + 2, paddingLeft: 21, paddingRight: 6 }}>
        <T numberOfLines={1} ls={0}>{String(value)}</T>
        <Ic n="chevron-down" z={15} />
      </Press>
    </Box>
  );
}

export function Search({ placeholder, value, onChange, style }: { placeholder: string; value: string; onChange: (v: string) => void; style?: StyleProp<ViewStyle> }) {
  return <Input accessibilityLabel={placeholder} placeholder={placeholder} value={value} onChange={onChange} style={style} inputMode="search" autoCorrect={false} />;
}
export const matches = (q: string, ...text: string[]) => text.join(' ').toLowerCase().includes(q.trim().toLowerCase());

export function Check({ on, z = 28 }: { on: boolean; z?: number }) {
  return (
    <Box style={{ width: z, height: z, borderRadius: 3.5, borderWidth: on ? 0 : 2, borderColor: '#767676', backgroundColor: on ? '#91d61b' : '#fff', alignItems: 'center', justifyContent: 'center' }}>
      {on && <Ic n="check" z={z * 0.82} />}
    </Box>
  );
}
