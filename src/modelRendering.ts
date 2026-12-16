import type { ModelViewerElement } from '@google/model-viewer';

type Composer = Parameters<ModelViewerElement['registerEffectComposer']>[0];
type Scene = Parameters<Composer['setMainScene']>[0];
type Mesh = {
  isMesh: boolean;
  userData: { name?: string };
  geometry: {
    clone(): Mesh['geometry'];
    attributes: Record<string, Attribute>;
    dispose(): void;
  };
  material: {
    clone(): Mesh['material'];
    polygonOffset: boolean;
    polygonOffsetFactor: number;
    polygonOffsetUnits: number;
    dispose(): void;
  };
};
type Attribute = {
  count: number;
  getComponent(index: number, axis: number): number;
  setXYZ(index: number, x: number, y: number, z: number): void;
};

// Orbit distance is measured from the current pan target. Keep the entire
// bounding sphere in view, even when the turntable rotates off centre.
function nearPlane(
  original: number,
  distance: number,
  radius: number,
  pan: number,
) {
  const clearance = distance - radius - pan;
  return Math.max(original, Math.min(distance / 4, clearance / 2));
}

// Match an outward-facing plane in mesh-local metres. The normal check
// excludes the inside walls of ports and bores that meet the same plane.
type Wall = [axis: 'x' | 'z', coordinate: number];
function flattenWalls(mesh: Mesh, ...walls: Wall[]) {
  const original = mesh.geometry;
  const copy = original.clone();
  const { position, normal } = copy.attributes;
  for (const [axis, coordinate] of walls) {
    const component = axis === 'x' ? 0 : 2;
    const side = Math.sign(coordinate);
    for (let i = 0; i < position.count; i++) {
      if (
        Math.abs(position.getComponent(i, component) - coordinate) < 1e-7 &&
        side * normal.getComponent(i, component) > 0.95
      ) {
        normal.setXYZ(i, axis === 'x' ? side : 0, 0, axis === 'z' ? side : 0);
      }
    }
  }
  mesh.geometry = copy;
  return () => {
    mesh.geometry = original;
    copy.dispose();
  };
}

// Flush inserts need a small slope bias too when viewed edge-on. Keep the
// bias local to the insert so it can't pull other black parts through the case.
function preferInsert(mesh: Mesh) {
  const original = mesh.material;
  const copy = original.clone();
  copy.polygonOffset = true;
  copy.polygonOffsetFactor = -0.1;
  copy.polygonOffsetUnits = -4;
  mesh.material = copy;
  return () => {
    mesh.material = original;
    copy.dispose();
  };
}

function prepareSurfaces(scene: Scene, id: string) {
  if (
    ![
      'beelink-eq13-n100',
      'dji-osmo-nano',
      'xteink-x3',
      'x3-type-c-adapter',
    ].includes(id)
  )
    return;
  const restore: Array<() => void> = [];
  scene.model.traverse((mesh: Mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.userData.name;
    if (id === 'beelink-eq13-n100' && name === 'Housing • curved corners') {
      restore.push(
        flattenWalls(
          mesh,
          ['x', -0.063],
          ['x', 0.063],
          ['z', -0.063],
          ['z', 0.063],
        ),
      );
    }
    if (id === 'dji-osmo-nano') {
      if (name === 'Camera • housing')
        restore.push(flattenWalls(mesh, ['x', 0.02865]));
      if (name === 'Dock • drawn corners')
        restore.push(flattenWalls(mesh, ['x', -0.02865]));
    }
    if (
      (id === 'xteink-x3' && name === 'Top key well | Power.001') ||
      (id === 'x3-type-c-adapter' &&
        (name === 'Adapter | Stadium end cap left' ||
          name === 'Adapter | Stadium end cap right'))
    ) {
      restore.push(preferInsert(mesh));
    }
  });
  return () => restore.forEach((undo) => undo());
}

// Use model-viewer's existing WebGL renderer, viewport and shadow pass.
// Only tighten the projection during the single colour draw.
export function installModelRendering(viewer: ModelViewerElement, id: string) {
  let renderer: Parameters<Composer['setRenderer']>[0];
  let scene: Scene;
  let restore: (() => void) | undefined;
  viewer.registerEffectComposer({
    setRenderer(value) {
      renderer = value;
    },
    setMainScene(value) {
      scene = value;
      restore = prepareSurfaces(scene, id);
      scene.queueRender();
    },
    setMainCamera() {},
    setSize() {},
    beforeRender() {},
    render() {
      const { camera, boundingSphere } = scene;
      const original = camera.near;
      const next = nearPlane(
        original,
        camera.position.length(),
        boundingSphere.radius,
        boundingSphere.center.distanceTo(scene.getDynamicTarget()),
      );
      renderer.autoClear = true;
      renderer.toneMapping = scene.toneMapping;
      try {
        camera.near = next;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      } finally {
        camera.near = original;
        camera.updateProjectionMatrix();
      }
    },
  });
  return () => {
    viewer.unregisterEffectComposer();
    restore?.();
  };
}
