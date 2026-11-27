import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { basename } from 'node:path';
import { galleryPhotos } from '../src/data/gallery.js';
import { projects } from '../src/data/projects.js';

const images = new URL('../public/images/', import.meta.url);
await mkdir(new URL('gallery/', images), { recursive: true });
for (const { file, name } of galleryPhotos) {
  for (const width of [480, 960]) {
    const output = await sharp(fileURLToPath(new URL(`../assets/gallery/${file}`, import.meta.url)))
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 84, effort: 6 })
      .toFile(fileURLToPath(new URL(`gallery/${name}-${width}.webp`, images)));
    console.log(`gallery/${name}-${width}.webp: ${output.width} x ${output.height}, ${output.size} bytes`);
  }
}
for (const { slug, image: cover, screenshots = [] } of projects) {
  const projectImages = new URL(`projects/${slug}/`, images);
  await mkdir(projectImages, { recursive: true });
  for (const src of [cover, ...screenshots.map(({ src }) => src)]) {
    const name = basename(src, '.webp');
    const image = sharp(fileURLToPath(new URL(`../assets/projects/${slug}/${name}.png`, import.meta.url)));
    const resized = src === cover
      ? image.resize(960, 540, { fit: 'contain', background: '#ffffff' })
      : image.resize({ width: 960, withoutEnlargement: true });
    const output = await resized.webp({ quality: 84, effort: 6 })
      .toFile(fileURLToPath(new URL(`${name}.webp`, projectImages)));
    console.log(`projects/${slug}/${name}.webp: ${output.width} x ${output.height}, ${output.size} bytes`);
  }
}
for (const width of [500, 800]) {
  const output = await sharp(fileURLToPath(new URL('../assets/source/portrait.png', import.meta.url)))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 100, effort: 6 })
    .toFile(fileURLToPath(new URL(`portrait-${width}.webp`, images)));
  console.log(`portrait-${width}.webp: ${output.width} x ${output.height}, ${output.size} bytes`);
}

for (const [name, quality] of [['cloud-bank', 88], ['hero-cloud-bank', 80]]) {
  const cloudSource = new URL(`../assets/source/${name}.png`, import.meta.url);
  for (const width of [1000, 2000]) {
    const output = await sharp(fileURLToPath(cloudSource))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, alphaQuality: 100, effort: 6 })
      .toFile(fileURLToPath(new URL(`${name}-${width}.webp`, images)));
    console.log(`${name}-${width}.webp: ${output.width} x ${output.height}, ${output.size} bytes`);
  }
}
