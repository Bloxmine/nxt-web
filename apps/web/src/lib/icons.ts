/**
 * URL of a FatCow icon (CC BY 3.0, http://www.fatcow.com/free-icons), or of one of the
 * app's own flags ("flags/nl").
 */
export function iconUrl(name: string, size: 16 | 32 = 16): string {
  if (name.startsWith('flags/')) return `${import.meta.env.BASE_URL}icons/${name}.svg`;
  return `${import.meta.env.BASE_URL}icons/${size}/${name}.png`;
}
