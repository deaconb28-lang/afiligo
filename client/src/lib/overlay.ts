import type { ReactNode } from 'react';
import { create } from 'zustand';

export type Tone = 'lime' | 'black' | '';
export interface InputRef { value: string }
export type InputKind = 'text' | 'area' | 'number' | 'email' | 'password';
export type Item =
  | { t: 'btn'; label: string; run: () => void; tone: Tone; keep?: boolean }
  | { t: 'row'; label: string; value: string }
  | { t: 'input'; label: string; ref: InputRef; kind: InputKind }
  | { t: 'note'; text: string }
  | { t: 'node'; node: ReactNode };
export interface Dialog { id: number; title: string; sub: string; items: Item[] }

interface Overlay {
  dialog: Dialog | null;
  toast: string;
  burst: { id: number; count: number; dialog: boolean } | null;
}
export const useOverlay = create<Overlay>(() => ({ dialog: null, toast: '', burst: null }));

let seq = 0;
export const closeDialog = () => useOverlay.setState({ dialog: null });

/** Collects dialog content in reading order, so call sites stay close to the prototype. */
class Panel {
  items: Item[] = [];
  btn(label: string, run: () => void = () => {}, tone: Tone = '') {
    this.items.push({ t: 'btn', label, run, tone });
  }
  row(label: string, value: string | number) {
    this.items.push({ t: 'row', label, value: String(value) });
  }
  input(label: string, value = '', kind: InputKind = 'text'): InputRef {
    const ref = { value };
    this.items.push({ t: 'input', label, ref, kind });
    return ref;
  }
  note(text: string) {
    this.items.push({ t: 'note', text });
  }
  node(node: ReactNode) {
    this.items.push({ t: 'node', node });
  }
}
export function openP(title: string, sub = '', build?: (p: Panel) => void) {
  const p = new Panel();
  build?.(p);
  useOverlay.setState({ dialog: { id: ++seq, title, sub, items: p.items } });
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function notify(toast: string) {
  clearTimeout(timer);
  useOverlay.setState({ toast });
  timer = setTimeout(() => useOverlay.setState({ toast: '' }), 2900);
}

export function burst(count = 26) {
  useOverlay.setState((s) => ({ burst: { id: ++seq, count, dialog: !!s.dialog } }));
}
