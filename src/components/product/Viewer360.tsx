import { useEffect, useRef, useState } from 'react';
import '@google/model-viewer';
import type { ModelViewerElement } from '@google/model-viewer';

const views = [{ label: 'Outer side', angle: 0 }, { label: 'Toe', angle: 90 }, { label: 'Inner side', angle: 180 }, { label: 'Heel', angle: 270 }];
const normalize = (v: number) => ((Math.round(v) % 360) + 360) % 360;
const distance = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

export function Viewer360({ model3d, images, alt = 'Product' }: { model3d?: string; images: string[]; alt?: string }) {
  const model = useRef<ModelViewerElement>(null);
  const animation = useRef(0);
  const touched = useRef(false);
  const [angle, setAngle] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(false);
  const [photo, setPhoto] = useState(0);
  const nearest = views.reduce((best, v) => distance(angle, v.angle) < distance(angle, best.angle) ? v : best);
  const stop = () => {
    touched.current = true;
    cancelAnimationFrame(animation.current);
    setHint(false);
  };
  const rotate = (value: number, instant = true) => {
    stop();
    if (!model.current) return;
    model.current.cameraOrbit = `${value}deg 78deg auto`;
    if (instant) model.current.jumpCameraToGoal();
    setAngle(normalize(value));
  };
  useEffect(() => {
    const viewer = model.current;
    if (!viewer || !model3d) return;
    let timer: ReturnType<typeof setTimeout>;
    touched.current = false;
    const onProgress = (e: Event) => setProgress((e as CustomEvent<{ totalProgress: number }>).detail.totalProgress);
    const onCamera = () => setAngle(normalize(viewer.getCameraOrbit().theta * 180 / Math.PI));
    const onError = () => { cancelAnimationFrame(animation.current); setFailed(true); };
    const onLoad = () => {
      setLoaded(true);
      setHint(true);
      timer = setTimeout(() => setHint(false), 4200);
      if (touched.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const start = performance.now();
      const spin = (now: number) => {
        if (touched.current) return;
        const t = Math.min((now - start) / 2600, 1);
        viewer.cameraOrbit = `${180 * (1 - Math.cos(Math.PI * t))}deg 78deg auto`;
        viewer.jumpCameraToGoal();
        if (t < 1) animation.current = requestAnimationFrame(spin);
        else { viewer.cameraOrbit = '0deg 78deg auto'; viewer.jumpCameraToGoal(); setAngle(0); }
      };
      animation.current = requestAnimationFrame(spin);
    };
    viewer.addEventListener('progress', onProgress);
    viewer.addEventListener('camera-change', onCamera);
    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    return () => {
      cancelAnimationFrame(animation.current);
      clearTimeout(timer);
      viewer.removeEventListener('progress', onProgress);
      viewer.removeEventListener('camera-change', onCamera);
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
    };
  }, [model3d]);

  if (!model3d || failed) return (
    <div>
      {failed && <p role="status" className="mb-3 text-sm">3D view could not load</p>}
      <img src={images[photo]} alt={alt} className="product-fly-source w-full aspect-square object-contain rounded-3xl bg-white" />
      {images.length > 1 && <div className="flex flex-wrap gap-2 mt-3">
        {images.map((src, i) => <button key={src} type="button" onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} aria-pressed={photo === i}><img src={src} alt="" className="h-12 w-12 rounded-lg object-contain bg-white" /></button>)}
      </div>}
    </div>
  );
  return (
    <div className="product-model-viewer">
      <div className="model-studio">
        <model-viewer ref={model} src={model3d} alt={alt}
          camera-controls disable-zoom disable-pan touch-action="pan-y"
          interaction-prompt="none" camera-orbit="0deg 78deg auto"
          min-camera-orbit="auto 78deg auto" max-camera-orbit="auto 78deg auto"
          shadow-intensity="0.9" shadow-softness="0.8" exposure="1.05" field-of-view="28deg"
          loading="eager" onPointerDown={stop} onKeyDown={stop}
          style={{ width: '100%', height: '100%', background: 'transparent' }}>
          <div slot="progress-bar" />
        </model-viewer>
        <span className="model-badge">360°</span>
        {!loaded && <div className="model-loading" role="progressbar" aria-label="Loading 3D view" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><span style={{ width: `${progress * 100}%` }} /></div>}
        <span className={`model-hint ${hint ? 'is-visible' : ''}`}>Drag or use the slider to turn</span>
      </div>
      <input className="model-turntable-slider" type="range" min={0} max={359} step={1}
        value={angle} disabled={!loaded} aria-label="Rotate product 360°" aria-valuetext={`${nearest.label}, ${angle}°`}
        onPointerDown={stop} onInput={(e) => rotate(Number(e.currentTarget.value))}
        onKeyDown={(e) => {
          const value = e.key === 'Home' ? 0 : e.key === 'End' ? 359 : e.key === 'ArrowLeft' ? Math.max(0, angle - 1) : e.key === 'ArrowRight' ? Math.min(359, angle + 1) : undefined;
          if (value !== undefined) { e.preventDefault(); rotate(value); }
        }} />
      <div className="model-view-buttons">
        {views.map(v => <button key={v.label} type="button" disabled={!loaded}
          aria-pressed={distance(angle, v.angle) <= 20}
          onClick={() => rotate(v.angle, matchMedia('(prefers-reduced-motion: reduce)').matches)}>{v.label}</button>)}
      </div>
    </div>
  );
}
