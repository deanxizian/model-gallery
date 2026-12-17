import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join, relative, sep } from 'node:path';
import { supportedDownloads } from './catalog-lib.mjs';
import { originalPaths, legacyAssets } from './legacy-assets.mjs';

const origin = 'https://models.deanxi.xyz';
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

async function describe(root, source, download) {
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
    download?.name ??
    (source === 'generated/x3-dock-b2af89e6c5ad.glb'
      ? 'X3 充电底座 - P22 原始预览'
      : basename(source, extname(source)));
  const key = title.trim().normalize('NFC') + ext;
  if (!title.trim() || /[\/\\\p{Cc}]/u.test(key))
    throw new Error('R2 文件名需要是单层名称 ' + source);
  const sha256 = hash.digest('hex');
  const disposition = /^[\w.-]+$/.test(filename)
    ? 'attachment; filename="' + filename + '"'
    : "attachment; filename*=UTF-8''" +
      encodeURIComponent(filename).replaceAll("'", '%27');
  return {
    source,
    bytes,
    key,
    sha256,
    // Single-part R2 uploads return the object MD5 as a quoted ETag.
    etag: '"' + md5.digest('hex') + '"',
    url: origin + '/' + encodeURIComponent(key) + '?v=' + sha256.slice(0, 12),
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
  const filenames = new Map();
  for (const model of catalog.models) {
    for (const file of model.downloads) {
      const path = decodeURIComponent(file.url);
      filenames.set(aliases[path]?.source ?? path, {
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
    const file = await describe(root, name, filenames.get(name));
    const normalized = file.key.toLowerCase();
    if (names.has(normalized))
      throw new Error(
        'R2 文件重名 ' + file.key + ' ' + names.get(normalized) + ' / ' + name,
      );
    names.set(normalized, name);
    files.set(name, file);
  }
  for (const [name, { source }] of Object.entries(aliases)) {
    if (!isModel(name)) continue;
    if (files.has(name) || !files.has(source))
      throw new Error('旧模型路径冲突或缺失 ' + name);
    files.set(name, files.get(source));
  }
  const remote = (path, bytes) => {
    const file = files.get(decodeURIComponent(path));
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

// Only pre-migration links need local copies on Pages. Vercel redirects them.
// New objects are referenced directly by the catalog on both hosts.
export function legacyModels(files, redirects) {
  const paths = new Map();
  for (const { source, destination, permanent } of redirects) {
    const name = source.slice(1);
    const asset = files.get(name);
    if (
      !source.startsWith('/') ||
      !asset ||
      paths.has(name) ||
      destination !== asset.url ||
      permanent !== false
    )
      throw new Error(
        '旧模型链接与文件不符，请核对 vercel.json 和 R2 对象 ' + source,
      );
    paths.set(name, asset);
  }
  return paths;
}

export async function buildSite(root, out, redirects, aliases = legacyAssets) {
  const { files, catalog } = await collectAssets(root, aliases);
  legacyModels(files, redirects);
  await cp(root, out, { recursive: true, filter: (path) => !isModel(path) });
  for (const [name, { source }] of Object.entries(aliases)) {
    if (!isModel(name)) await cp(join(root, source), join(out, name));
  }
  // Keep catalog.json relative for clients with a cached pre-migration bundle.
  await writeFile(join(out, 'catalog.r2.json'), JSON.stringify(catalog) + '\n');
}

export async function copyPagesLinks(root, out, paths) {
  for (const [name, { source }] of paths)
    await cp(join(root, source), join(out, name));
}
