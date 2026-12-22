import { Redirect, type Href } from 'expo-router';

import { developerEntry } from '@/lib/nav';

/** Picks up where this developer left off. */
export default function Entry() {
  return <Redirect href={developerEntry() as Href} />;
}
