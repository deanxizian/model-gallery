import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, Maximize, Minimize, Pause, RotateCw } from 'lucide-react';
import type { ModelViewerElement } from '@google/model-viewer';
import { markPreviewFailed, previewSource } from '../modelLoading';
import { installModelRendering } from '../modelRendering';
import { assetUrl, type GalleryModel } from '../types';

export default function ModelStage({ model }: { model: GalleryModel }) {
  const viewer = useRef<ModelViewerElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const path = assetUrl(model.preview);
  const [src, setSrc] = useState(() => previewSource(path, document.baseURI));
  const [status, setStatus] = useState<
    'loading' | 'loaded' | 'loadfailure' | 'webglcontextlost'
  >('loading');
  const loaded = status === 'loaded';
  const contextLost = status === 'webglcontextlost';
  const [rotating, setRotating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  useLayoutEffect(() => {
    const element = viewer.current;
    if (!element) return;
    let restore: (() => void) | undefined;
    let lost = false;
    const onLoad = () => {
      if (lost) return;
      restore?.();
      if (model.modelOrigin === 'unofficial') {
        restore = installModelRendering(element, model.id);
      }
      setStatus('loaded');
    };
    const onError = (event: Event) => {
      if (lost) return;
      const { detail } = event as CustomEvent<{ type: string }>;
      lost = detail?.type === 'webglcontextlost';
      if (!lost) markPreviewFailed(path);
      setStatus(lost ? 'webglcontextlost' : 'loadfailure');
      setRotating(false);
    };
    const onProgress = (e: Event) =>
      setProgress(
        (e as CustomEvent<{ totalProgress: number }>).detail.totalProgress,
      );
    element.addEventListener('load', onLoad);
    element.addEventListener('error', onError);
    element.addEventListener('progress', onProgress);
    if (element.loaded) onLoad();
    return () => {
      restore?.();
      element.removeEventListener('load', onLoad);
      element.removeEventListener('error', onError);
      element.removeEventListener('progress', onProgress);
    };
  }, [model.id, model.modelOrigin, path, src]);
  useEffect(() => {
    const change = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    document.addEventListener('fullscreenchange', change);
    window.addEventListener('keydown', keyboard);
    document.body.classList.toggle('viewer-expanded', expanded);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      window.removeEventListener('keydown', keyboard);
      document.body.classList.remove('viewer-expanded');
    };
  }, [expanded]);
  async function fullscreen() {
    if (expanded) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setExpanded(false);
    } else {
      setExpanded(true);
      try {
        await stage.current?.requestFullscreen?.();
      } catch {
        /* CSS overlay fallback, including mobile Safari. */
      }
    }
  }
  function reset() {
    setRotating(false);
    if (viewer.current) {
      viewer.current.cameraOrbit = model.cameraOrbit;
      viewer.current.cameraTarget = model.cameraTarget ?? 'auto auto auto';
      viewer.current.fieldOfView = '30deg';
      viewer.current.resetTurntableRotation();
      viewer.current.jumpCameraToGoal();
    }
  }
  return (
    <section
      ref={stage}
      className={`stage ${expanded ? 'expanded' : ''}`}
      aria-label={`${model.name} 3D 预览`}
    >
      <model-viewer
        key={src}
        ref={viewer}
        src={src}
        alt={`${model.name}，拖动或使用方向键旋转，滚轮缩放`}
        camera-controls
        camera-orbit={model.cameraOrbit}
        camera-target={model.cameraTarget}
        auto-rotate={rotating || undefined}
        auto-rotate-delay="0"
        rotation-per-second="15deg"
        environment-image="legacy"
        tone-mapping="aces"
        shadow-intensity=".8"
        shadow-softness="1"
        exposure=".85"
        field-of-view="30deg"
        min-camera-orbit={model.cameraTarget ? 'auto auto 6%' : 'auto auto 20%'}
        max-camera-orbit="auto auto 250%"
        interaction-prompt="none"
        touch-action="pan-y"
        loading="eager"
      >
        <div slot="progress-bar" />
        <span slot="pan-target" aria-hidden="true" />
      </model-viewer>
      <button
        className="fullscreen icon-button"
        onClick={fullscreen}
        aria-label={expanded ? '退出全屏' : '全屏预览'}
        title={expanded ? '退出全屏' : '全屏预览'}
      >
        {expanded ? <Minimize /> : <Maximize />}
      </button>
      {status === 'loading' && (
        <div className="loading-model" role="status">
          <span>正在加载模型…</span>
          <div className="progress-track">
            <span style={{ width: `${Math.max(6, progress * 100)}%` }} />
          </div>
        </div>
      )}
      {(status === 'loadfailure' || contextLost) && (
        <div className="loading-model" role="alert">
          <span>{contextLost ? '3D 渲染已中断' : '3D 模型加载失败'}</span>
          <small>
            {contextLost
              ? '浏览器的 WebGL 连接已中断，请刷新页面。'
              : '模型下载或解析失败，请重试。'}
          </small>
          <button
            onClick={() => {
              if (contextLost) {
                window.location.reload();
                return;
              }
              setStatus('loading');
              setProgress(0);
              setSrc(previewSource(path, document.baseURI));
            }}
          >
            {contextLost ? '刷新页面' : '重新加载'}
          </button>
        </div>
      )}
      <div className="stage-footer">
        <div className="viewer-controls" aria-label="预览控制">
          <button
            disabled={!loaded}
            onClick={() => setRotating((r) => !r)}
            aria-pressed={rotating}
          >
            {rotating ? <Pause /> : <RotateCw />}
            <span>{rotating ? '暂停旋转' : '自动旋转'}</span>
          </button>
          <span className="control-divider" />
          <button disabled={!loaded} onClick={reset}>
            <Box />
            <span>重置视角</span>
          </button>
        </div>
        <p className="gesture-hint">
          <span className="desktop-hint">拖动旋转 · 滚轮缩放</span>
          <span className="mobile-hint">拖动旋转 · 双指缩放</span>
        </p>
      </div>
    </section>
  );
}
