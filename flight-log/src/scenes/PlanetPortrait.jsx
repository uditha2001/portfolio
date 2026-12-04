import { useEffect, useRef } from 'react';
import { animatePortrait } from './portraitClock.js';
import { createTurntable } from './planetTurntable.js';
import './planetPortrait.css';

const presets = {
  low: { limit: 128, fps: 12, dpr: 1 },
  medium: { limit: 196, fps: 16, dpr: 1.15 },
  high: { limit: 280, fps: 22, dpr: 1.4 }
};

export default function PlanetPortrait({ id, active = true, quality = 'medium' }) {
  const figure = useRef(null);
  const poster = useRef(null);
  const surface = useRef(null);
  const angle = useRef(0);

  useEffect(() => { angle.current = 0; }, [id]);
  useEffect(() => {
    if (!active) return;
    const host = figure.current, image = poster.current, canvas = surface.current;
    const { limit, fps, dpr } = presets[quality] || presets.medium;
    let disposed = false, visible = !window.IntersectionObserver, failed = false;
    let context, model, stop;
    function pause() {
      stop?.();
      stop = undefined;
    }
    function rebuild() {
      if (disposed || failed || !visible || document.hidden || !image.naturalWidth) return;
      const bounds = host.getBoundingClientRect();
      const size = Math.min(limit, Math.round(Math.min(bounds.width, bounds.height) * Math.min(dpr, devicePixelRatio)));
      if (!size || !bounds.height) return;
      const width = Math.max(1, Math.round(size * image.naturalWidth / Math.max(image.naturalHeight, image.naturalWidth)));
      const height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
      try {
        if (!model || canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          context = canvas.getContext('2d', { willReadFrequently: true });
          if (!context) throw new Error('Canvas unavailable');
          context.drawImage(image, 0, 0, width, height);
          model = createTurntable(context.getImageData(0, 0, width, height), id);
        }
        if (!stop) {
          stop = animatePortrait(fps, delta => {
            angle.current = (angle.current + delta * Math.PI * 2 / (model.seconds * 1000)) % (Math.PI * 2);
            model.paint(context, angle.current);
            host.dataset.rendered = 'true';
          });
        }
      } catch {
        failed = true;
        pause();
        delete host.dataset.rendered;
      }
    }
    function visibility() {
      if (document.hidden || !visible) pause();
      else rebuild();
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0;
      visibility();
    });
    const resize = window.ResizeObserver && new ResizeObserver(rebuild);
    observer?.observe(host);
    resize?.observe(host);
    image.addEventListener('load', rebuild);
    document.addEventListener('visibilitychange', visibility);
    rebuild();
    return () => {
      disposed = true;
      pause();
      observer?.disconnect();
      resize?.disconnect();
      image.removeEventListener('load', rebuild);
      document.removeEventListener('visibilitychange', visibility);
      delete host.dataset.rendered;
      canvas.width = canvas.height = 1;
      model = context = undefined;
    };
  }, [id, active, quality]);

  return <span ref={figure} className="planet-turntable" aria-hidden="true">
    <img ref={poster} src={'./art/universe/' + id + '.webp'} alt="" draggable="false" />
    <canvas ref={surface} width="1" height="1" />
  </span>;
}

