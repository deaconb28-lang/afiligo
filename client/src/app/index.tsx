import { Platform } from 'react-native';

import { Landing } from '@/screens/landing';
import { RolePicker } from '@/screens/onboarding';

/** The website opens on the landing page; the installed app opens on the splash and role choice. */
export default function Index() {
  return Platform.OS === 'web' ? <Landing /> : <RolePicker />;
}
