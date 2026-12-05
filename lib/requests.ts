export function requestMetadata(prefix: string) {
  const id = [...crypto.getRandomValues(new Uint32Array(2))].map(number => number.toString(36)).join('');
  return {
    id: `${prefix}-${id.toUpperCase()}`,
    date: new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeZone: 'Asia/Tehran' }).format(),
  };
}
