import { useEffect, useRef, useState } from 'react';
import { galleryLayers, galleryPhotos } from '../data/gallery.js';

function GalleryPhoto({ photo, index, as: Photo = 'div', style }) {
  return (
    <Photo className="gallery-photo" style={style}>
      <div className="gallery-frame">
        <div className="gallery-image">
          <img src={`/images/gallery/${photo.name}-960.webp`}
            srcSet={`/images/gallery/${photo.name}-480.webp 480w, /images/gallery/${photo.name}-960.webp 960w`}
            sizes="(max-width: 767px) 320px, 490px" alt={index < galleryPhotos.length ? photo.alt : ''}
            style={{ objectPosition: photo.position }}
            width="960" height="1200" loading="lazy" decoding="async" draggable={false} />
        </div>
      </div>
    </Photo>
  );
}

export default function Gallery({ scroll, active = true }) {
  const root = useRef(null);
  const [Scene, setScene] = useState(null);

  useEffect(() => {
    if (!active || Scene !== null) return;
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
  }, [active, Scene]);

  return (
    <section className="gallery" id="gallery" aria-labelledby="gallery-heading" ref={root}
      data-gallery-reserved={Scene !== false || undefined}>
      <div className="gallery-backdrop" aria-hidden="true" />
      <h2 id="gallery-heading" className="sr-only">Activity gallery</h2>
      <div className="gallery-stage">
        {Scene ? <Scene root={root} scroll={scroll} active={active} Photo={GalleryPhoto} /> : (
          <div className="gallery-space">
            {galleryLayers.map((photo, index) => <GalleryPhoto key={index} photo={photo} index={index} />)}
          </div>
        )}
      </div>
    </section>
  );
}
