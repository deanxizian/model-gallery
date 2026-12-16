import assert from 'node:assert/strict';
import test from 'node:test';
import { Document } from '@gltf-transform/core';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { compactDock } from './compact-dock.mjs';

async function roundTrip(points, normals) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const attribute = (values) =>
    doc.createAccessor().setType('VEC3').setBuffer(buffer).setArray(values);
  const primitive = doc
    .createPrimitive()
    .setAttribute('POSITION', attribute(points))
    .setAttribute('NORMAL', attribute(normals))
    .setMaterial(doc.createMaterial('White matte'));
  const mesh = doc.createMesh('X3').addPrimitive(primitive);
  doc.createScene().addChild(doc.createNode().setMesh(mesh));
  const bytes = await compactDock(doc);
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const parts = [];
  scene.traverse((o) => {
    if (o.isMesh) {
      assert.equal(o.material.name, 'White matte');
      parts.push(o.geometry);
    }
  });
  return parts;
}

function* visibleFaces(geometry) {
  // Three.js expands strips to indexed triangles, including zero-area joins.
  const { array } = geometry.index;
  for (let i = 0; i < array.length; i += 3) {
    const a = array[i],
      b = array[i + 1],
      c = array[i + 2];
    if (a !== b && b !== c && a !== c) yield [a, b, c];
  }
}

test('dock strips preserve winding, separate surfaces and sharp normals in Three.js', async () => {
  const a = [0, 0, 0],
    b = [1, 0, 0],
    c = [0, 1, 0],
    d = [1, 1, 0],
    e = [2, 0, 0],
    f = [0, 0, 1];
  const faces = [
    [a, b, c],
    [c, b, d],
    [d, b, e],
    [b, a, f],
    [
      [4, 0, 0],
      [5, 0, 0],
      [4, 1, 0],
    ],
  ];
  const normals = faces.map((_, i) => (i === 3 ? [0, 1, 0] : [0, 0, 1]));
  const [geometry] = await roundTrip(
    new Float32Array(faces.flat(2)),
    new Float32Array(normals.flatMap((n) => [...n, ...n, ...n])),
  );
  const { position, normal } = geometry.attributes;
  assert.equal(position.count, 11);
  assert.equal(normal.normalized, true);
  const read = (attr, i) => [attr.getX(i), attr.getY(i), attr.getZ(i)];
  // Cyclic permutations are equivalent, reversed triangles are not.
  const key = (v) =>
    [v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]]
      .map((t) => JSON.stringify(t))
      .sort()[0];
  const actual = Array.from(visibleFaces(geometry), (face) =>
    key(face.map((i) => [read(position, i), read(normal, i)])),
  );
  const expected = faces.map((face, i) =>
    key(face.map((p) => [p, normals[i]])),
  );
  assert.deepEqual(actual.sort(), expected.sort());
});

test('dock batches never wrap a 16-bit index or bridge two disjoint strips', async () => {
  const count = 21847;
  const xyz = new Float32Array(count * 9),
    normals = new Float32Array(xyz.length);
  for (let t = 0; t < count; t++) {
    const x = t * 2;
    xyz.set([x, 0, 0, x + 1, 0, 0, x, 1, 0], t * 9);
    normals.set([0, 0, 1, 0, 0, 1, 0, 0, 1], t * 9);
  }
  const parts = await roundTrip(xyz, normals);
  assert.equal(parts.length, 2);
  const seen = new Set();
  for (const geometry of parts) {
    const { position } = geometry.attributes;
    assert.ok(position.count <= 65535);
    for (const face of visibleFaces(geometry)) {
      const x = face.map((i) => position.getX(i)),
        y = face.map((i) => position.getY(i));
      assert.equal(
        (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]),
        1,
      );
      const id = Math.min(...x) / 2;
      assert.ok(Number.isInteger(id) && id >= 0 && id < count && !seen.has(id));
      seen.add(id);
    }
  }
  assert.equal(seen.size, count);
});
