import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
  readdir,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  buildSite,
  collectAssets,
  copyAliases,
  verifyLinks,
  verifyResponse,
} from './r2-assets.mjs';
import { config } from '../vercel.mjs';
import { supportedDownloads } from './catalog-lib.mjs';
import { previewSource, markPreviewFailed } from '../src/modelLoading.ts';

const hash = (data) => createHash('sha256').update(data).digest('hex');
const domain = 'https://model.deanxi.xyz/';
const objectName = 'M.2 扩展板+';
const url = (ext, content) =>
  domain +
  encodeURIComponent(objectName) +
  ext +
  '?v=' +
  hash(content).slice(0, 12);
const glb = url('.glb', 'preview');

test('production catalog uses immutable URLs, while local and old clients retain their original paths', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'gallery-r2-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const root = join(temp, 'public'),
    out = join(temp, 'dist');
  await mkdir(join(root, 'generated'), { recursive: true });
  await mkdir(join(root, 'models'), { recursive: true });
  const preview = 'generated/dock.glb';
  const catalog = {
    models: [
      {
        id: 'dock',
        name: objectName,
        preview: 'old.glb',
        poster: 'models/p.png',
        downloads: [
          { url: 'old.glb', filename: 'model.glb', bytes: 7 },
          { url: 'models/part%20a.blend', filename: 'part a.blend', bytes: 6 },
        ],
      },
    ],
  };
  const data = {
    'catalog.json': JSON.stringify(catalog),
    [preview]: 'preview',
    'models/p.png': 'photo',
    'models/part a.blend': 'source',
  };
  for (const ext of supportedDownloads)
    data['models/archive' + ext.toUpperCase()] = 'legacy';
  for (const [name, bytes] of Object.entries(data))
    await writeFile(join(root, name), bytes);
  const aliases = {
    'old.glb': {
      source: preview,
      key: objectName + '.glb',
      sha256: hash('preview'),
    },
    'old.png': { source: 'models/p.png' },
  };
  const files = await buildSite(root, out, aliases);
  const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
  assert.deepEqual(await json(join(root, 'catalog.json')), catalog);
  assert.deepEqual(await json(join(out, 'catalog.json')), catalog);
  const [model] = (await json(join(out, 'catalog.r2.json'))).models;
  assert.equal(model.preview, glb);
  assert.equal(model.poster, 'models/p.png');
  assert.deepEqual(
    model.downloads.map((file) => file.url),
    [glb, url('.blend', 'source')],
  );
  assert.equal(await readFile(join(out, 'old.png'), 'utf8'), 'photo');
  assert.deepEqual(await readdir(join(out, 'models')), ['p.png']);
  assert.deepEqual(await readdir(join(out, 'generated')), []);
  await assert.rejects(readFile(join(out, 'old.glb')), { code: 'ENOENT' });
  assert.ok(!files.has('old.glb'));
  assert.equal(files.get(preview).key, objectName + '.glb');
  assert.equal(files.get(preview).sha256, hash('preview'));
  assert.equal(
    files.get(preview).etag,
    '"' + createHash('md5').update('preview').digest('hex') + '"',
  );
  assert.ok([...files.values()].every((file) => !file.key.includes('/')));
  assert.equal(
    files.get(preview).disposition,
    'attachment; filename="dock-model.glb"',
  );
  assert.equal(files.get(preview).type, 'model/gltf-binary');
  assert.equal(
    files.get('models/part a.blend').disposition,
    "attachment; filename*=UTF-8''dock-part%20a.blend",
  );
  assert.throws(
    () =>
      verifyLinks(files, {
        ...aliases,
        'models/part a.blend': aliases['old.glb'],
      }),
    /旧模型链接/,
  );
  await copyAliases(root, out, true, aliases);
  assert.equal(await readFile(join(out, 'old.glb'), 'utf8'), 'preview');
  assert.deepEqual(await readdir(join(out, 'models')), ['p.png']);
  await writeFile(join(root, preview), 'modified');
  await assert.rejects(collectAssets(root, aliases), /目录不符/);
  await writeFile(join(root, preview), 'updated');
  const next = (await collectAssets(root, aliases)).files.get(preview);
  assert.equal(next.key, files.get(preview).key);
  assert.equal(next.url, url('.glb', 'updated'));
  assert.notEqual(next.url, glb);
  await assert.rejects(buildSite(root, out, aliases), /旧模型链接/);
  catalog.models[0].name = '子目录/设备';
  await writeFile(join(root, 'catalog.json'), JSON.stringify(catalog));
  await assert.rejects(collectAssets(root, aliases), /单层名称/);
  catalog.models[0].name = 'Archive';
  await writeFile(join(root, 'catalog.json'), JSON.stringify(catalog));
  await assert.rejects(collectAssets(root, aliases), /文件重名/);
});

test('R2 responses must provide the original bytes, download name and cross-origin access', () => {
  const asset = {
    bytes: 7,
    etag: '"md5"',
    type: 'model/gltf-binary',
    disposition: 'attachment; filename="dock-model.glb"',
  };
  const headers = {
    'content-length': '7',
    'content-type': asset.type,
    'content-disposition': asset.disposition,
    etag: asset.etag,
    'access-control-allow-origin': '*',
  };
  assert.doesNotThrow(() =>
    verifyResponse(asset, new Response(null, { headers })),
  );
  assert.throws(
    () => verifyResponse(asset, new Response(null, { status: 404 })),
    /HTTP 404/,
  );
  for (const name of Object.keys(headers)) {
    const changed = new Headers(headers);
    changed.set(name, 'unexpected');
    assert.throws(
      () => verifyResponse(asset, new Response(null, { headers: changed })),
      new RegExp(name),
    );
  }
});

test('the historical redirect set retains the paths published on both sites', () => {
  const { redirects } = config;
  assert.equal(new Set(redirects.map((r) => r.destination)).size, 92);
  for (const { permanent } of redirects) assert.equal(permanent, false);
  const names = redirects.map((r) => r.source).sort();
  for (const { destination } of redirects)
    assert.equal(new URL(destination).origin, new URL(domain).origin);
  assert.equal(
    hash(names.join('\n')),
    '0aa78ab7d8b655f13b9f68777c0e83520764c9b38b104088efaa24697124443a',
  );
});

test('a failed R2 preview retries against R2, including on a nested site', () => {
  markPreviewFailed(glb);
  assert.equal(
    previewSource(glb, 'https://example.com/model-gallery/'),
    glb + '&_retry=1',
  );
});
