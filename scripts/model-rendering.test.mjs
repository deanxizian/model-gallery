import test from 'node:test';
import assert from 'node:assert/strict';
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
