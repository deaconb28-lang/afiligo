import { router, type Href } from 'expo-router';

import { pendingApps, slug } from './model';
import { st } from './store';

export const to = (href: string) => router.push(href as Href);
export const back = () => (router.canGoBack() ? router.back() : router.replace('/demo' as Href));

export const appHref = (i: number, page: '' | 'trust' | 'link' | 'assets' | 'caption' = '') =>
  `/creator/app/${slug(i)}${page && '/' + page}`;
export const creatorEntry = () => (st().connected ? '/creator/discover' : '/creator/welcome');
export const developerEntry = () =>
  pendingApps(st()).length ? '/developer/applications' : st().verified || st().launched ? '/developer/overview' : '/developer/connect';

/** Every screen, in walkthrough order. Drives the Screens menu, arrow keys and transition direction. */
export function screens(): [string, string][] {
  const link = st().links.find((l) => !l.archived)?.id ?? 'form';
  return [
    ['Choose role', '/demo'],
    ['Welcome', '/creator/welcome'],
    ['Interests', '/creator/interests'],
    ['Connect a profile', '/creator/connect'],
    ['Permissions', '/creator/permissions'],
    ['Profile connected', '/creator/connected'],
    ['Discover', '/creator/discover'],
    ['Campaign details', '/creator/app/rocco'],
    ['App reputation', '/creator/app/rocco/trust'],
    ['My campaigns', '/creator/campaigns'],
    ['Create link', '/creator/app/rocco/link'],
    ['Share link', `/creator/links/${link}/ready`],
    ['My links', '/creator/links'],
    ['Link insights', `/creator/links/${link}`],
    ['Creative library', '/creator/app/rocco/assets'],
    ['Asset preview', '/creator/app/rocco/asset/0'],
    ['Caption studio', '/creator/app/rocco/caption'],
    ['Notifications', '/creator/alerts'],
    ['Earnings', '/creator/earnings'],
    ['Cash out', '/creator/cash-out'],
    ['Transfer receipt', '/creator/receipt'],
    ['Profile & storefront', '/creator/profile'],
    ['Public profile', '/creator/public'],
    ['Settings', '/creator/settings'],
    ['Connect app', '/developer/connect'],
    ['Overview', '/developer/overview'],
    ['Campaigns', '/developer/campaigns'],
    ['Smart setup', '/developer/campaigns/plan'],
    ['New campaign', '/developer/campaigns/new'],
    ['Upload assets', '/developer/library'],
    ['Applications', '/developer/applications'],
    ['Creators', '/developer/creators'],
    ['Recruit creators', '/developer/creators/find'],
    ['Payouts', '/developer/payouts'],
    ['Funding & disputes', '/developer/funding'],
    ['Performance', '/developer/insights'],
    ['Plans & fees', '/developer/plans'],
    ['Billing', '/developer/settings'],
    ['Agent & API', '/developer/ai'],
    ['Connect assistant', '/developer/assistant'],
    ['Claude', '/developer/assistant/claude'],
    ['ChatGPT', '/developer/assistant/chatgpt'],
  ];
}

/** Position of a path in the walkthrough, ignoring which app or link it shows. */
export function screenIndex(path: string) {
  const norm = (p: string) => p.replace(/\/app\/[^/]+/, '/app/*').replace(/\/links\/[^/]+/, '/links/*').replace(/\/asset\/\d+/, '/asset/*');
  return screens().findIndex(([, p]) => norm(p) === norm(path));
}
export function nextScreen(path: string) {
  const all = screens();
  to(all[(screenIndex(path) + 1) % all.length][1]);
}
