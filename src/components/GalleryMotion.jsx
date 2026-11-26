import { useEffect } from 'react';
import { m, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { galleryLayers } from '../data/gallery.js';
import { attachGallery, galleryPose, galleryScrollSpring, galleryPointerSpring } from '../lib/gallery.js';

function MovingPhoto({ Photo, photo, index, progress, viewport, pointerX, pointerY }) {
  const pose = useTransform([progress, viewport, pointerX, pointerY],
    ([value, size, x, y]) => galleryPose(value, index, galleryLayers.length, size, x, y));
  const transform = useTransform(pose, (value) => value.transform);
  const opacity = useTransform(pose, (value) => value.opacity);
  const pointerEvents = useTransform(pose, (value) => value.pointerEvents);

  return <Photo as={m.div} photo={photo} index={index} style={{ transform, opacity, pointerEvents, zIndex: index + 1 }} />;
}

export default function GalleryMotion({ root, scroll, active, Photo }) {
  const progress = useMotionValue(0);
  const viewport = useMotionValue({ width: 1440, height: 900 });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const easedProgress = useSpring(progress, galleryScrollSpring);
  const easedX = useSpring(pointerX, galleryPointerSpring);
  const easedY = useSpring(pointerY, galleryPointerSpring);
  const indicatorOpacity = useTransform(easedProgress, [0, .16], [1, 0]);

  useEffect(() => active ? attachGallery({ root: root.current, scroll, progress, viewport, pointerX, pointerY,
    stop() { easedProgress.stop(); easedX.stop(); easedY.stop(); },
    settle() { easedProgress.jump(progress.get()); easedX.jump(pointerX.get()); easedY.jump(pointerY.get()); },
  }) : undefined, [root, active, scroll, progress, viewport, pointerX, pointerY, easedProgress, easedX, easedY]);

  return (
    <>
      <m.span className="gallery-indicator" aria-hidden="true" style={{ opacity: indicatorOpacity }} />
      <div className="gallery-space">
        {galleryLayers.map((photo, index) => <MovingPhoto key={index} Photo={Photo} photo={photo} index={index}
          progress={easedProgress} viewport={viewport} pointerX={easedX} pointerY={easedY} />)}
      </div>
    </>
  );
}
