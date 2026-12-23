import { useReducedMotion } from 'react-native-reanimated';
import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { copy } from '@/lib/actions';
import { APPS, approved, cash, DISCLOSURE, RATES } from '@/lib/model';
import scripts from '@/lib/scripts.json';
import { useStore } from '@/lib/store';
import { DeviceModal, PointerSpace } from '@/ui/device';
import { Chip } from '@/ui/kit';
import { rangeKeys } from '@/ui/range';
import { C, face } from '@/ui/theme';

export function CreatorKit({ i }: { i: number }) {
  const s = useStore();
  const quiet = useReducedMotion();
  const [visible, show] = useState(false);
  const [sales, count] = useState(10);
  const [index, select] = useState(0);
  const [hook, shot] = scripts[i][index];
  const rate = i ? RATES[i] : s.config.fee;
  const gap = sales * rate - 15000;
  const script = `0–3s  “${hook}”\n\n3–15s  ${shot}\n\n15–20s  “Try ${APPS[i]} through my link in bio. I earn a commission if you subscribe.”`;
  const close = () => show(false);
  const links = approved(s, i) && s.connected ? s.links.filter(l => !l.archived && l.name === APPS[i]) : [];
  return <>
    <Chip onPress={() => show(true)}>Scripts &amp; earnings calculator</Chip>
    <DeviceModal visible={visible} animationType={quiet ? 'none' : 'slide'} onRequestClose={close}>
      <View style={styles.shade}><View style={styles.panel}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
          <Text style={styles.title}>{APPS[i]} creator kit</Text>
          <Text style={styles.body}>Estimate at {cash(rate)} per qualifying subscriber</Text>
          <Text style={styles.title}>{sales} sales · {cash(sales * rate)}</Text>
          <View testID="sales" {...rangeKeys('Qualifying sales', sales, count)}><PointerSpace><Slider accessibilityLabel="Qualifying sales" minimumValue={0} maximumValue={100} step={1} value={sales} onValueChange={count} minimumTrackTintColor={C.ink} thumbTintColor={C.green} /></PointerSpace></View>
          <Text style={styles.body}>{gap ? cash(Math.abs(gap)) + (gap > 0 ? ' more' : ' less') + ' than a $150 flat UGC fee.' : 'Equal to a $150 flat UGC fee.'}</Text>
          <Text style={styles.title}>20-second script</Text>
          <Text style={styles.body}>{script}</Text>
          <Pressable accessibilityRole="button" onPress={() => { close(); copy(script); }}><Text style={styles.button}>Copy script</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => select(1-index)}><Text style={styles.button}>Another script</Text></Pressable>
          {links.map(l => <Pressable accessibilityRole="button" key={l.id} onPress={() => { close(); copy(DISCLOSURE+'\n'+hook+' Try '+APPS[i]+' here https://'+l.path); }}><Text style={styles.button}>Copy caption · {l.label}</Text></Pressable>)}
        </ScrollView>
        <Pressable accessibilityRole="button" onPress={close}><Text style={[styles.button,{backgroundColor:C.green,margin:14}]}>Done</Text></Pressable>
      </View></View>
    </DeviceModal>
  </>;
}
const styles = StyleSheet.create({
  shade:{flex:1,backgroundColor:'#10111388',alignItems:'center',justifyContent:'center'},
  panel:{backgroundColor:'white',borderRadius:24,width:'94%',maxWidth:450,maxHeight:'86%',overflow:'hidden'},
  title:{fontSize:24,...face('Tight',800),color:C.ink,letterSpacing:-0.7},
  body:{...face('Inter',400),fontSize:16,lineHeight:23,color:C.ink},
  button:{fontSize:16,...face('Inter',700),padding:14,textAlign:'center',backgroundColor:C.gray,color:C.ink,borderRadius:14},
});
