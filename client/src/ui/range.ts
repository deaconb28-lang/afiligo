import { Platform } from 'react-native';

/** The slider's web build ignores the keyboard, so its wrapper gets the usual range keys and ARIA values in browsers. */
export const rangeKeys = (label: string, value: number, set: (v: number) => void, min = 0, max = 100) => Platform.OS !== 'web' ? {} : ({
  role: 'slider', tabIndex: 0, 'aria-label': label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value,
  onKeyDown: (e: { key: string; preventDefault: () => void }) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -Infinity, End: Infinity }[e.key];
    if (!step) return;
    e.preventDefault();
    set(Math.max(min, Math.min(value + step, max)));
  },
} as object);
