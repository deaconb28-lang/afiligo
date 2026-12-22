/**
 * Everything the demo pretends to do outside the device. Real providers replace `services` without touching screens or rules.
 * A production version must credit sales and send money from a server; see docs/ARCHITECTURE.md.
 */
import type { SaleInput } from './model';

export interface Services {
  /** Social account access. Proves the person can reach the channel, not who they are. */
  channels: { authorize(channel: string): Promise<{ handle: string }> };
  /** Verified purchases, such as a RevenueCat webhook. The transaction ID makes redelivery harmless. */
  subscriptions: { next(): SaleInput };
  /** Bank transfers. The caller supplies the ID, so a retry cannot pay twice. */
  payouts: { send(transfer: { id: string; amount: number; method: string }): Promise<void> };
}

const demo: Services = {
  channels: { authorize: async () => ({ handle: 'mayachen' }) },
  subscriptions: { next: () => ({ txn: `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}` }) },
  payouts: { send: async () => {} },
};
export const services: Services = demo;
