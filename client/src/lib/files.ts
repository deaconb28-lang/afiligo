import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { notify } from './overlay';

async function share(uri: string, mimeType: string) {
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType });
  else notify('Saving is unavailable on this device');
}

/** Writes a text file and hands it to the system share sheet. */
export async function saveText(name: string, text: string, mime = 'text/plain') {
  try {
    const file = new File(Paths.cache, name);
    if (file.exists) file.delete();
    file.create();
    file.write(text);
    await share(file.uri, mime);
  } catch {
    notify('Couldn’t save the file');
  }
}

/** Shares a bundled asset (require() id) or a local uri. */
export async function saveAsset(name: string, source: number | string, mime: string) {
  try {
    if (typeof source === 'string') return await share(source, mime);
    const asset = await Asset.fromModule(source).downloadAsync();
    const copy = new File(Paths.cache, name);
    if (copy.exists) copy.delete();
    await new File(asset.localUri!).copy(copy);
    await share(copy.uri, mime);
  } catch {
    notify('Couldn’t save the file');
  }
}
