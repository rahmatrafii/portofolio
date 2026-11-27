import { useEffect, useRef, useState } from 'react';
import { galleryPhotos } from '../data/gallery.js';

function GalleryPhoto({ photo, as: Photo = 'div', style }) {
  const src = photo.src ?? `/images/gallery/${photo.name}-960.webp`;
  const smallSrc = photo.smallSrc ?? `/images/gallery/${photo.name}-480.webp`;
  return (
    <Photo className="gallery-photo" style={style}>
      <div className="gallery-frame">
        <div className="gallery-image">
          <img src={src} srcSet={`${smallSrc} 480w, ${src} 960w`}
            sizes="(max-width: 767px) 320px, 490px" alt={photo.alt}
            style={{ objectPosition: photo.position }}
            width="960" height="1200" loading="lazy" decoding="async" draggable={false} />
        </div>
      </div>
    </Photo>
  );
}

export default function Gallery({ scroll, active = true, photos = galleryPhotos }) {
  const root = useRef(null);
  const [Scene, setScene] = useState(null);
  const count = photos.length;
  const canAnimate = count > 1;

  useEffect(() => {
    if (!active || !canAnimate || Scene !== null) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let nearby = typeof IntersectionObserver !== 'function';
    let requested = false;
    let attached = true;

    function load() {
      if (!attached || !nearby || preference.matches || requested) return;
      requested = true;
      import('./GalleryMotion.jsx').then(({ default: MotionScene }) => {
        if (attached) setScene(() => MotionScene);
      }, () => {
        if (attached) setScene(false);
      });
    }

    const observer = nearby ? null : new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      load();
    }, { rootMargin: '800px' });
    observer?.observe(root.current);
    preference.addEventListener('change', load);
    load();
    return () => {
      attached = false;
      observer?.disconnect();
      preference.removeEventListener('change', load);
    };
  }, [active, canAnimate, Scene]);

  if (count === 0) return null;

  return (
    <section className="gallery" id="gallery" aria-labelledby="gallery-heading" ref={root}
      data-gallery-single={count === 1 || undefined}
      data-gallery-reserved={canAnimate && Scene !== false || undefined}
      style={canAnimate ? { '--gallery-height': `${130 + 10 * count}vh`, '--gallery-mobile-height': 120 + 6 * count } : undefined}>
      <div className="gallery-backdrop" aria-hidden="true" />
      <h2 id="gallery-heading" className="sr-only">Activity gallery</h2>
      <div className="gallery-stage">
        {canAnimate && Scene ? <Scene root={root} scroll={scroll} active={active} Photo={GalleryPhoto} photos={photos} /> : (
          <div className="gallery-space">
            {photos.map((photo) => <GalleryPhoto key={photo.id ?? photo.name} photo={photo} />)}
          </div>
        )}
      </div>
    </section>
  );
}
