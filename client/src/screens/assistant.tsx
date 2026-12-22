import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { agentStep, chat, choose, copy, launch, sale, toggleLive } from '@/lib/actions';
import { book, isSample, defaults, money, NAMES, overview } from '@/lib/model';
import { to } from '@/lib/nav';
import { notify } from '@/lib/overlay';
import { patch, useStore } from '@/lib/store';
import { Wordmark } from '@/ui/brand';
import { Desk, DeskFrame, Head, Pair, Table, TwoCol, useDeskLayout } from '@/ui/desk';
import { Check, Input } from '@/ui/fields';
import { B, Badge, Between, Box, Chip, Cta, Edge, Flex, H1, H2, Ic, IconBtn, Inherit, Note, Pic, Press, Row, s as kit, Sub, T, type IconName } from '@/ui/kit';
import { Progress } from '@/ui/motion';
import { C } from '@/ui/theme';

const SERVER = 'https://mcp.afiligo.example/mcp';

export function ConnectAssistant() {
  const s = useStore();
  const { narrow } = useDeskLayout();
  return (
    <Desk>
      <Between><Chip on onPress={() => to('/developer/ai')}>Agent setup</Chip><Chip onPress={() => to('/developer/ai')}>API sandbox</Chip></Between>
      <Sub>Settings › Integrations</Sub>
      <H1>Connect your AI assistant</H1>
      <Row>
        {(['Claude', 'ChatGPT'] as const).map((v, i) => {
          const on = s.ai === v;
          return (
            <Press key={v} label={v} selected={on} onPress={() => patch({ ai: v })} size={narrow ? 30 : 65}
              style={{ flex: 1, height: narrow ? 110 : 180, flexDirection: 'row', gap: 14, alignItems: 'center', justifyContent: 'center', borderWidth: on ? 4 : 1.4, borderColor: on ? C.green : '#d5d8df' }}>
              <Pic n={i ? 'gpt' : 'claude'} fit="contain" style={narrow ? { width: 50, height: 48 } : { width: 110, height: 104 }} /><T>{v}</T>
            </Press>
          );
        })}
      </Row>
      <Edge>
        <H2>{'Connect ' + s.ai}</H2>
        <B>Server URL</B>
        <Press tone="gray" label="Copy server URL" onPress={() => copy(SERVER)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16 }}><T style={kit.grow} numberOfLines={1}>{SERVER}</T><Ic n="copy" /></Press>
        <Sub>Sample connector URL · Offline demo</Sub>
        <Pair t="Workspace"><Chip onPress={() => to('/developer/connect')}>Rocco</Chip></Pair>
        {([['read', 'Read campaign data'], ['write', 'Create drafts']] as const).map(([key, t]) => (
          <Press key={key} role="checkbox" checked={s[key]} label={t} onPress={() => patch({ [key]: !s[key] })} style={{ flexDirection: 'row', alignItems: 'center', gap: 20.4, height: 34 }}><Check on={s[key]} /><T>{t}</T></Press>
        ))}
        <Row><Ic n="lock-keyhole" /><T style={kit.grow}>Launch or change spend</T><Badge>Requires approval</Badge></Row>
        <Cta label="Connect" onPress={() => {
          patch({ assistant: true });
          to(s.ai === 'Claude' ? '/developer/assistant/claude' : '/developer/assistant/chatgpt');
        }}>{'Continue to ' + s.ai}</Cta>
      </Edge>
    </Desk>
  );
}

const STEPS = ['Inspect subscription products', 'Prepare SDK integration', 'Run sandbox attribution', 'Import creative assets', 'Build campaign terms', 'Recommend creators', 'Approve launch'];
export function AgentPage() {
  const { agent, logs } = useStore();
  return (
    <Desk>
      <Head title="AI & API"><Chip onPress={() => to('/developer/assistant')}>Connect assistant</Chip></Head>
      <TwoCol
        a={
          <Edge>
            <H2>Launch from your assistant</H2>
            {STEPS.map((t, i) => (
              <Press key={t} label={t} tone={agent === i ? 'soft' : 'gray'} onPress={() => agentStep(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16 }}>
                <Ic n={i < agent ? 'circle-check' : i === agent ? 'play' : 'lock-keyhole'} /><T style={kit.grow}>{t}</T><Ic n="chevron-right" z={24} />
              </Press>
            ))}
          </Edge>
        }
        b={
          <Edge>
            <H2>Developer sandbox</H2>
            <Sub>Local simulation · No credentials needed</Sub>
            <Note><T>POST /v1/events</T></Note>
            <Cta tone="outline" onPress={sale}>Simulate purchase event</Cta>
            <Cta tone="outline" onPress={() => copy(JSON.stringify({ app: 'Rocco', event: 'subscription_started', referral: 'maya', mode: 'sandbox' }))}>Copy integration example</Cta>
            <H2>Activity log</H2>
            {logs.slice(0, 4).map((v, i) => <Sub key={i}>{v}</Sub>)}
            <Row><Chip onPress={() => to('/developer/assistant/claude')}>Claude</Chip><Chip onPress={() => to('/developer/assistant/chatgpt')}>ChatGPT</Chip></Row>
          </Edge>
        } />
    </Desk>
  );
}

function Rail({ claude, close }: { claude: boolean; close?: () => void }) {
  const name = claude ? 'Claude' : 'ChatGPT';
  const item = { flexDirection: 'row', alignItems: 'center', gap: 21, paddingVertical: 12, paddingHorizontal: 17 } as const;
  const run = (fn: () => void) => () => {
    close?.();
    fn();
  };
  const rows: [IconName, string, () => void][] = [
    ['square-pen', 'New chat', () => chat()],
    ['search', 'Search', () => choose('Conversations', ['Claude', 'ChatGPT'], (_, i) => to(i ? '/developer/assistant/chatgpt' : '/developer/assistant/claude'))],
    ['folder', 'Projects', () => to('/developer/overview')],
  ];
  return (
    <>
      <Press label={name + ' connection'} onPress={run(() => to('/developer/assistant'))} style={item}><Pic n={claude ? 'claude' : 'gpt'} size={53} plain /><H2 numberOfLines={1}>{name}</H2></Press>
      {rows.map(([icon, t, fn]) => <Press key={t} label={t} onPress={run(fn)} size={23} style={[item, { marginTop: 3 }]}><Ic n={icon} /><T>{t}</T></Press>)}
      <T style={{ marginTop: 31, marginBottom: 3 }}>Recents</T>
      <Press tone="gray" label="Recent conversation" onPress={run(() => to('/developer/campaigns'))} size={23} style={item}><T numberOfLines={1}>{'Rocco ' + (claude ? 'launch' : 'campaign')}</T></Press>
    </>
  );
}

const SAMPLE = [[NAMES[0], 12, '$180'], [NAMES[1], 8, '$120'], [NAMES[3], 4, '$60']];
export function Assistant({ claude }: { claude: boolean }) {
  const s = useStore();
  const { narrow } = useDeskLayout();
  const [q, setQ] = useState('');
  const [turn, setTurn] = useState(0);
  // An untouched demo shows the sample conversation; otherwise the card reports live campaign figures.
  const b = book(s);
  const sample = isSample(s) && b.sales === 56 && s.cap === 450000;
  const [cap, spent, n, fee] = sample ? [50000, 43200, 24, 1500] : [s.cap, b.spent, b.sales, s.config.fee];
  const room = Math.max(0, Math.floor((cap - spent) / (fee * 1.2)));
  const topic = 'Rocco ' + (claude ? 'launch' : 'campaign');
  const terms = { ...defaults(), fee: 1500, cap: 50000 };
  const send = () => {
    chat(q);
    setQ('');
    setTurn(turn + 1);
  };
  const size = claude ? 30 : 27;
  return (
    <DeskFrame railTint="#faf9f6" rail={(close) => <Rail claude={claude} close={close} />}>
      <KeyboardAvoidingView style={[kit.grow, { backgroundColor: claude ? '#fcf9f5' : '#fff' }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Inherit family={claude ? 'Serif' : 'Inter'} size={narrow ? 22 : size} ls={0} lh={claude ? 1.134 : 1.222}>
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <Box gap={22} style={{ flexGrow: 1, paddingVertical: 35, paddingHorizontal: narrow ? 20 : 64 }}>
              <Between><B>{topic}</B><IconBtn n="settings" label="Connection" onPress={() => to('/developer/assistant')} /></Between>
              <Box style={{ alignSelf: 'flex-end', backgroundColor: '#00000009', paddingVertical: 20, paddingHorizontal: 30, borderRadius: 30 }}>
                <T>{claude ? 'Launch Rocco with a $500 cap. Pay $15 per annual subscriber.' : 'How is Rocco doing? Should I raise the cap?'}</T>
              </Box>
              <T>{claude ? 'I drafted the campaign. Your budget covers 27 subscriptions.' : s.read ? `You have room for ${room} more subscribers. I’d check refunds before raising the cap.` : 'Campaign access is disabled.'}</T>
              <Edge gap={13} pad={20} style={{ maxWidth: 863, borderRadius: 23 }}>
                <Between><Wordmark width={145} /><Badge>{claude ? 'Draft' : s.live ? '● Live' : 'Paused'}</Badge></Between>
                <Row><Pic n="Rocco" size={79} /><H2>Rocco Annual</H2></Row>
                {claude ? (
                  <>
                    {[['Creator commission', '$15'], ['AfiliGo fee', '$3'], ['Cost per subscriber', '$18'], ['Spend cap', '$500']].map(([t, v]) => <Pair key={t} t={t}>{v}</Pair>)}
                    <Note soft><T>27 × $18 = $486 · $14 unspent</T></Note>
                    <Row>
                      <Cta tone="black" style={kit.grow} onPress={() => {
                        patch({ draft: terms });
                        to('/developer/campaigns/new');
                      }}>Edit draft</Cta>
                      <Cta style={kit.grow} onPress={() => (s.write ? launch(terms) : notify('Enable draft access'))}>Approve & launch</Cta>
                    </Row>
                  </>
                ) : s.read ? (
                  <>
                    <Between>{[[String(n), 'sales'], [money(spent), 'spent'], [money(fee * 1.2), 'per sale']].map(([v, t]) => <Box key={t}><H2>{v}</H2><Sub>{t}</Sub></Box>)}</Between>
                    <Progress value={(100 * spent) / cap} />
                    <Sub>{money(cap - spent) + ' left of ' + money(cap)}</Sub>
                    <Table cols={['Creator', 'Sales', 'Commission']} widths={[340, 164, 318]} rowHeight={45}
                      rows={sample ? SAMPLE : overview(s, 0).creators.map((c) => [c.name, c.sales, money(c.commission)])} />
                    <Row>
                      <Cta tone="outline" style={kit.grow} onPress={toggleLive}>{s.live ? 'Pause campaign' : 'Resume campaign'}</Cta>
                      <Cta style={kit.grow} onPress={() => to('/developer/settings')}>Review budget</Cta>
                    </Row>
                  </>
                ) : <Cta onPress={() => to('/developer/assistant')}>Settings</Cta>}
              </Edge>
              <Flex />
              <Row style={{ maxWidth: 863, borderWidth: 1, borderColor: C.field, borderRadius: 23, backgroundColor: '#fff', paddingVertical: 9, paddingHorizontal: 16 }}>
                <Box grow>
                  <Input key={turn} accessibilityLabel="Ask AfiliGo" placeholder="Ask about sales, creators or budget…" value={q} onChange={setQ} padV={claude ? 12 : 12.5} lh={claude ? 1.134 : 1.222} onSubmitEditing={send} returnKeyType="send" style={{ borderWidth: 0 }} />
                </Box>
                <IconBtn n="arrow-up" label="Send" tone="black" onPress={send} />
              </Row>
            </Box>
          </ScrollView>
        </Inherit>
      </KeyboardAvoidingView>
    </DeskFrame>
  );
}
