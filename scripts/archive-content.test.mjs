import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readModelEntries, localAsset } from './catalog-lib.mjs';
import { devicesIn, accessoriesOf } from '../src/archive.ts';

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
  assert.equal(owner.ownership.quantity, 2);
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
