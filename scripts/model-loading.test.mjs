import assert from 'node:assert/strict';
import test from 'node:test';
import { markPreviewFailed, previewSource } from '../src/modelLoading.ts';

const base = 'https://example.com/model-gallery/#airpods-pro-3';

test('manual retries and revisits bypass only the failed GLB cache entry', () => {
  const path = './models/airpods-pro-3/model.glb';
  const other = './models/airpods-pro-2-lightning/model.glb';
  assert.equal(previewSource(path, base), path);
  markPreviewFailed(path);
  const first = previewSource(path, base);
  assert.equal(first, new URL(path + '?_retry=1', base).href);
  markPreviewFailed(path);
  const second = previewSource(path, base);
  assert.equal(second, new URL(path + '?_retry=2', base).href);
  assert.equal(previewSource(other, base), other);
  assert.equal(previewSource(path, base), second);
});

test('a retry preserves the deployment path, version and fragment', () => {
  const path = './generated/demo.glb?v=42#scene';
  markPreviewFailed(path);
  assert.equal(
    previewSource(path, base),
    'https://example.com/model-gallery/generated/demo.glb?v=42&_retry=1#scene',
  );
});
