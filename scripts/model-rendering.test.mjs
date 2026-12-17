import test from 'node:test';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import {
  Group,
  Mesh,
  PerspectiveCamera,
  Sphere,
  Vector3,
  BufferAttribute,
} from 'three';
import { installModelRendering } from '../src/modelRendering.ts';

function viewerFor(id, ...meshes) {
  const camera = new PerspectiveCamera(30, 1, 0.001, 1);
  camera.position.z = 0.2;
  const target = new Vector3();
  const scene = {
    model: new Group(),
    camera,
    boundingSphere: new Sphere(new Vector3(), 0.05),
    getDynamicTarget: () => target,
    queueRender() {},
  };
  for (const mesh of meshes) scene.model.add(mesh);
  const renderer = {};
  let pass;
  const dispose = installModelRendering(
    {
      registerEffectComposer(composer) {
        pass = composer;
        composer.setRenderer(renderer);
        composer.setMainCamera(camera);
        composer.setMainScene(scene);
      },
      unregisterEffectComposer() {
        pass = undefined;
      },
    },
    id,
  );
  return {
    camera,
    target,
    dispose,
    draw(render) {
      renderer.render = render;
      pass.render();
    },
  };
}

test('the colour pass gains depth precision without clipping on zoom or pan', () => {
  const { camera, target, draw, dispose } = viewerFor('beelink-eq13-n100');
  const original = camera.projectionMatrix.clone();
  draw((scene, active) => {
    assert.equal(active.near, 0.05);
    assert.notDeepEqual(active.projectionMatrix, original);
  });
  assert.equal(camera.near, 0.001);
  assert.deepEqual(camera.projectionMatrix, original);
  target.x = 0.14;
  draw((scene, active) => assert.ok(active.near > 0.001 && active.near < 0.01));
  camera.position.z = 0.04;
  target.x = 0;
  draw((scene, active) => assert.equal(active.near, 0.001));
  dispose();
});

test('flush X3 inserts win depth ties without changing shared materials', () => {
  for (const [model, name] of [
    ['xteink-x3', 'Top key well | Power.001'],
    ['x3-type-c-adapter', 'Adapter | Stadium end cap left'],
    ['x3-type-c-adapter', 'Adapter | Stadium end cap right'],
  ]) {
    const insert = new Mesh();
    const neighbour = insert.clone();
    insert.userData.name = name;
    const { dispose } = viewerFor(model, insert, neighbour);
    assert.equal(neighbour.material.polygonOffset, false);
    assert.ok(
      insert.material.polygonOffset && insert.material.polygonOffsetUnits < 0,
    );
    assert.ok(insert.material.polygonOffsetFactor < 0);
    dispose();
    assert.equal(insert.material, neighbour.material);
  }
});

test('EQ13 keeps the USB-C panel and the other three walls flat up to the cutouts', async () => {
  const doc = await new NodeIO().read(
    'public/models/beelink-eq13-n100/零刻 EQ13.glb',
  );
  const shell = doc
    .getRoot()
    .listNodes()
    .find((node) => node.getName() === 'Housing • curved corners');
  const part = shell.getMesh().listPrimitives()[0];
  const mesh = new Mesh();
  mesh.userData.name = shell.getName();
  const position = part.getAttribute('POSITION').getArray();
  const normals = part.getAttribute('NORMAL').getArray();
  mesh.geometry.setAttribute('position', new BufferAttribute(position, 3));
  mesh.geometry.setAttribute('normal', new BufferAttribute(normals, 3));

  // Derive the expected normals from planar triangles. Port walls can share
  // the same coordinates as the outer surface, but use separate vertices.
  const expected = normals.slice();
  const indices = part.getIndices().getArray();
  for (const axis of [0, 2]) {
    for (const side of [-1, 1]) {
      let triangles = 0;
      for (let i = 0; i < indices.length; i += 3) {
        const face = indices.subarray(i, i + 3);
        if (
          !face.every(
            (index) =>
              Math.abs(position[3 * index + axis] - side * 0.063) < 1e-7,
          )
        )
          continue;
        triangles++;
        for (const index of face) {
          expected.fill(0, 3 * index, 3 * index + 3);
          expected[3 * index + axis] = side;
        }
      }
      assert.ok(triangles > 0);
    }
  }
  const { dispose } = viewerFor('beelink-eq13-n100', mesh);
  assert.deepEqual(mesh.geometry.attributes.normal.array, expected);
  assert.deepEqual(mesh.geometry.attributes.position.array, position);
  dispose();
  assert.equal(mesh.geometry.attributes.normal.array, normals);
});

test('Nano only flattens the two outward planes, preserving bore and bevel normals', () => {
  for (const [name, side] of [
    ['Camera • housing', 1],
    ['Dock • drawn corners', -1],
  ]) {
    const mesh = new Mesh();
    mesh.userData.name = name;
    const original = mesh.geometry;
    const x = side * 0.02865;
    original.setAttribute(
      'position',
      new BufferAttribute(
        new Float32Array([x, 0, 0, x, 1, 0, x * 0.99, 0, 0]),
        3,
      ),
    );
    const values = [side * 32400, 4890, 0, 0, 32767, 0, side * 32400, 4890, 0];
    original.setAttribute(
      'normal',
      new BufferAttribute(new Int16Array(values), 3, true),
    );
    const { dispose } = viewerFor('dji-osmo-nano', mesh);
    assert.deepEqual(
      [...mesh.geometry.attributes.normal.array],
      [side * 32767, 0, 0, ...values.slice(3)],
    );
    dispose();
    assert.equal(mesh.geometry, original);
    assert.deepEqual([...original.attributes.normal.array], values);
  }
});
