export const galleryPhotos = [
  { file: 'IMG_0815.JPG', name: 'award', alt: 'A group on stage holding an award certificate.' },
  { file: '1000277882.jpg', name: 'community', alt: 'Participants posing together in a classroom.' },
  { file: 'gambar wa.jpeg', name: 'poster', alt: 'Three participants standing beside a presentation poster.' },
  { file: 'IMG_2836.JPG', name: 'workshop', alt: 'Participants discussing and trying an application on a laptop.' },
  { file: 'IMG_0985.JPG', name: 'gathering', alt: 'A group selfie in a meeting room.' },
  { file: 'IMG_3464.JPG', name: 'gdg', alt: 'A blue jacket with Google Developer Group on Campus lettering.' },
  { file: 'IMG_3417.JPG', name: 'team', position: '15% center', alt: 'Five team members in blue jackets posing outdoors.' },
];

// Nine depth layers match the reference; the final two reuse the first two photos.
export const galleryLayers = [...galleryPhotos, ...galleryPhotos.slice(0, 2)];
