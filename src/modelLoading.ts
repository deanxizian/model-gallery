// model-viewer also caches failed loads by URL. Keep a replacement URL per
// failed preview across stage remounts, including navigation away and back.
const retries = new Map<string, number>();

export function previewSource(path: string, baseURI: string) {
  const attempt = retries.get(path);
  if (!attempt) return path;
  const url = new URL(path, baseURI);
  url.searchParams.set('_retry', String(attempt));
  return url.href;
}

export function markPreviewFailed(path: string) {
  retries.set(path, (retries.get(path) ?? 0) + 1);
}
