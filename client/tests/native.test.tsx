/** Renders every route through React Native's own components and drives the approval flow without a browser. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import * as m from '@/lib/model';
import { screens } from '@/lib/nav';
import { closeDialog } from '@/lib/overlay';
import { st, useStore } from '@/lib/store';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@/lib/sync', () => ({ startSync: async () => {}, useSync: () => ({ email: '', failed: false }) }));
const mockView = {
  me: { handle: 'maya', bio: '', channel: 'TikTok' }, pending: 0, available: 1500, transfers: [], notices: [],
  campaigns: [{ id: 'a', name: 'Lumen', about: 'Light', reward: 1500, window_days: 30, hold_days: 30, live: true, owner: 'dev', invited: false, status: null, reason: null }],
  links: [], earnings: [{ id: 's', name: 'Lumen', label: 'Reel', reward: 1500, status: 'available', due_at: '2026-01-01T00:00:00Z' }],
  apps: [{ id: 'b', name: 'Harbor', about: '', url: 'https://a.example', reward: 1500, cap: 50000, spent: 0, window_days: 30, hold_days: 30, live: true, invite_only: false,
    invites: [], applications: [{ creator: 'c', handle: 'eve', bio: '', channel: 'TikTok', pitch: 'A reel', status: 'pending', reason: '' }], links: [], sales: [] }],
};
jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { user: { email: 'a@b.test' } } } }) }, rpc: async () => ({ data: mockView, error: null }) },
}));
jest.mock('@/lib/sound', () => ({ chime: jest.fn() }));
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: 'VideoView' }));

const press = async (name: string) => {
  const found = screen.getAllByRole(/button|tab|link/ as never, { name });
  await act(async () => { fireEvent.press(found[found.length - 1]); });
};

beforeEach(async () => {
  useStore.setState(m.initialState(), true);
  await AsyncStorage.clear();
});

test('every screen renders natively', async () => {
  useStore.setState((s) => ({ ...s, connected: true, applications: { ...s.applications, 0: { status: 'Approved' } } }));
  for (const [name, href] of screens()) {
    const view = await renderRouter('./src/app', { initialUrl: href });
    await act(async () => {});
    expect([name, screen.getAllByTestId('board').length > 0]).toEqual([name, true]);
    await view.unmount();
  }
}, 60000);

test('the app opens on role choice, and approval unlocks a link', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await act(async () => {});
  expect(screen.queryByText('Explore demo')).toBeNull();
  await press('Creator');
  for (const name of ['Continue with Apple', 'Continue', 'Instagram', 'Continue to Instagram', 'Allow demo connection',
    'Explore campaigns', 'Rocco', 'Apply to promote', 'Submit application']) await press(name);
  expect(st().applications[0].status).toBe('Pending');
  await act(async () => {
    closeDialog();
    useStore.setState((s) => {
      const d = structuredClone(s);
      m.decide(d, 0, true, 'Welcome');
      return d;
    });
  });
  await press('Rocco');
  await press('Get my link');
  await press('Create link');
  expect(m.activeLink(st(), 0)?.id).toBe('rocco-1');
  expect(screen.getByText('afiligo.to/maya/rocco-1')).toBeTruthy();
}, 60000);

test.each([['/live', '@maya'], ['/live/creator', 'Lumen'], ['/live/developer', 'Harbor']])('shared marketplace %s renders natively', async (initialUrl, text) => {
  const view = await renderRouter('./src/app', { initialUrl });
  await act(async () => {});
  expect(screen.getAllByText(text).length).toBeGreaterThan(0);
  await view.unmount();
});

test('a returning person resumes their workspace', async () => {
  await AsyncStorage.setItem('afiligo.state.v2', JSON.stringify({ ...m.initialState(), role: 'creator', connected: true }));
  const { getPathname } = await renderRouter('./src/app', { initialUrl: '/' });
  await act(async () => {});
  expect(getPathname()).toBe('/creator/discover');
});

test('Pro lets a developer activate, invite and downgrade without a second introductory offer', async () => {
  await renderRouter('./src/app', { initialUrl: '/developer/plans' });
  await act(async () => {});
  await press('Try Pro in demo');
  await press('Activate demo');
  expect(st().plan).toBe('Pro');
  await press('Invite');
  expect(st().proInvited).toHaveLength(1);
  await press('Return to free');
  await press('Return to free');
  expect(st().plan).toBe('Free');
  expect(st().proUsed).toBe(true);
});
