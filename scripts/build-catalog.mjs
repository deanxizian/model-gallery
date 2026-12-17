import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { Document, NodeIO } from '@gltf-transform/core';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildThumbnail } from './thumbnails.mjs';
import { compactDock } from './compact-dock.mjs';
import { originalPaths } from './legacy-assets.mjs';
import {
  localAsset,
  modelDownloads,
  readModelEntries,
  validateGlb,
  validateRelationships,
} from './catalog-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = resolve(root, 'public');
const modelDir = resolve(publicDir, 'models');
const generatedDir = resolve(publicDir, 'generated');
function url(path, file) {
  const source = `models/${path}/${file}`;
  return (originalPaths.get(source) ?? source)
    .split('/')
    .map(encodeURIComponent)
    .join('/');
}
await rm(generatedDir, { recursive: true, force: true });
await mkdir(generatedDir, { recursive: true });

async function convertStl(source, destination, meta) {
  const bytes = await readFile(source);
  let geometry = new STLLoader().parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
  if (
    !geometry.attributes.position?.count ||
    geometry.attributes.position.count % 3
  )
    throw new Error(`${meta.id}: STL 没有有效三角面`);
  for (const p of geometry.attributes.position.array)
    if (!Number.isFinite(p)) throw new Error(`${meta.id}: STL 含无效坐标`);
  // Smooth only preview normals. Original STL bytes remain untouched.
  const normalGeometry = geometry.clone();
  normalGeometry.computeBoundingBox();
  const bounds = normalGeometry.boundingBox;
  const span = Math.max(
    bounds.max.x - bounds.min.x,
    bounds.max.y - bounds.min.y,
    bounds.max.z - bounds.min.z,
  );
  if (!Number.isFinite(span) || span <= 0)
    throw new Error(`${meta.id}: STL 尺寸无效`);
  normalGeometry.center().scale(1000 / span, 1000 / span, 1000 / span);
  const smoothed = toCreasedNormals(normalGeometry, Math.PI / 6);
  geometry.setAttribute('normal', smoothed.attributes.normal.clone());
  normalGeometry.dispose();
  if ((meta.upAxis ?? 'z') === 'z') geometry.rotateX(-Math.PI / 2);
  const scale = { mm: 0.001, cm: 0.01, m: 1 }[meta.units ?? 'mm'];
  geometry.scale(scale, scale, scale);
  const document = new Document();
  const buffer = document.createBuffer();
  const position = document
    .createAccessor()
    .setType('VEC3')
    .setArray(geometry.attributes.position.array)
    .setBuffer(buffer);
  const normal = document
    .createAccessor()
    .setType('VEC3')
    .setArray(geometry.attributes.normal.array)
    .setBuffer(buffer);
  const material = document
    .createMaterial('White matte')
    .setBaseColorFactor([0.68, 0.7, 0.72, 1])
    .setMetallicFactor(0)
    .setRoughnessFactor(0.55);
  const primitive = document
    .createPrimitive()
    .setAttribute('POSITION', position)
    .setAttribute('NORMAL', normal)
    .setMaterial(material);
  const mesh = document.createMesh(meta.name).addPrimitive(primitive);
  document.createScene().addChild(document.createNode(meta.name).setMesh(mesh));
  await new NodeIO().write(destination, document);
  geometry.dispose();
  return document;
}

const models = [];
for (const { directory, relativePath, meta } of await readModelEntries(
  modelDir,
)) {
  const previewFile = await localAsset(directory, meta.preview);
  let preview = url(relativePath, meta.preview);
  let glbFile = previewFile;
  if (extname(meta.preview).toLowerCase() === '.stl') {
    const hash = createHash('sha256')
      .update(await readFile(previewFile.path))
      .update(JSON.stringify([meta.units, meta.upAxis]))
      .digest('hex')
      .slice(0, 12);
    let name = `${meta.id}-${hash}.glb`;
    const document = await convertStl(
      previewFile.path,
      resolve(generatedDir, name),
      meta,
    );
    if (meta.id === 'x3-dock') {
      // Keep the original URL above valid for cached catalogs. Serve the
      // compact GLB under its own content hash for both viewing and download.
      const bytes = await compactDock(document);
      if (bytes.byteLength > 15_000_000)
        throw new Error('X3 充电底座网页模型超过 15 MB');
      const digest = createHash('sha256')
        .update(bytes)
        .digest('hex')
        .slice(0, 12);
      name = `${meta.id}-${digest}.glb`;
      await writeFile(resolve(generatedDir, name), bytes);
    }
    glbFile = await localAsset(generatedDir, name);
    preview = `generated/${name}`;
  } else await validateGlb(previewFile.path);
  let poster;
  let thumbnail;
  if (meta.poster) {
    const posterFile = await localAsset(directory, meta.poster);
    if (
      !['.png', '.jpg', '.jpeg', '.webp', '.avif'].includes(
        extname(meta.poster),
      )
    )
      throw new Error(`${meta.id}: 缩略图需要 PNG、JPG、WebP 或 AVIF`);
    poster = url(relativePath, meta.poster);
    thumbnail = await buildThumbnail(posterFile.path, generatedDir);
  }
  const downloads = [];
  for (const item of meta.downloads) {
    const file = await localAsset(directory, item.file);
    const href = url(relativePath, item.file);
    downloads.push({
      label: item.label,
      url: href,
      filename: decodeURIComponent(href.split('/').at(-1)),
      bytes: file.bytes,
    });
  }
  models.push({
    id: meta.id,
    name: meta.name,
    subtitle: meta.subtitle,
    description: meta.description,
    dimensions: meta.dimensions,
    revision: meta.revision,
    order: meta.order ?? 100,
    preview,
    poster,
    thumbnail,
    modelOrigin: meta.modelOrigin,
    cameraTarget: meta.cameraTarget,
    cameraOrbit: meta.cameraOrbit ?? '30deg 65deg 100%',
    downloads: modelDownloads(downloads, {
      label: 'GLB',
      url: preview,
      filename:
        extname(meta.preview).toLowerCase() === '.stl'
          ? 'model.glb'
          : decodeURIComponent(preview.split('/').at(-1)),
      bytes: glbFile.bytes,
    }),
    note: meta.note,
    source: meta.source,
    parentId: meta.parentId,
    category: meta.category,
    brand: meta.brand,
    ownership: meta.ownership,
    specGroups: meta.specGroups,
    specSources: meta.specSources,
  });
}
models.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
if (!models.length) throw new Error('请在 public/models 中添加至少一个模型');
validateRelationships(models);
await writeFile(
  resolve(publicDir, 'catalog.json'),
  JSON.stringify({ models }, null, 2) + '\n',
);
console.log(`Catalog ready: ${models.map((m) => m.name).join(' / ')}`);
