import {
  collectAssets,
  checkObjects,
  copyAliases,
  verifyLinks,
} from './r2-assets.mjs';

switch (process.argv[2]) {
  case 'plan': {
    const { files } = await collectAssets('public');
    const sorted = [...files.values()].sort((a, b) =>
      a.key.localeCompare(b.key),
    );
    console.log(JSON.stringify(sorted, null, 2));
    break;
  }
  case 'check': {
    const { files } = await collectAssets('public');
    verifyLinks(files);
    await checkObjects(files);
    break;
  }
  case 'pages':
    await copyAliases('public', 'dist', true);
    break;
  default:
    throw new Error('请指定 plan、check 或 pages');
}
