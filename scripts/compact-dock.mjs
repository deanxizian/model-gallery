import { Extension, NodeIO, Primitive } from '@gltf-transform/core';

// KHR_mesh_quantization only declares the integer vertex format. There is
// no extension payload, decoder, or transform on the float32 positions.
class MeshQuantization extends Extension {
  static EXTENSION_NAME = 'KHR_mesh_quantization';
  extensionName = MeshQuantization.EXTENSION_NAME;
  write() {
    return this;
  }
}

const maxVertices = 65535; // 0xffff is reserved for primitive restart.

// Map each STL corner to its first bit-identical occurrence. Include the
// normal in the key so welding cannot smooth over a crease on the socket.
function weld(positions, normals) {
  const bits = (a) => new Uint32Array(a.buffer, a.byteOffset, a.length);
  const p = bits(positions);
  const n = bits(normals);
  const count = p.length / 3;
  const table = new Uint32Array(2 ** Math.ceil(Math.log2(count * 1.25)));
  const mask = table.length - 1;
  const ids = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const j = i * 3;
    let hash = 17;
    for (let k = j; k < j + 3; k++) {
      hash = Math.imul(hash ^ p[k], 16777619);
      hash = Math.imul(hash ^ n[k], 16777619);
    }
    let slot = (hash ^ (hash >>> 16)) & mask;
    while (table[slot]) {
      const a = (table[slot] - 1) * 3;
      if (
        p[a] === p[j] &&
        p[a + 1] === p[j + 1] &&
        p[a + 2] === p[j + 2] &&
        n[a] === n[j] &&
        n[a + 1] === n[j + 1] &&
        n[a + 2] === n[j + 2]
      )
        break;
      slot = (slot + 1) & mask;
    }
    table[slot] ||= i + 1;
    ids[i] = table[slot] - 1;
  }
  return ids;
}

// Group neighbouring faces so few vertices are repeated across 16-bit
// batches. Only the sort keys use a grid. No coordinates are snapped.
function spatialOrder(positions, min, max) {
  const count = positions.length / 9;
  const keys = new Uint32Array(count);
  const scale = 1023 / (3 * Math.max(...max.map((v, i) => v - min[i])));
  for (let face = 0; face < count; face++) {
    for (let axis = 0; axis < 3; axis++) {
      const j = face * 9 + axis;
      const sum = positions[j] + positions[j + 3] + positions[j + 6];
      const cell = Math.floor((sum - 3 * min[axis]) * scale);
      keys[face] = keys[face] * 1024 + cell;
    }
  }
  const order = Uint32Array.from({ length: count }, (_, i) => i);
  return order.sort((i, j) => keys[i] - keys[j]);
}

const next = (e) => (e % 3 === 2 ? e - 2 : e + 1);
const prev = (e) => (e % 3 === 0 ? e + 2 : e - 1);

function stripIndices(triangles) {
  // Pair directed edges that have opposite winding.
  const edges = new Map();
  const opposite = new Int32Array(triangles.length).fill(-1);
  for (let e = 0; e < triangles.length; e++) {
    const a = triangles[e],
      b = triangles[next(e)];
    const reverse = b * 65536 + a;
    const other = edges.get(reverse);
    if (other === undefined) edges.set(a * 65536 + b, e);
    else {
      opposite[e] = other;
      opposite[other] = e;
      edges.delete(reverse);
    }
  }

  // Try all three starting edges and commit the longest path. A positive
  // visit stamp belongs to one trial, -1 means permanently consumed.
  const marks = new Int32Array(triangles.length / 3);
  function trace(seed) {
    const faces = [Math.floor(seed / 3)];
    const strip = [
      triangles[prev(seed)],
      triangles[seed],
      triangles[next(seed)],
    ];
    const stamp = seed + 1;
    marks[faces[0]] = stamp;
    let edge = opposite[seed];
    while (edge !== -1) {
      const face = Math.floor(edge / 3);
      if (marks[face] === -1 || marks[face] === stamp) break;
      marks[face] = stamp;
      faces.push(face);
      strip.push(triangles[prev(edge)]);
      edge = opposite[faces.length % 2 === 0 ? prev(edge) : next(edge)];
    }
    return { faces, strip };
  }

  const output = [];
  for (let i = 0; i < triangles.length; i += 3) {
    if (marks[i / 3] === -1) continue;
    let best = trace(i);
    for (const e of [i + 1, i + 2]) {
      const candidate = trace(e);
      if (candidate.faces.length > best.faces.length) best = candidate;
    }
    for (const face of best.faces) marks[face] = -1;
    // Repeat the two endpoints to skip between strips without drawing a
    // bridging face. Each new strip must start at even parity.
    if (output.length) {
      output.push(output.at(-1), best.strip[0]);
      if (output.length % 2) output.push(best.strip[0]);
    }
    for (const index of best.strip) output.push(index);
  }
  return new Uint16Array(output);
}

// The caller has already written the original STL preview for cached URLs.
// Reuse its material, scene and coordinate system for the active preview.
export async function compactDock(document) {
  const root = document.getRoot();
  const mesh = root.listMeshes()[0];
  const source = mesh.listPrimitives()[0];
  const position = source.getAttribute('POSITION');
  const normal = source.getAttribute('NORMAL');
  const xyz = position.getArray(),
    normals = normal.getArray();
  const order = spatialOrder(xyz, position.getMin([]), position.getMax([]));
  const ids = weld(xyz, normals);
  const buffer = position.getBuffer();
  const accessor = (type, data) =>
    document.createAccessor().setType(type).setArray(data).setBuffer(buffer);

  let face = 0;
  while (face < order.length) {
    const local = new Map(),
      triangles = [],
      points = [],
      directions = [];
    // Leave space for three new vertices rather than splitting a face.
    while (face < order.length && local.size <= maxVertices - 3) {
      const first = order[face++] * 3;
      for (let i = first; i < first + 3; i++) {
        const id = ids[i];
        if (!local.has(id)) {
          local.set(id, local.size);
          for (let k = 3 * id; k < 3 * id + 3; k++) {
            points.push(xyz[k]);
            directions.push(Math.round(normals[k] * 32767));
          }
        }
        triangles.push(local.get(id));
      }
    }
    mesh.addPrimitive(
      document
        .createPrimitive()
        .setMode(Primitive.Mode.TRIANGLE_STRIP)
        .setAttribute('POSITION', accessor('VEC3', new Float32Array(points)))
        .setAttribute(
          'NORMAL',
          accessor('VEC3', new Int16Array(directions)).setNormalized(true),
        )
        .setIndices(accessor('SCALAR', stripIndices(triangles)))
        .setMaterial(source.getMaterial()),
    );
  }
  source.dispose();
  position.dispose();
  normal.dispose();
  document.createExtension(MeshQuantization).setRequired(true);
  return new NodeIO()
    .registerExtensions([MeshQuantization])
    .writeBinary(document);
}
