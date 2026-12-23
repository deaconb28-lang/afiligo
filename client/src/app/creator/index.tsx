import { Redirect, type Href } from 'expo-router';

import { creatorEntry } from '@/lib/nav';

/** Picks up where this creator left off. */
export default function Entry() {
  return <Redirect href={creatorEntry() as Href} />;
}
