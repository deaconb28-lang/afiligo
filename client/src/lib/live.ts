/**
 * Shared marketplace: real accounts, one set of records in Supabase. Separate from the on-device demo in store.ts.
 * The server applies every rule; this file only sends actions and keeps the latest view. Balances are test credits.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState, Platform } from 'react-native';
import { create } from 'zustand';

import { notify } from './overlay';
import { supabase } from './supabase';

export type SaleStatus = 'pending' | 'available' | 'disputed' | 'reversed';
export type AppliedStatus = 'pending' | 'approved' | 'declined';
export interface LiveCampaign {
  id: string; name: string; about: string; reward: number; window_days: number; hold_days: number; live: boolean;
  owner: string; invited: boolean; status: AppliedStatus | null; reason: string | null;
}
export interface LiveApp {
  id: string; name: string; about: string; url: string; reward: number; cap: number; spent: number; window_days: number; hold_days: number;
  live: boolean; invite_only: boolean; invites: string[];
  applications: { creator: string; handle: string; bio: string; channel: string; pitch: string; status: AppliedStatus; reason: string }[];
  links: { id: string; label: string; handle: string; clicks: number }[];
  sales: { id: string; handle: string; reward: number; fee: number; source: string; status: SaleStatus; sold_at: string }[];
}
export interface LiveView {
  me: { handle: string; bio: string; channel: string } | null;
  campaigns: LiveCampaign[];
  links: { id: string; code: string; app: string; name: string; label: string; clicks: number; sales: number }[];
  earnings: { id: string; name: string; label: string; reward: number; status: SaleStatus; due_at: string }[];
  pending: number;
  available: number;
  transfers: { id: string; amount: number; at: string }[];
  notices: { id: number; title: string; body: string; read: boolean }[];
  apps: LiveApp[];
}

/** `phase` is 'out' until someone signs in, then 'in' once their records arrive. */
export const useLive = create<{ phase: 'loading' | 'out' | 'in' | 'error'; email: string; view: LiveView | null; problem: string }>(() => ({
  phase: 'loading', email: '', view: null, problem: '',
}));

const explain = (e: { code?: string; message: string }) =>
  e.code === 'PGRST202' ? 'The shared marketplace is not set up yet.'
    // P0001 is a rule from our own functions, already written for people.
    : e.code === 'P0001' ? e.message : 'Could not reach the marketplace. Try again.';

let latest = 0;
async function call(action: string, data: object = {}): Promise<string> {
  if (!supabase) return 'Accounts are not set up';
  const turn = ++latest;
  const { data: view, error } = await supabase.rpc('market_act', { action, data });
  if (error) return explain(error);
  // A slow refresh must not replace the result of a newer action, or show after signing out.
  if (turn === latest) useLive.setState({ phase: 'in', view, problem: '' });
  return '';
}

/** Sends one action. Shows the server's reason and returns false when it refuses. */
export async function act(action: string, data: object = {}, done?: string) {
  const problem = await call(action, data).catch(() => 'Could not reach the marketplace. Try again.');
  if (problem || done) notify(problem || done!);
  return !problem;
}

export async function refresh() {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  if (!data.session) return useLive.setState({ phase: 'out', email: '', view: null, problem: '' });
  useLive.setState({ email: data.session.user.email ?? '' });
  const problem = await call('read').catch(() => 'Could not reach the marketplace. Try again.');
  // Keep showing the last good view through a dropped connection.
  if (problem && !useLive.getState().view) useLive.setState({ phase: 'error', problem });
}

/** Keeps the open screen current, so an approval on one account reaches the other within seconds. */
export function useLiveUpdates() {
  useFocusEffect(useCallback(() => {
    const check = () => {
      const seen = Platform.OS === 'web' ? document.visibilityState === 'visible' : AppState.currentState === 'active';
      if (seen) refresh().catch(() => {});
    };
    refresh().catch(() => {});
    const timer = setInterval(check, 10000);
    const sub = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []));
}

export async function enter(email: string, password: string, fresh: boolean) {
  if (!supabase) return notify('Accounts are not set up');
  const credentials = { email: email.trim(), password };
  if (!credentials.email.includes('@') || password.length < 8) return notify('Enter an email and a password of 8 or more characters');
  try {
    const { data, error } = await (fresh ? supabase.auth.signUp(credentials) : supabase.auth.signInWithPassword(credentials));
    if (error) return notify(error.message);
    if (!data.session) return notify('Confirm the link in your email, then sign in');
    await refresh();
  } catch {
    notify('Could not reach your account');
  }
}
export async function leave() {
  latest++;
  await supabase?.auth.signOut({ scope: 'local' });
  useLive.setState({ phase: 'out', email: '', view: null, problem: '' });
}

/** Marks one attempt, so a second tap or a retry is recognised as the same one. Not a secret. */
export const attempt = () =>
  'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));

const SITE = 'https://afiligo.vercel.app';
export const linkUrl = (code: string) => (Platform.OS === 'web' ? window.location.origin : SITE) + '/r/' + code;

/** Counts a visit and returns the app's address, or null when the link is off. */
export async function follow(code: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.rpc('market_click', { code });
  return typeof data === 'string' && data.startsWith('https://') ? data : null;
}
