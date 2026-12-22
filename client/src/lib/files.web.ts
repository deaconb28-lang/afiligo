import { Asset } from 'expo-asset';

function anchor(name: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

export async function saveText(name: string, text: string, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  anchor(name, url);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function saveAsset(name: string, source: number | string, _mime: string) {
  anchor(name, typeof source === 'string' ? source : Asset.fromModule(source).uri);
}
