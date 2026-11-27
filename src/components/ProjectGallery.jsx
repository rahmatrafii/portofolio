import { useState } from 'react';

export default function ProjectGallery({ project, imageClassName, style }) {
  const cover = {
    src: project.image, width: 960, height: 540,
    alt: project.coverAlt ?? `Screenshot of ${project.title}`, caption: project.coverAlt ? 'Cover screenshot' : 'Desktop home',
  };
  const [selected, setSelected] = useState(null);
  const current = selected ?? cover;
  const screenshots = project.screenshots ?? [];

  return (
    <>
      <img className={imageClassName} src={current.src} width="960" height="540" alt={current.alt}
        decoding="async" style={style} />
      {screenshots.length > 0 && <div className="project-thumbnails" role="group" aria-label="Project screenshots">
        {[cover, ...screenshots].map((shot) => (
          <button className="project-thumbnail" key={shot.src} type="button" aria-label={shot.caption}
            aria-pressed={shot.src === current.src}
            title={shot.caption} onClick={() => setSelected(shot)}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse' && shot.src !== current.src) setSelected(shot);
            }}>
            <img src={shot.src} width={shot.width} height={shot.height} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>}
    </>
  );
}
