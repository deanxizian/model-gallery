import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Box, ChevronDown, Search, X } from 'lucide-react';
import {
  assetUrl,
  statusLabels,
  type ArchiveFilter,
  type GalleryModel,
} from '../types';
import {
  accessoriesOf,
  brandsIn,
  devicesIn,
  librarySpecification,
  searchTargets,
} from '../archive';

// Scroll only the device list. scrollIntoView would also move the page on mobile.
function revealDevice(row: HTMLButtonElement) {
  const list = row.parentElement;
  if (!list) return;
  const card = row.getBoundingClientRect();
  const viewport = list.getBoundingClientRect();
  if (list.scrollWidth > list.clientWidth) {
    list.scrollLeft +=
      card.left - viewport.left - (list.clientWidth - card.width) / 2;
  } else if (card.top < viewport.top) {
    list.scrollTop += card.top - viewport.top;
  } else if (card.bottom > viewport.bottom) {
    list.scrollTop += card.bottom - viewport.bottom;
  }
}

interface Props {
  models: GalleryModel[];
  filtered: GalleryModel[];
  selectedId: string;
  filter: ArchiveFilter;
  query: string;
  brand: string;
  onFilter: (filter: ArchiveFilter) => void;
  onQuery: (query: string) => void;
  onBrand: (brand: string) => void;
  onSelect: (id: string) => void;
}
export default function ModelLibrary({
  models,
  filtered,
  selectedId,
  filter,
  query,
  brand,
  onFilter,
  onQuery,
  onBrand,
  onSelect,
}: Props) {
  const [brandsOpen, setBrandsOpen] = useState(false);
  const brandId = useId();
  const brandToggle = useRef<HTMLButtonElement>(null);
  const selectedRow = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const row = selectedRow.current;
    if (!row?.parentElement) return;
    revealDevice(row);
    const observer = new ResizeObserver(() => revealDevice(row));
    observer.observe(row.parentElement);
    return () => observer.disconnect();
  }, [selectedId, filter, brand, query]);

  function closeBrands() {
    setBrandsOpen(false);
    brandToggle.current?.focus({ preventScroll: true });
  }

  function chooseBrand(value: string) {
    onBrand(value);
    if (brandsOpen) closeBrands();
  }

  const devices = devicesIn(models);
  const filters: { id: ArchiveFilter; label: string }[] = [
    { id: 'all', label: '全部' },
    ...(['active', 'retired', 'unknown'] as const).map((status) => ({
      id: status,
      label: statusLabels[status],
    })),
  ];
  return (
    <aside className="library" aria-label="我的设备">
      <div className="library-heading">
        <h1>
          <a href={import.meta.env.BASE_URL} aria-label="我的设备首页">
            我的设备
          </a>
        </h1>
        <span aria-label={`${filtered.length} 件设备`}>
          {filtered.length} 件
        </span>
      </div>
      <div className="search-field">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          aria-label="搜索设备或配件"
          placeholder="搜索设备或配件"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
        {query && (
          <button
            className="clear-search"
            aria-label="清除搜索"
            onClick={() => onQuery('')}
          >
            <X size={17} />
          </button>
        )}
      </div>
      <div
        className="library-filters"
        onKeyDown={(event) => {
          if (brandsOpen && event.key === 'Escape') closeBrands();
        }}
      >
        <div className="filter-row" role="group" aria-label="按使用状态筛选">
          <span className="filter-label" aria-hidden="true">
            状态
          </span>
          <div className="filter-options">
            {filters
              .filter(
                (item) =>
                  item.id !== 'unknown' ||
                  devices.some(
                    (device) =>
                      (device.ownership?.status ?? 'unknown') === 'unknown',
                  ) ||
                  filter === item.id,
              )
              .map((item) => (
                <button
                  key={item.id}
                  aria-pressed={filter === item.id}
                  aria-label={item.id === 'all' ? '全部状态' : item.label}
                  onClick={() => onFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
          </div>
        </div>
        <button
          ref={brandToggle}
          className={brand ? 'brand-toggle filtered' : 'brand-toggle'}
          aria-label={`品牌筛选，当前${brand || '全部品牌'}`}
          aria-expanded={brandsOpen}
          aria-controls={brandId}
          onClick={() => setBrandsOpen((open) => !open)}
        >
          {brand || '全部品牌'}
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <div
          id={brandId}
          className="filter-row brand-filter"
          role="group"
          aria-label="按品牌筛选"
        >
          <span className="filter-label" aria-hidden="true">
            品牌
          </span>
          <div className="filter-options">
            <button
              aria-label="全部品牌"
              aria-pressed={brand === ''}
              onClick={() => chooseBrand('')}
            >
              全部
            </button>
            {brandsIn(models).map((name) => (
              <button
                key={name}
                aria-pressed={brand === name}
                onClick={() => chooseBrand(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <nav className="model-list" aria-label="选择设备">
        {filtered.map((model, index) => {
          const accessories = accessoriesOf(models, model.id);
          const matches = searchTargets(model, accessories, query);
          const target = matches[0] ?? model;
          const variant = target.parentId
            ? matches.map((item) => item.name).join('、')
            : librarySpecification(model);
          const selected = model.id === selectedId;
          const thumbnail = model.thumbnail ?? model.poster;
          return (
            <button
              key={model.id}
              ref={selected ? selectedRow : undefined}
              className={`model-row ${selected ? 'selected' : ''}`}
              aria-pressed={selected}
              aria-label={
                target.parentId ? `${model.name} · ${variant}` : model.name
              }
              onClick={() => onSelect(target.id)}
            >
              <span className="thumbnail">
                {thumbnail ? (
                  <img
                    src={assetUrl(thumbnail)}
                    alt=""
                    width={76}
                    height={76}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    decoding="async"
                  />
                ) : (
                  <Box size={34} />
                )}
              </span>
              <span className="model-label">
                <strong>
                  {model.name
                    .replaceAll(' · ', ' ')
                    .replace(/(\d) 英寸/g, '$1\u00a0英寸')}
                </strong>
                <span
                  className={
                    target.parentId
                      ? 'model-variant accessory-match'
                      : 'model-variant'
                  }
                >
                  {variant}
                </span>
                <span className="product-status">
                  <span className="device-status">
                    <i
                      className={`status-dot ${model.ownership?.status ?? 'unknown'}`}
                    />
                    {statusLabels[model.ownership?.status ?? 'unknown']}
                  </span>
                  {accessories.length > 0 && (
                    <span className="accessory-label">含配件</span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
        {!filtered.length && (
          <p className="empty-search" role="status">
            {query ? '没有找到匹配的设备' : '暂无设备'}
          </p>
        )}
      </nav>
    </aside>
  );
}
