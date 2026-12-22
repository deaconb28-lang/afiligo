import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, View } from 'react-native';

import { playDemo, preview, publishAsset } from '@/lib/actions';
import { saveAsset } from '@/lib/files';
import { appHref, to } from '@/lib/nav';
import { setUI, useUI } from '@/lib/store';
import { Desk, Head, TwoCol, useDeskLayout } from '@/ui/desk';
import { Check, Field, matches, Search, Select } from '@/ui/fields';
import images, { type ImageKey } from '@/ui/images';
import { B, Box, Chips, Cta, Edge, H2, Ic, Pic, Press, Row, s as kit, T } from '@/ui/kit';
import { C } from '@/ui/theme';

const ASSETS = ['First money lesson', 'Parent demo', 'Rocco mascot', 'Save or spend', 'Product tour', 'Family money habits'];
const KIND = [1, 1, 2, 2, 1, 3];

async function pick() {
  const r = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'video/*'], copyToCacheDirectory: true });
  if (r.canceled) return;
  const f = r.assets[0];
  setUI({ file: { name: f.name, type: f.mimeType ?? '', uri: f.uri }, assetTitle: f.name });
}

/** File picker everywhere, plus drag and drop in the browser. */
function DropZone() {
  const file = useUI((u) => u.file);
  const zone = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = zone.current as unknown as HTMLElement | null;
    if (!el) return;
    const over = (e: DragEvent) => e.preventDefault();
    const drop = (e: DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer?.files[0];
      if (f) setUI({ file: { name: f.name, type: f.type, uri: URL.createObjectURL(f) }, assetTitle: f.name });
    };
    el.addEventListener('dragover', over);
    el.addEventListener('drop', drop);
    return () => {
      el.removeEventListener('dragover', over);
      el.removeEventListener('drop', drop);
    };
  }, []);
  return (
    <View ref={zone}>
      <Press label="Drop files here or click to upload" onPress={pick}
        style={{ height: 222, borderWidth: 2, borderStyle: 'dashed', borderColor: '#aeb1bd', borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12 }}>
        <Ic n="upload" z={40} />
        <T center numberOfLines={3}>{file?.name || 'Drop files here or click to upload'}</T>
      </Press>
    </View>
  );
}

function Tile({ title, onPress, children }: { title: string; onPress: () => void; children: ReactNode }) {
  return (
    <Press label={title} onPress={onPress} hoverLift style={{ flex: 1, height: 320, borderRadius: 18, borderWidth: 1, borderColor: '#ddd', overflow: 'hidden', backgroundColor: '#fff', justifyContent: 'center' }}>
      <Box style={{ height: 247, backgroundColor: C.gray, alignItems: 'center', justifyContent: 'center' }}>{children}</Box>
      <B size={23} numberOfLines={1} style={{ margin: 14 }}>{title}</B>
    </Press>
  );
}

export function CreativeLibrary() {
  const { kindDev, media, assetTitle, rights } = useUI();
  const { narrow } = useDeskLayout();
  const [q, setQ] = useState('');
  const fill = { width: '100%', height: '100%' } as const;
  const tiles = [
    ...media.filter((x) => (!kindDev || kindDev === (x.type.startsWith('video') ? 1 : 2)) && matches(q, x.name)).map((x) => (
      <Tile key={x.uri} title={x.name} onPress={() => preview(x)}>
        {x.type.startsWith('image') ? <Image source={{ uri: x.uri }} contentFit="cover" style={fill} /> : <Ic n="video" z={44} />}
      </Tile>
    )),
    ...ASSETS.map((v, i) => i).filter((i) => (!kindDev || KIND[i] === kindDev) && matches(q, ASSETS[i])).map((i) => {
      const key: ImageKey = i === 5 ? 'script' : (`photo${i}` as ImageKey);
      return (
        <Tile key={i} title={ASSETS[i]} onPress={() => (i === 5 ? to(appHref(0, 'caption')) : KIND[i] === 2 ? saveAsset(ASSETS[i] + '.webp', images[key], 'image/webp') : playDemo(i))}>
          <Pic n={key} style={fill} />
        </Tile>
      );
    }),
  ];
  const per = narrow ? 2 : 3;
  const rows = Array.from({ length: Math.ceil(tiles.length / per) }, (_, r) => tiles.slice(r * per, r * per + per));
  return (
    <Desk>
      <Head title="Creative library"><Cta tone="black" icon="upload" onPress={pick}>Upload assets</Cta></Head>
      <Row style={narrow ? kit.wrap : undefined}>
        <Box style={{ width: narrow ? '100%' : 345 }}><Search placeholder="Search assets" value={q} onChange={setQ} /></Box>
        <Chips items={['All assets', 'Videos', 'Images', 'Scripts']} sel={kindDev} onSelect={(i) => setUI({ kindDev: i })} />
      </Row>
      <TwoCol ratio={[2.6, 1]}
        a={
          <Box gap={14}>
            {rows.map((r, i) => <Row key={i}>{r}{Array.from({ length: per - r.length }, (_, j) => <View key={j} style={kit.grow} />)}</Row>)}
            {!tiles.length && <T>No matching assets.</T>}
          </Box>
        }
        b={
          <Edge>
            <H2>Add asset</H2>
            <DropZone />
            <Field gap={10} lh={1.12} label="Title" value={assetTitle} onChange={(v) => setUI({ assetTitle: v })} />
            <Select gap={10} lh={1.12} label="Campaign" value="Annual subscriptions" options={['Annual subscriptions']} onChange={() => {}} />
            <Press role="checkbox" checked={rights} label="I own the rights to this asset" w={500} onPress={() => setUI({ rights: !rights })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Check on={rights} /><T style={kit.grow}>I own the rights to this asset</T>
            </Press>
            <Cta onPress={publishAsset}>Publish to creators</Cta>
          </Edge>
        } />
    </Desk>
  );
}
