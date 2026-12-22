import { Canvas, Circle, Line, vec } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useDerivedValue, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { C } from './theme';
import { usePulse } from './pro-pulse';

// Revenue and spend share a scale. The vertical gap at the right is the return.
export function ProChart({ revenue, cost, plan }: { revenue:number; cost:number; plan:number }) {
  const [width, measure] = useState(0);
  const pulse = usePulse();
  const quiet = useReducedMotion();
  const top = useSharedValue(110), bottom = useSharedValue(110), start = useSharedValue(110);
  useEffect(() => {
    const y = (n:number) => 110 - n * 94 / Math.max(revenue,cost,1);
    top.set(withTiming(y(revenue),{duration:quiet?0:390}));
    bottom.set(withTiming(y(cost),{duration:quiet?0:390}));
    start.set(withTiming(y(plan),{duration:quiet?0:390}));
  },[revenue,cost,plan,top,bottom,start,quiet]);
  const x = Math.max(15,width-15);
  const endpoint = useDerivedValue(()=>({x,y:top.value}));
  const costEnd = useDerivedValue(()=>({x,y:bottom.value}));
  const costStart = useDerivedValue(()=>({x:15,y:start.value}));
  const radius = useDerivedValue(()=>8+6*pulse.value);
  return <View style={{height:124,width:'100%'}} onLayout={e=>measure(e.nativeEvent.layout.width)}>
    <Canvas style={{flex:1}}>
    {[16,47,78,110].map(y=><Line key={y} p1={vec(15,y)} p2={vec(x,y)} color="#383a3d" strokeWidth={1}/>)}
    <Line p1={costStart} p2={costEnd} color="#b2a0ff" strokeWidth={3}/>
    <Line p1={vec(15,110)} p2={endpoint} color={C.green} strokeWidth={3}/>
    <Circle cx={x} cy={bottom} r={4} color="#b2a0ff"/>
    <Circle cx={x} cy={top} r={radius} color={C.green} opacity={0.22}/>
    <Circle cx={x} cy={top} r={5} color={C.green}/>
    </Canvas>
  </View>;
}
