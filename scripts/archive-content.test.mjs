import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { readModelEntries, localAsset } from './catalog-lib.mjs';
import { devicesIn, accessoriesOf, modelRoute } from '../src/archive.ts';

test('published files use the display name and a lowercase format extension', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  for (const { meta } of entries) {
    const paths = new Set([
      meta.preview,
      ...meta.downloads.map((file) => file.file),
    ]);
    for (const path of paths)
      assert.equal(path, meta.name + extname(path).toLowerCase(), meta.id);
  }
});

test('product records contain only owned capacities and reference published assets', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const storageGB = {
    'iphone-17': 512,
    'iphone-13-pro': 256,
    'iphone-x-silver': 256,
    'ipad-pro-m2-12-9': 128,
    'macbook-air-15-m5': 512,
    'mac-studio-m5-max': 512,
    'apple-watch-series-6': 32,
    'apple-watch-ultra-2': 64,
  };
  const memoryGB = {
    'ipad-pro-m2-12-9': 8,
    'macbook-air-15-m5': 16,
    'mac-studio-m5-max': 36,
  };
  for (const { directory, meta } of entries.filter(
    (entry) => entry.meta.brand === 'Apple',
  )) {
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    const { specifications, configuration, asset } = product;
    assert.ok(
      !meta.specGroups.some((group) => group.title === '我的版本'),
      meta.id,
    );
    const displayedItems = meta.specGroups.flatMap((group) => group.items);
    assert.equal(specifications.storage_options, undefined, meta.id);
    assert.equal(specifications.configuration_options, undefined, meta.id);
    if (meta.id in storageGB) {
      const expected = { value: storageGB[meta.id], unit: 'GB' };
      assert.deepEqual(configuration.storage, expected, meta.id);
      assert.deepEqual(specifications.storage, expected, meta.id);
      assert.equal(
        displayedItems.find((item) => item.label === '存储容量')?.value,
        `${storageGB[meta.id]} GB`,
        meta.id,
      );
    } else assert.equal(configuration.storage, null, meta.id);
    if (meta.id in memoryGB) {
      assert.equal(configuration.memory_gb, memoryGB[meta.id], meta.id);
      assert.equal(specifications.memory_gb, memoryGB[meta.id], meta.id);
      assert.equal(
        displayedItems.find((item) => item.label === '内存')?.value,
        `${memoryGB[meta.id]} GB`,
        meta.id,
      );
    }
    assert.equal(asset.status, 'ready');
    assert.equal(asset.path_base, 'relative_to_product_json');
    assert.equal(asset.glb, meta.preview, meta.id);
    assert.equal(
      asset.blend,
      meta.downloads.find((file) => file.file.endsWith('.blend'))?.file,
      meta.id,
    );
    assert.equal(asset.previews.poster, meta.poster, meta.id);
    // Check every declared file, including nested variant and provenance records.
    async function checkPaths(value) {
      if (
        typeof value === 'string' &&
        /\.(?:glb|blend|png|jpe?g|json|md|stl|step)$/i.test(value)
      )
        await localAsset(directory, value);
      else if (value && typeof value === 'object')
        for (const child of Object.values(value)) await checkPaths(child);
    }
    await checkPaths(asset);
    assert.deepEqual(product.ownership, meta.ownership, meta.id);
  }
});

test('silver iPhone X keeps the original variant, purchase month and attributed downloads', async () => {
  const folder = fileURLToPath(
    new URL('../public/models/iphone-x-silver/', import.meta.url),
  );
  const meta = JSON.parse(
    await readFile(resolve(folder, 'model.json'), 'utf8'),
  );
  const product = JSON.parse(
    await readFile(resolve(folder, 'product.json'), 'utf8'),
  );
  assert.equal(meta.source.url, product.asset_provenance.source_url);
  assert.equal(product.asset_provenance.author, 'aliartist3d');
  assert.equal(meta.ownership.status, 'retired');
  assert.equal(meta.ownership.acquired, '约2017年11月');
  assert.equal(product.configuration.color.en, 'Silver');
  assert.equal(product.configuration.retail_part_number, 'MQA92CH/A');
  assert.equal(product.identification.confirmed_unit_model_number, null);
  assert.equal(
    meta.specGroups.flatMap((g) => g.items).find((i) => i.label === '硬件型号')
      ?.value,
    'A1865',
  );
  assert.equal(meta.ownership.specification, '银色 · 256 GB · 国行');
  assert.ok(!product.unconfirmed_fields.includes('storage'));
  assert.deepEqual(
    meta.downloads.map(({ file }) => file),
    [product.asset.glb, product.asset.blend],
  );
  for (const format of ['glb', 'blend']) {
    const bytes = await readFile(resolve(folder, product.asset[format]));
    assert.equal(
      createHash('sha256').update(bytes).digest('hex'),
      product.asset[format + '_sha256'],
    );
  }
});

test('inventory gallery counts and routes match product and accessory records', async () => {
  const {
    counts,
    products,
    owned_accessory_records: accessories,
  } = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const gallery = new Map(entries.map(({ meta }) => [meta.id, meta]));
  const list = await readFile(
    new URL('../docs/records/digital_products.md', import.meta.url),
    'utf8',
  );
  const allRecords = [...products, ...accessories];
  const parents = new Set(products.map(({ id }) => id));
  assert.equal(new Set(allRecords.map(({ id }) => id)).size, allRecords.length);
  for (const item of accessories) {
    assert.ok(parents.has(item.parent_id), item.id);
    if (item.gallery_id)
      assert.equal(
        gallery.get(item.gallery_id)?.parentId,
        item.parent_id,
        item.id,
      );
  }
  for (const item of allRecords.filter((item) => item.gallery_id)) {
    const meta = gallery.get(item.gallery_id);
    assert.ok(meta, item.id);
    assert.ok(item.has_model, item.id);
    const row = list
      .split('\n')
      .find((line) => line.includes('#' + modelRoute(meta) + ')'));
    assert.ok(row, item.id);
    assert.ok(['official', 'unofficial'].includes(meta.modelOrigin), item.id);
    assert.equal(item.model_origin, meta.modelOrigin, item.id);
    assert.equal(
      row.includes('| 非官方自建模型 · ['),
      meta.modelOrigin === 'unofficial',
      item.id,
    );
    assert.ok(!row.includes('| 官方模型'), item.id);
    if (item.id === 'iphone-x-silver')
      assert.deepEqual(item.ownership, meta.ownership);
  }
  assert.deepEqual(
    new Set(allRecords.map((record) => record.gallery_id).filter(Boolean)),
    new Set(gallery.keys()),
  );
  assert.equal(counts.product_types, products.length);
  assert.equal(counts.owned_accessory_groups, accessories.length);
  assert.equal(
    counts.owned_accessory_groups_with_models,
    accessories.filter((o) => o.has_model).length,
  );
  assert.equal(
    counts.products_with_models,
    products.filter((o) => o.has_model).length,
  );
  assert.equal(
    counts.products_with_gallery_models,
    products.filter((o) => o.gallery_id).length,
  );
  assert.equal(
    counts.products_with_local_models_only,
    products.filter((o) => o.has_model && !o.gallery_id).length,
  );
});

test('the seven reviewed models keep their original scale, files and download budget', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const gallery = new Map(entries.map((entry) => [entry.meta.id, entry]));
  const cases = 'iphone-13-pro-silicone-cases';
  const battery = 'iphone-13-pro-apple-magsafe-battery';
  assert.equal(gallery.get('iphone-13-pro').meta.modelOrigin, 'official');
  assert.equal(gallery.get('dji-osmo-pocket-3').meta.modelOrigin, 'official');
  for (const id of [
    'homepod-mini-2',
    'dji-mic-3',
    'kindle-paperwhite-12-signature',
    'dji-osmo-nano',
    'beelink-eq13-n100',
    cases,
    battery,
  ]) {
    const { meta, directory } = gallery.get(id);
    assert.equal(meta.modelOrigin, 'unofficial', id);
    assert.equal(
      meta.parentId,
      [cases, battery].includes(id) ? 'iphone-13-pro' : undefined,
      id,
    );
    const { asset } = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    assert.equal(asset.geometry_units, 'meters', id);
    assert.deepEqual(
      meta.downloads.map((file) => file.file),
      [meta.preview, asset.blend],
      id,
    );
    for (const format of ['glb', 'blend']) {
      const bytes = await readFile(resolve(directory, asset[format]));
      assert.ok(bytes.length < 10_000_000, id);
      assert.equal(
        createHash('sha256').update(bytes).digest('hex'),
        asset[format + '_sha256'],
        id,
      );
      if (format !== 'glb') continue;
      const gltf = JSON.parse(
        bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'),
      );
      assert.ok(
        !gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'),
        id,
      );
      assert.ok(
        !gltf.extensionsRequired?.includes('KHR_draco_mesh_compression'),
        id,
      );
      if (id === 'kindle-paperwhite-12-signature') {
        // A single mipmapped display prevents the old layers of ink from
        // competing for the same depth when the viewer rotates or zooms.
        const panels = gltf.meshes.flatMap((mesh) =>
          mesh.primitives.filter(
            (part) =>
              gltf.materials[part.material]?.name === 'Ink Carta • paper',
          ),
        );
        assert.equal(panels.length, 1);
        const [panel] = panels;
        assert.ok(Number.isInteger(panel.attributes.TEXCOORD_0));
        const { baseColorTexture } =
          gltf.materials[panel.material].pbrMetallicRoughness;
        const texture = gltf.textures[baseColorTexture.index];
        const image = gltf.images[texture.source];
        assert.ok(Number.isInteger(image.bufferView), 'embed the sleep screen');
        assert.equal(gltf.samplers[texture.sampler].minFilter, 9987); // LINEAR_MIPMAP_LINEAR
        assert.ok(
          !gltf.nodes.some(
            (node) => node.name === 'E-ink • Books and bicycles',
          ),
        );
      }
      if (id === cases) {
        const names = gltf.nodes.map((node) => node.name);
        for (const color of ['Abyss Blue', 'Clover', 'Marigold'])
          assert.ok(
            names.some((name) => name?.includes(color)),
            color,
          );
      }
      if (id === 'beelink-eq13-n100') {
        const top = gltf.materials.filter((m) =>
          m.name?.startsWith('Tessellation'),
        );
        assert.equal(top.length, 3);
        for (const { pbrMetallicRoughness } of top) {
          const [r, , b] = pbrMetallicRoughness.baseColorFactor;
          assert.ok(
            b > r,
            'the three blue top-panel shades must survive GLB export',
          );
        }
      }
    }
  }
});

test('device purchases before 2018 are approximate in the list and gallery', async () => {
  const { products } = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const list = await readFile(
    new URL('../docs/records/digital_products.md', import.meta.url),
    'utf8',
  );
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const rows = list.split('\n').filter((line) => /^\| \d+ \| /.test(line));
  for (const [index, item] of products.entries()) {
    const { id, parent_id, gallery_id, ownership } = item;
    const date = ownership.acquired;
    if (parent_id || !date) continue;
    const [, prefix, year] = date.match(/^(约?)(\d{4})/) ?? [];
    assert.ok(year, id);
    assert.equal(prefix, Number(year) < 2018 ? '约' : '', id);
    assert.equal(rows[index]?.split(' | ')[4], date, id);
    if (gallery_id) {
      const entry = entries.find(({ meta }) => meta.id === gallery_id);
      assert.equal(entry.meta.ownership.acquired, date, id);
    }
  }
});

test('the inventory follows device purchase order and groups accessories by parent', async () => {
  const {
    products,
    owned_accessory_records: accessories,
    counts,
  } = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const list = await readFile(
    new URL('../docs/records/digital_products.md', import.meta.url),
    'utf8',
  );
  const [main, related] = list.split('## 配件');
  const devices = products.filter((item) => !item.parent_id);
  const sorted = devicesIn(devices);
  assert.deepEqual(devices, sorted);
  const states = devices.map((item) => item.ownership.status);
  assert.equal(counts.standalone_devices, devices.length);
  assert.equal(
    counts.active_as_recorded,
    states.filter((s) => s === 'active').length,
  );
  assert.equal(
    counts.retired_as_recorded,
    states.filter((s) => s === 'retired').length,
  );
  const rows = main.split('\n').filter((line) => /^\| \d+ \| /.test(line));
  assert.equal(rows.length, products.length);
  for (const [index, item] of products.entries()) {
    const cells = rows[index].split(' | ');
    assert.equal(cells[0], '| ' + (index + 1));
    assert.equal(cells[1], item.name);
    if (item.parent_id) {
      assert.equal(products[index - 1].id, item.parent_id);
      assert.deepEqual(cells.slice(3, 5), ['—', '—']);
    }
  }
  const parentRows = new Map(products.map((item, i) => [item.id, i]));
  const accessoryRows = related
    .split('\n')
    .filter((line) => line.startsWith('| '));
  assert.equal(accessoryRows[0], '| 所属设备 | 配件名称 | 规格 | 3D 模型 |');
  assert.equal(accessoryRows.length, accessories.length + 2);
  let previous = -1;
  for (const [i, item] of accessories.entries()) {
    const pos = parentRows.get(item.parent_id);
    assert.ok(pos >= previous, item.id);
    previous = pos;
    const cells = accessoryRows[i + 2].split(' | ');
    assert.equal(cells.length, 4);
    assert.equal(cells[0], '| ' + products[pos].name);
    assert.equal(cells[2], item.ownership.specification, item.id);
    assert.equal(cells[3].includes('[查看模型]'), item.has_model, item.id);
  }
});

test('accessories keep specifications without ownership tracking', async () => {
  const { products, owned_accessory_records: accessories } = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const records = [...accessories, ...products.filter((p) => p.parent_id)];
  for (const { id, ownership } of records) {
    assert.deepEqual(Object.keys(ownership), ['specification'], id);
    assert.ok(ownership.specification.trim(), id);
  }
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  for (const { directory, meta } of entries) {
    for (const group of meta.specGroups ?? []) {
      if (!meta.parentId && group.title !== '表带') continue;
      assert.notEqual(group.title, '拥有记录', meta.id);
      for (const item of group.items)
        assert.doesNotMatch(
          item.label,
          /购入|购买|购于|使用状态|销售地区|^数量$/,
          meta.id,
        );
    }
    if (!meta.parentId) continue;
    const record = records.find((r) => r.gallery_id === meta.id);
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    assert.equal(record.parent_id, meta.parentId, meta.id);
    assert.deepEqual(product.ownership, record.ownership, meta.id);
    assert.equal(meta.ownership, undefined, meta.id);
    assert.ok(meta.specGroups?.length, meta.id);
  }
});

test('original hardware and later upgrades stay distinct in the collection', async () => {
  const inventory = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const product = (id) => inventory.products.find((entry) => entry.id === id);
  const accessories = inventory.owned_accessory_records;
  const imac = product('imac-27-2019-silver').configuration;
  assert.equal(imac.memory_gb, imac.original_memory_gb + imac.added_memory_gb);
  assert.equal(imac.original_storage.ssd_gb, null);
  assert.deepEqual(imac.retained_hdd, { value: 2, unit: 'TB' });
  assert.deepEqual(imac.storage, { value: 512, unit: 'GB' });
  const watch = product('apple-watch-ultra-2');
  const band = accessories.find((entry) => entry.parent_id === watch.id);
  assert.equal(watch.ownership.acquired, '2023年11月');
  assert.equal(band.configuration.size, watch.configuration.band_size);
  assert.ok(!('acquired' in watch.configuration.band));
  assert.equal(
    product('kindle-paperwhite-12-signature').identification
      .confirmed_unit_model_number,
    'SA569P',
  );
  const x3 = accessories.filter((entry) => entry.parent_id === 'xteink-x3');
  assert.deepEqual(x3.map((entry) => entry.gallery_id).sort(), [
    'x3-dock',
    'x3-type-c-adapter',
  ]);
  for (const item of inventory.additional_accessory_records)
    assert.ok(!accessories.some((entry) => entry.id === item.id), item.id);
  assert.ok(
    !accessories.some((entry) => entry.parent_id === 'iphone-5s-silver'),
  );
});

test('selected configurations and public references remain distinct from unit readings', async () => {
  const inventory = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const records = [...inventory.products, ...inventory.owned_accessory_records];
  const byId = (id) => records.find((entry) => entry.id === id);
  for (const record of records) {
    assert.doesNotMatch(record.ownership.specification ?? '', /（估）/);
    if (record.brand !== 'Apple') continue;
    const match = record.identification.matched_retail_part_number;
    if (match) {
      assert.equal(
        record.configuration.retail_part_number,
        match.value,
        record.id,
      );
      assert.ok(match.source_url || match.source_ref, record.id);
    }
  }
  const stryd = byId('stryd-duo-next-gen').identification;
  assert.equal(stryd.matched_model_range.min, 26);
  assert.equal(stryd.matched_model_range.max, 27);
  assert.deepEqual(stryd.confirmed_pod_model_numbers, [null, null]);
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  for (const [id, revision, code] of [
    ['espressif-esp-mosaico', 'V1.2', undefined],
    ['raspberry-pi-4-model-b', '1.5', 'd03115'],
    ['raspberry-pi-5', '1.1', 'd04171'],
  ]) {
    const record = byId(id);
    const { meta } = entries.find((entry) => entry.meta.id === id);
    assert.equal(record.configuration.board_revision, revision);
    assert.equal(record.configuration.revision_code, code);
    assert.equal(record.identification.confirmed_unit_model_number, null);
    const row = meta.specGroups
      .flatMap((g) => g.items)
      .find((item) => item.label === '参考修订版');
    assert.ok(row.value.includes(revision));
    if (code) assert.ok(row.value.includes(code));
  }
  const { meta: dock } = entries.find((entry) => entry.meta.id === 'x3-dock');
  const material = dock.specGroups
    .flatMap((g) => g.items)
    .find((item) => item.label === '打印材料');
  assert.match(material.value, /9000HE/);
  assert.ok(
    material.value.includes(byId('x3-dock').configuration.printing_material),
  );
});

test('retail configuration matches have traceable sources and stay distinct from unit readings', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  for (const { directory, meta } of entries.filter(
    (entry) => entry.meta.brand === 'Apple',
  )) {
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    const match = product.identification.matched_retail_part_number;
    const retailItem = meta.specGroups
      .flatMap((group) => group.items)
      .find((item) => item.label.startsWith('零售部件号'));
    if (
      product.identification.retail_part_number_display ===
      'omit_by_owner_request'
    ) {
      assert.equal(retailItem, undefined, meta.id);
      continue;
    }
    if (!match) {
      assert.equal(product.configuration.retail_part_number, null, meta.id);
      assert.equal(retailItem?.value, null, meta.id);
      continue;
    }
    assert.equal(match.status, 'configuration_match', meta.id);
    assert.equal(
      product.configuration.retail_part_number,
      match.value,
      meta.id,
    );
    assert.equal(retailItem?.value, match.value, meta.id);
    assert.equal(retailItem.label, '零售部件号', meta.id);
    assert.equal(
      product.identification.confirmed_unit_model_number,
      null,
      meta.id,
    );
    assert.ok(
      !product.unconfirmed_fields.includes('retail_part_number'),
      meta.id,
    );
    assert.ok(match.basis && match.matched_at, meta.id);
    assert.ok(
      product.field_source_refs['configuration.retail_part_number'].includes(
        match.source_ref,
      ),
      meta.id,
    );
    const source = product.sources[match.source_ref];
    if (meta.id === 'iphone-x-silver') {
      // The retail match is recorded by catalog number, without a public link.
      assert.equal(source.kind, 'retailer_catalog');
      assert.equal(source.publisher, match.publisher);
      assert.equal(source.source_id, '178494');
      assert.equal(source.accessed_at, match.matched_at);
      assert.equal(source.url, undefined);
      assert.equal(match.source_url, undefined);
      assert.ok(meta.specSources.every((item) => item.kind === 'official'));
      continue;
    }
    const published = meta.specSources.find((item) => item.url === source.url);
    assert.ok(published, meta.id);
    assert.equal(published.checkedAt, source.accessed_at, meta.id);
    assert.equal(
      published.kind,
      source.kind === 'retailer_catalog' ? 'retailer' : 'official',
      meta.id,
    );
  }
});

test('the published archive includes completed devices and keeps Pencil and both X3 accessories under their owners', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const models = entries.map((entry) => entry.meta);
  for (const entry of entries) {
    await localAsset(entry.directory, entry.meta.preview);
    for (const file of entry.meta.downloads)
      await localAsset(entry.directory, file.file);
  }
  const appleIds = [
    'iphone-17',
    'macbook-air-15-m5',
    'apple-watch-ultra-2',
    'studio-display-2026',
    'siri-remote-3',
    'ipad-pro-m2-12-9',
    'iphone-13-pro',
    'apple-watch-series-6',
    'airpods-pro-1',
    'airpods-pro-2-lightning',
    'airpods-pro-3',
    'mac-studio-m5-max',
    'airtag-1',
  ];
  for (const id of appleIds) {
    const entry = entries.find((entry) => entry.meta.id === id);
    assert.ok(entry, id);
    assert.equal(entry.meta.brand, 'Apple');
    await localAsset(entry.directory, entry.meta.preview);
    for (const download of entry.meta.downloads)
      await localAsset(entry.directory, download.file);
  }
  assert.ok(devicesIn(models).some((model) => model.id === 'xteink-x3'));
  assert.ok(devicesIn(models).some((model) => model.id === 'm5stack-sticks3'));
  assert.ok(
    devicesIn(models).some((model) => model.id === 'dji-osmo-pocket-3'),
  );
  assert.ok(!devicesIn(models).some((model) => model.id === 'apple-pencil-2'));
  assert.deepEqual(
    accessoriesOf(models, 'ipad-pro-m2-12-9').map((model) => model.id),
    ['apple-pencil-2'],
  );
  const pencil = entries.find((entry) => entry.meta.id === 'apple-pencil-2');
  const pencilProduct = JSON.parse(
    await readFile(resolve(pencil.directory, 'product.json'), 'utf8'),
  );
  assert.equal(pencilProduct.parent_gallery_id, 'ipad-pro-m2-12-9');
  assert.equal(pencilProduct.configuration.retail_part_number, 'MU8F2CH/A');
  assert.deepEqual(
    accessoriesOf(models, 'xteink-x3')
      .map((model) => model.id)
      .sort(),
    ['x3-dock', 'x3-type-c-adapter'],
  );
  const phone = models.find((model) => model.id === 'iphone-17');
  assert.equal(phone.ownership.specification, '黑色 · 512 GB · 国行');
  assert.equal(phone.ownership.acquired, '2025年10月');
  assert.equal(phone.ownership.status, 'active');
  const ipad = models.find((model) => model.id === 'ipad-pro-m2-12-9');
  assert.equal(
    ipad.specGroups
      .find((group) => group.title === '硬件规格')
      .items.find((item) => item.label === '存储容量').value,
    '128 GB',
  );
  // The iPad remains active; iPhone 13 Pro, Series 6 and first-generation AirPods Pro are retired.
  assert.equal(ipad.ownership.status, 'active');
  assert.equal(ipad.ownership.acquired, '2024年8月');
});

test('ESP-Mosaico and its power base keep separate specifications and gallery links', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const models = entries.map(({ meta }) => meta);
  const inventory = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const device = devicesIn(models).find(
    ({ id }) => id === 'espressif-esp-mosaico',
  );
  assert.ok(device);
  const accessories = accessoriesOf(models, device.id);
  assert.deepEqual(
    accessories.map(({ id }) => id),
    ['esp-mosaico-power-base'],
  );
  const [base] = accessories;
  const owner = inventory.products.find(
    (item) => item.gallery_id === device.id,
  );
  const accessory = inventory.owned_accessory_records.find(
    (item) => item.gallery_id === base.id,
  );
  assert.equal(accessory.parent_id, owner.id);
  assert.equal(owner.ownership.quantity, 1);
  assert.equal(device.ownership.specification, 'ESP32-S31');
  assert.equal(device.ownership.specification, owner.ownership.specification);
  assert.equal(accessory.ownership.specification, '磁吸背挂 · USB-C');
  assert.equal(device.ownership.acquired, '2026年11月');
  for (const [model, item] of [
    [device, owner],
    [base, accessory],
  ]) {
    assert.ok(item.has_model);
    const { directory } = entries.find(({ meta }) => meta.id === model.id);
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    assert.deepEqual(product.ownership, item.ownership);
    assert.deepEqual(
      model.downloads.map(({ file }) => file),
      [product.asset.glb, product.asset.blend],
    );
    assert.equal(model.preview, product.asset.glb);
  }
});

test('X3 dock downloads the standalone Blender project and retains the assembly', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const { directory, meta } = entries.find(({ meta }) => meta.id === 'x3-dock');
  const { asset, asset_provenance } = JSON.parse(
    await readFile(resolve(directory, 'product.json'), 'utf8'),
  );
  assert.equal(
    meta.downloads.find((d) => d.label === 'Blender').file,
    asset.blend,
  );
  assert.notEqual(asset.blend, asset_provenance.source_blend);
  await localAsset(directory, asset_provenance.source_blend);
  const blend = await readFile(resolve(directory, asset.blend));
  assert.ok(blend.length <= 15_000_000);
  assert.equal(
    createHash('sha256').update(blend).digest('hex'),
    asset.blend_sha256,
  );
});

// Count the assembled scene. Three expands strips into indexed triangles,
// including repeated indices used to join strips without drawing a face.
async function renderedTriangles(glb) {
  const { scene } = await new GLTFLoader().parseAsync(
    glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
    '',
  );
  let triangles = 0;
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const indices = node.geometry.index.array;
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      if (a !== b && a !== c && b !== c) triangles++;
    }
  });
  return triangles;
}

test('Raspberry Pi boards and accessories keep their variants, dates and model files in sync', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const inventory = JSON.parse(
    await readFile(
      new URL('../docs/records/digital_products.json', import.meta.url),
      'utf8',
    ),
  );
  const list = await readFile(
    new URL('../docs/records/digital_products.md', import.meta.url),
    'utf8',
  );
  const models = entries.map(({ meta }) => meta);
  const boards = devicesIn(models).filter(
    ({ brand }) => brand === 'Raspberry Pi',
  );
  const pi4 = 'raspberry-pi-4-model-b';
  const pi5 = 'raspberry-pi-5';
  assert.deepEqual(
    boards.map(({ id }) => id),
    [pi5, pi4],
  );
  assert.deepEqual(
    accessoriesOf(models, pi4).map(({ id }) => id),
    ['raspberry-pi-4-sense-hat'],
  );
  assert.deepEqual(
    accessoriesOf(models, pi5).map(({ id }) => id),
    ['raspberry-pi-5-active-cooler', 'raspberry-pi-5-m2-hat-plus'],
  );
  const records = [...inventory.products, ...inventory.owned_accessory_records];
  for (const [id, acquired] of [
    [pi4, '2022年11月'],
    ['raspberry-pi-4-sense-hat'],
    [pi5, '2023年12月'],
    ['raspberry-pi-5-active-cooler'],
    ['raspberry-pi-5-m2-hat-plus'],
  ]) {
    const { directory, meta } = entries.find(({ meta }) => meta.id === id);
    const record = records.find(({ gallery_id }) => gallery_id === id);
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    assert.ok(record.has_model, id);
    assert.equal(record.id, product.id);
    assert.equal(product.gallery_id, id);
    assert.equal(record.parent_id, meta.parentId ?? null);
    assert.equal(product.parent_id, meta.parentId);
    assert.ok(list.includes('#' + modelRoute(meta) + ')'), id);
    assert.deepEqual(record.configuration, product.configuration);
    assert.deepEqual(product.ownership, record.ownership);
    const field = (label) =>
      meta.specGroups
        .flatMap(({ items }) => items)
        .find((item) => item.label === label)?.value;
    if (meta.parentId) {
      assert.equal(field('购入时间'), undefined);
      assert.equal(field('使用状态'), undefined);
      if (meta.parentId === pi4) {
        assert.equal(product.configuration.board_revision, 'V2');
        assert.equal(field('硬件版本'), 'V2');
      }
    } else {
      assert.equal(product.ownership.status, 'active');
      assert.equal(product.ownership.quantity, 1);
      assert.equal(product.ownership.acquired, acquired);
      assert.equal(meta.ownership.acquired, acquired);
      assert.equal(meta.ownership.specification, '8 GB 内存');
      assert.equal(product.configuration.memory_gb, 8);
      assert.equal(field('内存'), '8 GB');
    }
    const { asset } = product;
    assert.equal(meta.preview, asset.glb);
    assert.deepEqual(
      meta.downloads.map(({ file }) => file),
      [asset.glb, asset.blend],
    );
    const glb = await readFile(resolve(directory, asset.glb));
    assert.equal(
      createHash('sha256').update(glb).digest('hex'),
      asset.glb_sha256,
    );
    const doc = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
    assert.equal(await renderedTriangles(glb), asset.triangle_count, id);
    if (id === pi5) {
      assert.ok(glb.length <= 15_000_000);
      assert.deepEqual(doc.extensionsRequired, ['KHR_mesh_quantization']);
      assert.equal(doc.meshes.length, asset.mesh_count);
      assert.equal(
        doc.nodes.filter((n) => n.mesh != null).length,
        asset.mesh_instances,
      );
      const { source_glb, source_glb_sha256 } = product.asset_provenance;
      const source = await readFile(resolve(directory, source_glb));
      assert.equal(
        createHash('sha256').update(source).digest('hex'),
        source_glb_sha256,
      );
      assert.equal(await renderedTriangles(source), asset.triangle_count);
    }
    if (product.asset_provenance.license)
      assert.match(doc.asset.extras.license, /Permission is hereby granted/);
  }
});
