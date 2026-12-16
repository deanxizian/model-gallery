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
  getX(index: number): number;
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

// Both mouldings end at ±28.65 mm in local X. Leave the rounded edges and
// the perpendicular walls of the microphone bores alone.
function flattenEnd(mesh: Mesh, side: 1 | -1) {
  const original = mesh.geometry;
  const copy = original.clone();
  const { position, normal } = copy.attributes;
  for (let i = 0; i < position.count; i++) {
    if (
      Math.abs(position.getX(i) - side * 0.02865) < 1e-7 &&
      side * normal.getX(i) > 0.95
    ) {
      normal.setXYZ(i, side, 0, 0);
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
  if (!['dji-osmo-nano', 'xteink-x3', 'x3-type-c-adapter'].includes(id)) return;
  const restore: Array<() => void> = [];
  scene.model.traverse((mesh: Mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.userData.name;
    if (id === 'dji-osmo-nano') {
      if (name === 'Camera • housing') restore.push(flattenEnd(mesh, 1));
      if (name === 'Dock • drawn corners') restore.push(flattenEnd(mesh, -1));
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
