import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { initialState, type State } from './model';

const KEY = 'afiligo.state.v1';

/** Shared creator + developer state. Both roles read the same record, as in the prototype. */
export const useStore = create<State>()(() => initialState());
export const st = () => useStore.getState();

let writing: ReturnType<typeof setTimeout> | undefined;
function persist() {
  clearTimeout(writing);
  writing = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(st())).catch(() => {}), 60);
}

/** Runs a mutation against a private copy, then publishes and saves it. */
export function update<T>(fn: (s: State) => T): T {
  const next = JSON.parse(JSON.stringify(st())) as State;
  const out = fn(next);
  useStore.setState(next, true);
  persist();
  return out;
}

export const patch = (p: Partial<State>) => {
  useStore.setState(p);
  persist();
};

export async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) useStore.setState({ ...initialState(), ...JSON.parse(raw) }, true);
  } catch {
    // A corrupt or unavailable store falls back to a fresh demo.
  }
}

export interface MediaItem { name: string; type: string; uri: string }

const ui = () => ({
  rank: 0, filter: 0, kind: 0, arch: 0, segment: 0, period: 0, txn: 0, kindDev: 0, person: 0,
  file: null as MediaItem | null, assetTitle: '', rights: true, media: [] as MediaItem[],
});
/** View state that lives for the session: filters, tabs, uploads. */
export const useUI = create(() => ui());
export const setUI = (p: Partial<ReturnType<typeof ui>>) => useUI.setState(p);

export function reset() {
  useStore.setState(initialState(), true);
  setUI(ui());
  persist();
}
