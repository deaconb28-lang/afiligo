import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text as Plain, View, type TextProps } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { copy } from '@/lib/actions';
import { DeviceModal } from '@/ui/device';
import { Chip } from '@/ui/kit';
import { C, face } from '@/ui/theme';

const editor = { name: 'CutAI', code: '' };
const steps = [
  ['Pick an app you use', 'Check the payout and which purchases count. Apply to promote. Once the developer approves you, tap Get my link.'],
  ['Film a quick demo', 'Show a problem, record one feature that solves it, then show the result. Edit in your favorite app.'],
  ['Use your link everywhere you post', 'Add your AfiliGo link to the description, a Story sticker or your bio. Tell viewers where to tap. Say “I earn a commission if you subscribe through my link.”'],
  ['Track sales in Earnings', 'Qualifying sales appear as pending. After the hold, you can cash out available earnings. Refunds can reverse commissions.'],
];

const Text = (p: TextProps) => <Plain maxFontSizeMultiplier={1.3} {...p} />;

export function EarnGuide() {
  const quiet = useReducedMotion();
  const [open, show] = useState(false);
  const close = () => show(false);
  return (
    <>
      <Chip onPress={() => show(true)}>How to earn</Chip>
      <DeviceModal visible={open} animationType={quiet ? 'none' : 'slide'} onRequestClose={close}>
        <View style={css.shade}>
          <View style={css.panel}>
            <ScrollView contentContainerStyle={{ padding: 22, gap: 18 }}>
              <Text accessibilityRole="header" style={css.heading}>How to earn</Text>
              <Text style={css.body}>Earn a commission when someone buys through your link. Views and clicks alone don’t pay.</Text>
              {steps.map(([title, detail], i) => (
                <View key={title} style={{ gap: 6 }}>
                  <Text style={css.title}>{i+1}  •  {title}</Text>
                  <Text style={css.body}>{detail}</Text>
                  {i === 1 && (editor.code
                    ? <Pressable accessibilityRole="button" onPress={() => copy(editor.code)}><Text style={css.perk}>Copy {editor.name} editor code · {editor.code}</Text></Pressable>
                    : <Text style={css.perk}>{editor.name} editor referral code · Coming soon</Text>)}
                </View>
              ))}
              <View style={css.chart}>
                <Text style={[css.title, {color: C.green}]}>One fee or every sale?</Text>
                <Text style={css.white}>Example at $15 per qualifying sale</Text>
                {(['Flat UGC fee', '0 sales', '10 sales', '20 sales'] as const).map((label, i) => {
                  const dollars = [150, 0, 150, 300][i];
                  return (
                    <View key={label} style={{ gap: 5 }}>
                      <Text style={css.white}>{label}  ·  ${dollars}</Text>
                      <View style={css.track}><View style={{ height: 9, borderRadius: 5, backgroundColor: i ? C.green : 'white', width: `${dollars / 3}%` }} /></View>
                    </View>
                  );
                })}
                <Text style={css.white}>10 sales tie. From 11, you earn more. With fewer sales, the flat fee wins. Rates and eligibility vary by campaign.</Text>
              </View>
            </ScrollView>
            <Pressable accessibilityRole="button" onPress={close} style={css.done}><Text style={css.title}>Got it</Text></Pressable>
          </View>
        </View>
      </DeviceModal>
    </>
  );
}

const css = StyleSheet.create({
  shade: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#10111388'},
  panel: {width: '94%', maxWidth: 450, maxHeight: '86%', backgroundColor: 'white', borderRadius: 24, overflow: 'hidden'},
  heading: {fontSize: 30, ...face('Tight', 800), letterSpacing: -1, color: C.ink},
  title: {fontSize: 17, ...face('Tight', 700), color: C.ink},
  body: {...face('Inter', 400), fontSize: 15, lineHeight: 22, color: C.dim},
  perk: {padding: 12, backgroundColor: C.soft, borderRadius: 12, ...face('Inter', 600), color: C.ink},
  chart: {backgroundColor: C.ink, borderRadius: 18, padding: 18, gap: 12},
  white: {...face('Inter', 400), fontSize: 14, color: 'white', lineHeight: 20},
  track: {backgroundColor: '#333439', borderRadius: 5},
  done: {backgroundColor: C.green, borderRadius: 14, padding: 15, margin: 16, alignItems: 'center'},
});
