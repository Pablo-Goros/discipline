export function absoluteUrl(pathname: string, origin: string): string {
  return new URL(pathname, origin).toString();
}
