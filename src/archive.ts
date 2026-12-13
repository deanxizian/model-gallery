import type { ArchiveFilter, GalleryModel, Ownership } from './types';

export function ownedSpecification(ownership?: Ownership) {
  return (
    ownership?.specification ??
    ([ownership?.color, ownership?.configuration].filter(Boolean).join(' · ') ||
      undefined)
  );
}

// Keep the full free-text record in the details, and derive the short label here.
export function librarySpecification(model: GalleryModel) {
  const parts = (ownedSpecification(model.ownership) || model.subtitle)
    .split(/\s*·\s*|\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  const ram = parts.find((part) => /^\d+ (GB|TB) (统一)?内存$/.test(part));
  const ssd = parts.find((part) => /^\d+ (GB|TB) SSD$/.test(part));
  if (ram && ssd)
    return [ram.replace(/ (统一)?内存$/, ''), ssd.replace(/ SSD$/, '')].join(
      ' · ',
    );
  return parts
    .slice(0, 2)
    .map((part) => part.replace(/^原装随附\s*/, ''))
    .join(' · ');
}

function acquisitionDateKey(value?: string) {
  const date = value
    ?.trim()
    .replace(/^约\s*/, '')
    .replace('年', '-')
    .replace('月', '-')
    .replace(/日$/, '')
    .replace(/-$/, '')
    .match(/^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/);
  if (!date) return 0;
  const year = Number(date[1]);
  const month = date[2] === undefined ? 0 : Number(date[2]);
  const day = date[3] === undefined ? 0 : Number(date[3]);
  if (
    year < 1000 ||
    (date[2] !== undefined && (month < 1 || month > 12)) ||
    (date[3] !== undefined &&
      (day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()))
  )
    return 0;
  return year * 10000 + month * 100 + day;
}

// Stable sorting preserves the catalog order for equal or unknown dates.
// Accessories retain their own order within their product.
export const devicesIn = (models: GalleryModel[]) =>
  models
    .filter((model) => !model.parentId)
    .sort(
      (a, b) =>
        acquisitionDateKey(b.ownership?.acquired) -
        acquisitionDateKey(a.ownership?.acquired),
    );

export const accessoriesOf = (models: GalleryModel[], deviceId: string) =>
  models.filter((model) => model.parentId === deviceId);

export const modelRoute = (model: GalleryModel) =>
  model.parentId ? `${model.parentId}/${model.id}` : model.id;

export const brandsIn = (models: GalleryModel[]) => [
  ...new Set(
    devicesIn(models).flatMap((model) => (model.brand ? [model.brand] : [])),
  ),
];

// Keep the list label and the full product name searchable with or without separators.
const searchText = (value: string) =>
  value.trim().replaceAll(' · ', ' ').toLocaleLowerCase();

// One library row per device. For accessory-only matches, preview the first
// result and show the matching names under their shared owner.
export function searchTargets(
  device: GalleryModel,
  accessories: GalleryModel[],
  query: string,
) {
  const term = searchText(query);
  if (!term) return [device];
  const candidates = [device, ...accessories];
  const exact = candidates.find(
    (model) => model.id === term || searchText(model.name) === term,
  );
  if (exact) return [exact];
  const matches = candidates.filter((model) =>
    searchText(
      [model.id, model.name, model.subtitle, model.category, model.brand].join(
        ' ',
      ),
    ).includes(term),
  );
  return matches[0] === device ? [device] : matches;
}

export function filterDevices(
  models: GalleryModel[],
  filter: ArchiveFilter,
  query: string,
  brand = '',
) {
  return devicesIn(models).filter((device) => {
    if (brand && device.brand !== brand) return false;
    if (filter !== 'all' && (device.ownership?.status ?? 'unknown') !== filter)
      return false;
    return (
      !query ||
      searchTargets(device, accessoriesOf(models, device.id), query).length > 0
    );
  });
}

export function archiveSelection(
  models: GalleryModel[],
  selectedId: string,
  visibleDevices = devicesIn(models),
  query = '',
) {
  const requested = models.find(
    (model) => model.id === selectedId || modelRoute(model) === selectedId,
  );
  const device =
    visibleDevices.find(
      (model) => model.id === (requested?.parentId ?? requested?.id),
    ) ?? visibleDevices[0];
  if (!device) return undefined;
  if (query.trim()) {
    const [match] = searchTargets(
      device,
      accessoriesOf(models, device.id),
      query,
    );
    if (match) return { device, model: match };
  }
  const model =
    requested?.id === device.id || requested?.parentId === device.id
      ? requested
      : device;
  return { device, model };
}
