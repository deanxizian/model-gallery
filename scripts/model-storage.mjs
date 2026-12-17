import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { collectAssets, copyPagesLinks, legacyModels } from './r2-assets.mjs';

const { redirects } = JSON.parse(await readFile('vercel.json', 'utf8'));
const { files } = await collectAssets('public');
const objects = new Map();
for (const asset of files.values()) {
  const other = objects.get(asset.key);
  if (other && other.disposition !== asset.disposition)
    throw new Error(
      '同一对象有不同下载名 ' + asset.source + ' / ' + other.source,
    );
  objects.set(asset.key, asset);
}

async function check(asset) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(asset.url, {
        method: 'HEAD',
        redirect: 'error',
        headers: { Origin: 'https://model-gallery-dean.vercel.app' },
        signal: AbortSignal.timeout(15000),
      });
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
      return;
    } catch (error) {
      if (attempt === 2)
        throw new Error(asset.source + ' ' + asset.url, { cause: error });
      await wait(1000 * (attempt + 1));
    }
  }
}

switch (process.argv[2]) {
  case 'plan':
    console.log(
      JSON.stringify(
        [...objects.values()].sort((a, b) => a.key.localeCompare(b.key)),
        null,
        2,
      ),
    );
    break;
  case 'check': {
    const queue = objects.values();
    await Promise.all(
      Array.from({ length: 5 }, async () => {
        for (const asset of queue) await check(asset);
      }),
    );
    console.log('已检查 R2 对象及跨域下载响应头', objects.size);
    break;
  }
  case 'pages': {
    const paths = legacyModels(files, redirects);
    await copyPagesLinks('public', 'dist', paths);
    console.log('已保留 GitHub Pages 历史文件地址', paths.size);
    break;
  }
  default:
    throw new Error('请指定 plan、check 或 pages');
}
