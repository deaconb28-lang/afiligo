import { Redirect, type Href } from 'expo-router';
import { Platform } from 'react-native';

import { creatorEntry, developerEntry } from '@/lib/nav';
import { st } from '@/lib/store';
import { Landing } from '@/screens/landing';
import { RolePicker } from '@/screens/onboarding';

/** The website opens on the landing page. The installed app resumes the last workspace, or asks a new person for a role. */
export default function Index() {
  if (Platform.OS === 'web') return <Landing />;
  const { role } = st();
  if (!role) return <RolePicker />;
  return <Redirect href={(role === 'creator' ? creatorEntry() : developerEntry()) as Href} />;
}
