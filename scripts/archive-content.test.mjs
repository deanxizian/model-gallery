import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readModelEntries, localAsset } from './catalog-lib.mjs';
import { devicesIn, accessoriesOf, modelRoute } from '../src/archive.ts';

test('product records contain only owned capacities and reference published assets', async () => {
  const entries = await readModelEntries(
    fileURLToPath(new URL('../public/models', import.meta.url)),
  );
  const storageGB = {
    'iphone-17': 512,
    'iphone-13-pro': 256,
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

test('silver iPhone X keeps the original variant, estimated month and attributed downloads', async () => {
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
  assert.equal(product.configuration.storage, null);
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
  for (const item of [...products, ...accessories].filter(
    (item) => item.gallery_id,
  )) {
    const meta = gallery.get(item.gallery_id);
    assert.ok(meta, item.id);
    assert.ok(item.has_model, item.id);
    assert.ok(list.includes('#' + modelRoute(meta) + ')'), item.id);
    if (item.id === 'iphone-x-silver')
      assert.deepEqual(item.ownership, meta.ownership);
  }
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
  const pencilRecord = pencil.meta.specGroups.find(
    (group) => group.title === '拥有记录',
  );
  const statuses = { active: '在役', retired: '已退役', unknown: '待确认' };
  assert.equal(
    pencilRecord.items.find((item) => item.label === '使用状态')?.value,
    statuses[pencilProduct.ownership.status],
  );
  assert.equal(
    pencilRecord.items.find((item) => item.label === '购入时间')?.value,
    pencilProduct.ownership.acquired,
  );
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

test('ESP-Mosaico and its power base keep separate ownership and gallery links', async () => {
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
  assert.equal(device.ownership.specification, 'ESP32-S31 · 1 台');
  assert.equal(device.ownership.specification, owner.ownership.specification);
  assert.equal(accessory.ownership.quantity, 1);
  assert.equal(device.ownership.acquired, '2026年11月');
  const record = base.specGroups.find(({ title }) => title === '拥有记录');
  assert.equal(
    record.items.find(({ label }) => label === '购入时间').value,
    '2026年12月',
  );
  for (const [model, item] of [
    [device, owner],
    [base, accessory],
  ]) {
    assert.ok(item.has_model);
    const { directory } = entries.find(({ meta }) => meta.id === model.id);
    const product = JSON.parse(
      await readFile(resolve(directory, 'product.json'), 'utf8'),
    );
    for (const field of ['acquired', 'quantity', 'status'])
      assert.equal(product.ownership[field], item.ownership[field]);
    assert.deepEqual(
      model.downloads.map(({ file }) => file),
      [product.asset.glb, product.asset.blend],
    );
    assert.equal(model.preview, product.asset.glb);
  }
});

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
    ['raspberry-pi-4-sense-hat', '2022年11月'],
    [pi5, '2023年12月'],
    ['raspberry-pi-5-active-cooler', '2023年12月'],
    ['raspberry-pi-5-m2-hat-plus', '约2024年7月'],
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
    for (const { ownership } of [record, product]) {
      assert.equal(ownership.status, 'active');
      assert.equal(ownership.quantity, 1);
      assert.equal(ownership.acquired, acquired);
    }
    const field = (label) =>
      meta.specGroups
        .flatMap(({ items }) => items)
        .find((item) => item.label === label)?.value;
    if (meta.parentId) {
      assert.equal(field('购入时间'), acquired);
      assert.equal(field('使用状态'), '在役');
      if (meta.parentId === pi4) {
        assert.equal(product.configuration.board_revision, 'V2');
        assert.equal(field('硬件版本'), 'V2');
      }
    } else {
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
    const triangles = doc.meshes
      .flatMap(({ primitives }) => primitives)
      .reduce(
        (total, { indices }) => total + doc.accessors[indices].count / 3,
        0,
      );
    assert.equal(asset.triangle_count, triangles, id);
    if (product.asset_provenance.license)
      assert.match(doc.asset.extras.license, /Permission is hereby granted/);
  }
});
