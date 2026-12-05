import { useEffect,useState } from 'react';

export function useStored<T>(key: string, fallback: T, decode: (value: unknown) => T) {
  const [value, setValue] = useState(fallback);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(decode(JSON.parse(raw)));
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, [key, decode]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [key, ready, value]);
  return [value, setValue, storageError] as const;
}

export function restoreMedia<T extends { id: string; photoSrc: string }>(defaults: T[], fallbackPhoto: string, keepOne = false) {
  return (value: unknown): T[] => {
    if (!Array.isArray(value)) return defaults;
    const entries = value.filter(item => item && typeof item.id === 'string' &&
      ('price' in item ? typeof item.name === 'string' && Array.isArray(item.colors) && item.colors.length &&
        Array.isArray(item.audiences) && Array.isArray(item.occasions) && Array.isArray(item.methods) : typeof item.title === 'string'));
    if (keepOne && !entries.length) return defaults;
    return entries.map(item => {
      const original = defaults.find(entry => entry.id === item.id);
      const image = typeof item.photoSrc === 'string' && item.photoSrc.match(/\/images\/([\w-]+\.webp)$/)?.[1];
      const corrected = { ...original, ...item, photoSrc: image ? fallbackPhoto.replace(/[^/]+$/, image) : original?.photoSrc ?? fallbackPhoto };
      if (original && 'printArea' in original && !image) corrected.printArea = original.printArea;
      return corrected;
    });
  };
}
