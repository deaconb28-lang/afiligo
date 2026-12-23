// Browser renderer. Metro resolves the Skia implementation on iOS and Android.
import Svg, { Line, Circle } from 'react-native-svg';
import { C } from './theme';
import { Arrive } from './motion';
export function ProChart({revenue,cost,plan}:{revenue:number;cost:number;plan:number}) {
  const y=(n:number)=>110-n*94/Math.max(revenue,cost,1);
  return <Arrive><Svg width="100%" height={124} viewBox="0 0 400 124" preserveAspectRatio="none">
    {[16,47,78,110].map(v=><Line key={v} x1={15} x2={385} y1={v} y2={v} stroke="#383a3d"/>)}
    <Line x1={15} x2={385} y1={y(plan)} y2={y(cost)} stroke="#b2a0ff" strokeWidth={3}/>
    <Line x1={15} x2={385} y1={110} y2={y(revenue)} stroke={C.green} strokeWidth={3}/>
    <Circle cx={385} cy={y(cost)} r={4} fill="#b2a0ff"/>
    <Circle cx={385} cy={y(revenue)} r={10} opacity={.25} fill={C.green}/>
    <Circle cx={385} cy={y(revenue)} r={5} fill={C.green}/>
  </Svg></Arrive>;
}
