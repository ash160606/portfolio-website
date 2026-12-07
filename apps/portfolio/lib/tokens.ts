/** Reads a token from tokens.css at runtime, so the 3D scene shares the page's palette. Browser only. */
export function readToken(name: `--pf-${string}`): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
