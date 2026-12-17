import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join, relative, sep } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { modelFileStem, supportedDownloads } from './catalog-lib.mjs';
import { originalPaths, legacyAssets, modelUrl } from './legacy-assets.mjs';

const types = {
  '.glb': 'model/gltf-binary',
  '.stl': 'model/stl',
  '.step': 'application/step',
  '.stp': 'application/step',
  '.obj': 'model/obj',
  '.3mf': 'model/3mf',
  '.zip': 'application/zip',
};
const isModel = (path) => supportedDownloads.has(extname(path).toLowerCase());

async function describe(root, source, download, legacy) {
  const hash = createHash('sha256');
  const md5 = createHash('md5');
  let bytes = 0;
  for await (const chunk of createReadStream(join(root, source))) {
    hash.update(chunk);
    md5.update(chunk);
    bytes += chunk.length;
  }
  const ext = extname(source).toLowerCase();
  const filename =
    download?.filename ?? basename(originalPaths.get(source) ?? source);
  const title =
    download?.name ?? basename(legacy?.key ?? source, extname(source));
  const key = modelFileStem(title) + ext;
  const sha256 = hash.digest('hex');
  const disposition = /^[\w.-]+$/.test(filename)
    ? 'attachment; filename="' + filename + '"'
    : "attachment; filename*=UTF-8''" +
      encodeURIComponent(filename).replace(
        /['()*]/g,
        (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase(),
      );
  return {
    source,
    bytes,
    key,
    sha256,
    // Single-part R2 uploads return the object MD5 as a quoted ETag.
    etag: '"' + md5.digest('hex') + '"',
    url: modelUrl(key, sha256),
    disposition,
    type: types[ext] ?? 'application/octet-stream',
  };
}

// Include historical binaries which are no longer visible in the gallery.
// Hash real files only once. Old paths share both the R2 key and response headers.
export async function collectAssets(root, aliases = legacyAssets) {
  const catalog = JSON.parse(
    await readFile(join(root, 'catalog.json'), 'utf8'),
  );
  const local = (url) => {
    const path = decodeURIComponent(url);
    return aliases[path]?.source ?? path;
  };
  const filenames = new Map();
  for (const model of catalog.models) {
    for (const file of model.downloads) {
      filenames.set(local(file.url), {
        name: model.name,
        filename: model.id + '-' + file.filename,
      });
    }
  }
  const files = new Map();
  const names = new Map();
  for (const entry of await readdir(root, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!isModel(entry.name)) continue;
    const name = relative(root, join(entry.parentPath, entry.name))
      .split(sep)
      .join('/');
    if (!entry.isFile()) throw new Error('模型必须是普通文件 ' + name);
    const file = await describe(root, name, filenames.get(name), aliases[name]);
    const normalized = file.key.toLowerCase();
    if (names.has(normalized))
      throw new Error(
        'R2 文件重名 ' + file.key + ' ' + names.get(normalized) + ' / ' + name,
      );
    names.set(normalized, name);
    files.set(name, file);
  }
  const remote = (path, bytes) => {
    const file = files.get(local(path));
    if (!file || (bytes !== undefined && bytes !== file.bytes))
      throw new Error('模型路径或大小与目录不符 ' + path);
    return file.url;
  };
  for (const model of catalog.models) {
    model.preview = remote(model.preview);
    for (const file of model.downloads) file.url = remote(file.url, file.bytes);
  }
  return { files, catalog };
}

export function verifyLinks(files, aliases = legacyAssets) {
  for (const [path, { source, key, sha256 }] of Object.entries(aliases)) {
    if (!isModel(path)) continue;
    const file = files.get(source);
    if (
      !file ||
      (path !== source && files.has(path)) ||
      key !== file.key ||
      sha256 !== file.sha256
    )
      throw new Error(
        '旧模型链接与文件不符，请核对 scripts/legacy-assets.mjs 和 R2 对象 ' +
          path,
      );
  }
}

// Vercel redirects binaries. Only Pages needs local copies of historical models.
export async function copyAliases(root, out, models, aliases = legacyAssets) {
  for (const [path, { source }] of Object.entries(aliases))
    if (isModel(path) === models) await cp(join(root, source), join(out, path));
}

export async function buildSite(root, out, aliases = legacyAssets) {
  const { files, catalog } = await collectAssets(root, aliases);
  verifyLinks(files, aliases);
  await cp(root, out, { recursive: true, filter: (path) => !isModel(path) });
  await copyAliases(root, out, false, aliases);
  // Keep catalog.json relative for clients with a cached pre-migration bundle.
  await writeFile(join(out, 'catalog.r2.json'), JSON.stringify(catalog) + '\n');
  return files;
}

export function verifyResponse(asset, response) {
  if (response.status !== 200) throw new Error('HTTP ' + response.status);
  for (const [name, value] of Object.entries({
    'content-length': String(asset.bytes),
    'content-type': asset.type,
    'content-disposition': asset.disposition,
    etag: asset.etag,
    'access-control-allow-origin': '*',
  })) {
    if (response.headers.get(name) !== value)
      throw new Error(
        name + ' 预期 ' + value + '，实际 ' + response.headers.get(name),
      );
  }
}

async function check(asset) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(asset.url, {
        method: 'HEAD',
        redirect: 'error',
        headers: {
          Origin: 'https://model-gallery-dean.vercel.app',
          'Accept-Encoding': 'identity',
        },
        signal: AbortSignal.timeout(15000),
      });
      verifyResponse(asset, response);
      return;
    } catch (error) {
      if (attempt === 2)
        throw new Error(asset.source + ' ' + asset.url, { cause: error });
      await wait(1000 * (attempt + 1));
    }
  }
}

export async function checkObjects(files) {
  const queue = files.values();
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      for (const asset of queue) await check(asset);
    }),
  );
  console.log('已检查 R2 对象及跨域下载响应头', files.size);
}
