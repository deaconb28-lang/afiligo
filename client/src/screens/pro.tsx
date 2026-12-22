import { rangeKeys } from '@/ui/range';
import { Linking, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useEffect, useRef, useState } from 'react';
import Animated, { FadeInDown, LinearTransition, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { confirmP, logRequest } from '@/lib/actions';
import { cash, CHANNELS } from '@/lib/model';
import { to } from '@/lib/nav';
import { burst, notify } from '@/lib/overlay';
import { rank, forecast } from '@/lib/pro-core';
import { patch, useStore } from '@/lib/store';
import { Desk, Head, TwoCol, useDeskLayout } from '@/ui/desk';
import { Field, Select } from '@/ui/fields';
import { Badge, Between, Box, Chip, Cta, Edge, GreenBox, H2, Kicker, Line, Pic, Row, Sub, T, s as kit } from '@/ui/kit';
import { Arrive, Progress } from '@/ui/motion';
import { ProChart } from '@/ui/pro-chart';
import { usePulse } from '@/ui/pro-pulse';
import { C } from '@/ui/theme';

function Amount({value}:{value:number}) {
  const quiet=useReducedMotion();
  const ref=useRef(0);
  const [display,set]=useState(0);
  useEffect(()=>{
    if(quiet)return;
    const from=ref.current, start=performance.now();
    let frame=0;
    function roll(){
      const p=Math.min(1,(performance.now()-start)/320);
      ref.current=Math.round(from+(value-from)*(1-(1-p)**3));
      set(ref.current);
      if(p<1)frame=requestAnimationFrame(roll);
    }
    roll();return ()=>cancelAnimationFrame(frame);
  },[value,quiet]);
  return <T size={48} w={800} em={-.05} tabular color={value<0?'#ffa89a':C.green} accessibilityLabel={cash(value)}>{cash(quiet?value:display)}</T>;
}
function Dial({title,n,set}:{title:string;n:number;set:(v:number)=>void}){
  return <Box gap={4}><Between><T>{title}</T><T w={800} tabular>{n}</T></Between>
    <View {...rangeKeys(title,n,set,0,10)}><Slider accessibilityLabel={title} value={n} onValueChange={v=>set(Math.round(v))} minimumValue={0} maximumValue={10} step={1} thumbTintColor={C.ink} minimumTrackTintColor="#85b328" maximumTrackTintColor={C.line}/></View>
  </Box>;
}
export function Plans(){
  const {narrow}=useDeskLayout();
  const s=useStore(), pro=s.plan==='Pro';
  const quiet=useReducedMotion(), pulse=usePulse();
  const drift=useAnimatedStyle(()=>({transform:[{translateY:-6*pulse.value},{rotate:(pulse.value*7-3)+'deg'}]}));
  const [first,period]=useState(!s.proUsed);
  const [active,setActive]=useState(5),[sales,setSales]=useState(2);
  const [price,setPrice]=useState('59.99');
  const [brief,setBrief]=useState(s.proBrief||s.config.audience);
  const [channel,setChannel]=useState(s.proChannel||'Any');
  const selected=s.proInvited||[];
  const profit=forecast({active,sales,first,price:Math.max(0,Math.round((Number(price)||0)*100)),reward:s.config.fee});
  const results=rank(brief,channel);
  const matches=[...results.filter(m=>selected.includes(m.id)),...results.filter(m=>!selected.includes(m.id))].slice(0,10);
  const pilot=process.env.EXPO_PUBLIC_PILOT_URL;
  const toggle=()=>confirmP(pro?'Return to free?':'Activate AfiliGo Pro?',pro?'Your invitations stay in the demo.':'Demo only. '+(s.proUsed?'$149 monthly.':'$99 for your first month, then $149 monthly.')+' Commissions and fees are separate.',pro?'Return to free':'Activate demo',()=>{
    period(!s.proUsed); patch({plan:pro?'Free':'Pro',proUsed:true});
    if(!pro&&!quiet)burst(32);
    notify(pro?'Free plan selected':'Pro unlocked · Demo only');
  });
  return <Desk>
    <Head title="AfiliGo Pro"><Badge>{pro?'Pro · Demo':'Free plan'}</Badge></Head>
    <Arrive><GreenBox wave={!narrow}><Box gap={12}>
      <Between><Kicker>Developer membership</Kicker><Animated.View style={drift}><Pic n="trophy3d" plain size={72}/></Animated.View></Between>
      <T size={narrow?34:44} w={850} em={-.045}>10 affiliate matches a month</T>
      <T style={{maxWidth:narrow?'100%':'64%'}}>{s.proUsed?'$149 per month':'$99 for month one, then $149 per month'}. Pick your audience. Review the matches. Invite the people you want.</T>
      <Row style={kit.wrap}><Cta tone="black" onPress={toggle}>{pro?'Return to free':'Try Pro in demo'}</Cta>
        {pilot && <Chip onPress={()=>Linking.openURL(pilot)}>Open Rocco pilot</Chip>}
      </Row>
    </Box></GreenBox></Arrive>
    <TwoCol grow={false} a={<Edge gap={15}>
      <H2>Estimate monthly returns</H2>
      <Row style={kit.wrap}><Chip on={first} onPress={()=>period(true)}>First month · $99</Chip><Chip on={!first} onPress={()=>period(false)}>Ongoing · $149</Chip></Row>
      <Field number label="Revenue per sale ($)" value={price} onChange={v=>{if(/^\d{0,5}(\.\d{0,2})?$/.test(v))setPrice(v)}}/>
      <Dial title="Affiliates posting" n={active} set={setActive}/>
      <Dial title="Sales per active affiliate" n={sales} set={setSales}/>
      <Sub>Each sale costs {cash(s.config.fee)} in commission plus {cash(profit.fee)} in marketplace fees.</Sub>
    </Edge>} b={<Edge style={{backgroundColor:C.ink,borderColor:C.ink}} gap={10}>
      <T color="white" w={700}>Estimated return after campaign costs</T>
      <Amount value={profit.net}/>
      <T color="white">{profit.roi}% ROI · {profit.breakEven===null?'No break-even at this price':profit.breakEven+' sales to break even'}</T>
      <ProChart revenue={profit.revenue} cost={profit.cost} plan={profit.plan}/>
      <Between><T color="#ccc">0 sales</T><T color="#ccc">{profit.count} sales</T></Between>
      <Between><T color={C.green}>Revenue</T><T color="white">{cash(profit.revenue)}</T></Between>
      <Between><T color="#b2a0ff">Costs incl. {cash(profit.plan)} Pro</T><T color="white">{cash(profit.cost)}</T></Between>
      <T color="#ccc" size={17}>Illustrative only. Excludes refunds, store fees, taxes and operating costs.</T>
    </Edge>}/>
    <H2>Find your affiliates</H2>
    <Sub>AfiliGo ranks sample profiles by topic overlap and channel. Matches are introductions. Posting and sales depend on the creator.</Sub>
    <TwoCol grow={false} a={<Field label="Who uses your app?" value={brief} onChange={v=>setBrief(v.slice(0,160))}/>} b={<Select label="Preferred channel" options={['Any',...CHANNELS]} value={channel} onChange={setChannel}/>}/>
    <Between style={kit.wrap}><Chip on onPress={()=>{patch({proBrief:brief,proChannel:channel});notify('Matching preferences saved')}}>Save preferences</Chip><T w={700}>{selected.length} / 10 invited</T></Between>
    <Progress value={selected.length*10}/>
    {matches.slice(0,pro?10:3).map((m,i)=>{
      const sent=selected.includes(m.id);
      return <Animated.View key={m.id} entering={quiet?undefined:FadeInDown.delay(i*45).duration(320)} layout={quiet?undefined:LinearTransition.springify().damping(19)}>
        <Edge><Between style={kit.wrap}>
          <Row style={{flex:1,minWidth:220}}>{m.id<4?<Pic n={('person'+m.id) as 'person0'} size={62} circle/>:<Badge>{m.name.split(' ').map(x=>x[0]).join('')}</Badge>}
            <Line title={m.name} sub={m.bio+' · '+m.channel}/></Row>
          {sent?<Badge>Invited ✓</Badge>:<Chip on onPress={()=>{
            if(!pro)return toggle();
            patch({proInvited:[...selected,m.id],proBrief:brief,proChannel:channel});
            notify('Demo invitation saved for '+m.name);
          }}>{pro?'Invite':'Unlock'}</Chip>}
        </Between><Sub>Why this match · {m.why}</Sub></Edge>
      </Animated.View>;
    })}
    {!pro&&<Cta tone="black" onPress={toggle}>Unlock all 10 matches</Cta>}
    <Edge><H2>Compare costs per sale</H2>
      <Between><Sub>Direct · 5% fee</Sub><T w={700}>{cash(s.config.fee+Math.round(s.config.fee*.05))}</T></Between>
      <Between><Sub>Marketplace · 20% fee</Sub><T w={700}>{cash(s.config.fee+profit.fee)}</T></Between>
      <Chip onPress={()=>logRequest('Describe your campaign',s.config.audience,'Request saved in demo')}>Request a demo quote</Chip>
    </Edge>
    <Edge><H2>Free plan</H2><Sub>Invite your own creators for 5% of the reward. Marketplace referrals cost 20% of the reward on either plan.</Sub>
      <Cta tone="outline" onPress={()=>to('/developer/creators/find')}>Invite partners</Cta></Edge>
  </Desk>;
}
