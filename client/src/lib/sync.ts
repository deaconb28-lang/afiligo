/** Optional account sync. Nothing leaves the device until someone signs in. The last device to save wins. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { revive } from './model';
import { persist, st, useStore } from './store';
import { supabase } from './supabase';

const DIRTY = 'afiligo.unsynced';
/** Set when someone turns demo sync on. The shared marketplace uses the same account without it. */
const ON = 'afiligo.sync';
export const useSync = create<{ email: string; failed: boolean }>(() => ({ email: '', failed: false }));

let user = '';
let applying = false;
let sending = false;
let timer: ReturnType<typeof setTimeout> | undefined;

async function push() {
  if (!supabase || !user) return;
  if (sending) return schedule();
  sending = true;
  const sent = st();
  try {
    const { error } = await supabase.from('app_state').upsert({ user_id: user, state: sent, updated_at: new Date().toISOString() });
    if (!error && st() === sent) await AsyncStorage.removeItem(DIRTY);
    useSync.setState({ failed: !!error });
  } finally {
    sending = false;
  }
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(push, 1200);
}

/** Loads the account's saved demo, or uploads this device's when the account has none. */
async function pull() {
  const { data, error } = await supabase!.from('app_state').select('state').eq('user_id', user).maybeSingle();
  useSync.setState({ failed: !!error });
  if (error) return;
  // An edit made while the request was in flight is newer than what came back.
  const saved = revive(data?.state);
  if (!saved || (await AsyncStorage.getItem(DIRTY))) return push();
  applying = true;
  useStore.setState(saved, true);
  applying = false;
  persist();
  await AsyncStorage.removeItem(DIRTY);
}

/** Call once, after the local state has loaded. */
export async function startSync() {
  if (!supabase) return;
  useStore.subscribe(() => {
    if (!user || applying) return;
    AsyncStorage.setItem(DIRTY, '1').catch(() => {});
    schedule();
  });
  const { data } = await supabase.auth.getSession();
  if (!data.session || !(await AsyncStorage.getItem(ON))) return;
  user = data.session.user.id;
  useSync.setState({ email: data.session.user.email ?? '' });
  await ((await AsyncStorage.getItem(DIRTY)) ? push() : pull());
}

/** Signs in or creates an account. Returns the message to show. */
export async function signIn(email: string, password: string, fresh: boolean): Promise<string> {
  if (!supabase) return 'Sync is not set up';
  const credentials = { email: email.trim(), password };
  const { data, error } = await (fresh ? supabase.auth.signUp(credentials) : supabase.auth.signInWithPassword(credentials));
  if (error) return error.message;
  if (!data.session) return 'Confirm the link in your email, then sign in';
  await AsyncStorage.setItem(ON, '1');
  user = data.session.user.id;
  useSync.setState({ email: data.session.user.email ?? '' });
  await pull();
  return useSync.getState().failed ? 'Signed in, but your demo could not sync' : 'Sync is on';
}

export async function stopSync() {
  user = '';
  clearTimeout(timer);
  useSync.setState({ email: '', failed: false });
  await AsyncStorage.multiRemove([DIRTY, ON]);
  await supabase?.auth.signOut({ scope: 'local' });
}
