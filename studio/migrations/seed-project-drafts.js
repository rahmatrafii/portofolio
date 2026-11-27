import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { getCliClient } from 'sanity/cli';
import { projects } from '../../src/data/projects.js';

const client = getCliClient({ apiVersion: '2025-02-19' }).withConfig({ useCdn: false, perspective: 'raw' });
const goals = {
  'sesi-coffee': 'Practice designing a responsive landing page for a coffee shop and make its menu and visit information easy to explore.',
  rafniture: 'Practice editorial layout and product discovery for a furniture studio, including room filtering and a material configurator.',
};

async function image(path, fields) {
  const buffer = await readFile(new URL(`../../public${path}`, import.meta.url));
  const { _id } = await client.assets.upload('image', buffer, {
    filename: basename(path), contentType: 'image/webp',
  });
  return { ...fields, asset: { _type: 'reference', _ref: _id } };
}

for (const [index, project] of projects.entries()) {
  const goal = goals[project.slug];
  if (!goal) continue;
  const id = `project-${project.slug}`;
  const existing = await client.fetch('count(*[_id in [$id, $draft] || (_type == "project" && slug.current == $slug)])',
    { id, draft: `drafts.${id}`, slug: project.slug });
  if (existing) {
    console.log(`Skipped existing project: ${project.slug}`);
    continue;
  }
  const cover = await image(project.image, { _type: 'image', alt: `Desktop home page of ${project.title}` });
  const screenshots = [];
  for (const [shotIndex, shot] of project.screenshots.entries()) {
    screenshots.push(await image(shot.src, {
      _type: 'projectScreenshot', _key: `screen-${shotIndex + 1}`, caption: shot.caption, alt: shot.alt,
    }));
  }
  const draft = await client.createIfNotExists({
    _id: `drafts.${id}`, _type: 'project',
    title: project.title, slug: { _type: 'slug', current: project.slug },
    category: project.category, purpose: 'skill-practice', status: 'prototype', order: (index + 1) * 10,
    summary: project.summary, role: project.role,
    practiceStory: { goal, exploration: project.description },
    technologies: project.technologies.map(({ name }) => name),
    cover, screenshots,
  });
  console.log(`Draft ready: ${draft._id} (${screenshots.length + 1} images)`);
}
