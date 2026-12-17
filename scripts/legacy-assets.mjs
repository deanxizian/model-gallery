import vercel from '../vercel.json' with { type: 'json' };

// Published URLs and original bytes retained for existing links and cached catalogs.
export const legacyAssets = {
  'models/x3-dock/model.stl': {
    source: 'models/xteink-x3/accessories/x3-dock/X3 充电底座 - 旧版 1.stl',
    sha256: 'a363cd66a30173e6872114d01242f106bdc1122798f1487f2d6761271180cbde',
  },
  'models/x3-dock/model.step': {
    source: 'models/xteink-x3/accessories/x3-dock/X3 充电底座 - 旧版 1.step',
    sha256: '57d684915ffb72dca514ee9749ddbf515019f6b51239030761d2b0b3e73fbe35',
  },
  'models/x3-dock/poster.png': {
    source: 'models/xteink-x3/accessories/x3-dock/poster.png',
    sha256: '78a1455ba2a0245ec7cf7f3271b18568e94f7ef915ad7157885ef736555af0d3',
  },
  'models/x3-dock/model.json': {
    source: 'legacy/x3-dock/model.json',
    sha256: 'd460d935c5854647473956cd53d2f44d69f59b5ef24510ba8ef970dd95314ecf',
  },
  'generated/x3-dock-245f031decb0.glb': {
    source: 'legacy/x3-dock/X3 充电底座 - 旧版 1.glb',
    sha256: 'cf6a08535c42efae694652f80f766215f8ee196758352e8a5da4e4edc3f06426',
  },
  'generated/x3-dock-2602e09afb58.glb': {
    source: 'legacy/x3-dock/X3 充电底座 - 旧版 2.glb',
    sha256: 'a2c03eca0c0470c51116944107edd6e994b93f9d1eae35515a6132931e743ef3',
  },
  'generated/thumbnail-d639c20eb9f7f39a.webp': {
    source: 'legacy/x3-dock/thumbnail-d639c20eb9f7f39a.webp',
    sha256: 'd639c20eb9f7f39aea18c8cb5903df24e4dd3efe1c7d8eaf91f6c13e10cb60ec',
  },
  'generated/thumbnail-a14d754df24b6383.webp': {
    source: 'legacy/xteink-x3/thumbnail-a14d754df24b6383.webp',
    sha256: 'a14d754df24b6383907604ee773b33ab568fec7ca25c9f97cc635f37d22694ad',
  },
};

// A file keeps its original site path and download name after a repository
// rename. Each redirect identifies the old relative URL and the flat R2 name.
export const originalPaths = new Map();
for (const { source, destination } of vercel.redirects) {
  const path = source.slice(1);
  if (legacyAssets[path] || path.startsWith('generated/')) continue;
  const filename = decodeURIComponent(new URL(destination).pathname.slice(1));
  if (
    !filename ||
    /[/\\]/.test(filename) ||
    filename === '.' ||
    filename === '..'
  )
    throw new Error('模型文件名不能包含路径 ' + destination);
  const renamed = path.slice(0, path.lastIndexOf('/') + 1) + filename;
  if (renamed === path) continue;
  if (originalPaths.has(renamed)) throw new Error('模型旧路径重复 ' + renamed);
  originalPaths.set(renamed, path);
  legacyAssets[path] = { source: renamed };
}
