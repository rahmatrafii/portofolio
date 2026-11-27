import { projectCategories, projects } from '../data/projects.js';
import { fetchPublishedContent, imageBuilder } from './sanityPortfolio.js';

const media = 'alt, crop, hotspot, "assetId": asset->_id';
export const publishedProjectsQuery = `*[_type == "project"] | order(coalesce(order, 100) asc, title asc, _id asc){
  _id, "slug": slug.current, category, purpose, status, title, role, audience, summary,
  problemStory{problem, solution, outcome, evidence}, practiceStory{goal, exploration, reflection},
  aiDetails{input, function, output, limitations}, technologies, links{liveUrl, demoUrl, repositoryUrl, designUrl},
  cover{${media}}, screenshots[0...11]{_key, caption, ${media}}
}`;

const text = (value) => typeof value === 'string' ? value.trim() : '';
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const statusLabels = new Map([['concept', 'Concept'], ['prototype', 'Interactive prototype'], ['released', 'Released']]);
const technologyIcons = new Map([
  ...projects.flatMap(({ technologies }) => technologies.map(({ name, icon }) => [name.toLowerCase(), icon])),
  ...Object.entries({
    flutter: '/icons/flutter.svg', dart: '/icons/dart.svg', android: '/icons/android.svg', java: '/icons/java.svg',
    javascript: '/icons/javascript.svg', gemini: '/icons/gemini.svg', firebase: '/icons/firebase.svg',
    supabase: '/icons/supabase.svg', postgresql: '/icons/postgresql.svg', sqlite: '/icons/sqlite.svg',
    'node.js': '/icons/nodejs.svg', php: '/icons/php.svg', laravel: '/icons/laravel.svg',
  }),
]);

function image(photo, cover = false) {
  const id = text(photo?.assetId);
  const dimensions = /^image-[\da-f]{40}-([1-9]\d{0,5})x([1-9]\d{0,5})-(?:jpg|jpeg|png|webp|avif|gif|svg)$/.exec(id);
  const alt = text(photo?.alt);
  if (!dimensions || !alt) return null;
  const originalWidth = Number(dimensions[1]);
  const originalHeight = Number(dimensions[2]);
  const fraction = (value) => Number.isFinite(value) && value >= 0 && value <= 1;
  const { crop, hotspot } = photo;
  const validCrop = crop && [crop.top, crop.right, crop.bottom, crop.left].every(fraction)
    && crop.left + crop.right < 1 && crop.top + crop.bottom < 1;
  const validHotspot = hotspot && [hotspot.x, hotspot.y, hotspot.width, hotspot.height].every(fraction);
  const builder = imageBuilder.image({
    asset: { _ref: id }, crop: cover && validCrop ? crop : undefined, hotspot: cover && validHotspot ? hotspot : undefined,
  }).auto('format');
  if (cover) return { alt, src: builder.width(960).height(540).fit('crop').url() };
  const width = Math.min(originalWidth, 960);
  return { alt, src: builder.width(width).url(), width, height: Math.max(1, Math.round(originalHeight * width / originalWidth)) };
}

function sections(fields) {
  return fields.map(([label, value]) => ({ label, text: text(value) })).filter((item) => item.text);
}

function technologies(values) {
  const names = new Map();
  for (const name of (Array.isArray(values) ? values : []).map(text).filter(Boolean)) {
    const key = name.toLowerCase();
    if (!names.has(key)) names.set(key, technologyIcons.has(key) ? { name, icon: technologyIcons.get(key) } : { name });
  }
  return [...names.values()];
}

function links(document) {
  return [['Live site or app', 'liveUrl'], ['Demo', 'demoUrl'], ['Repository', 'repositoryUrl'], ['Design file', 'designUrl']]
    .flatMap(([label, key]) => {
      try {
        const url = new URL(text(document?.[key]));
        if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) return [{ label, href: url.href }];
      } catch { /* Omit links that cannot be parsed. */ }
      return [];
    });
}

function readProject(document) {
  const id = text(document?._id);
  const slug = text(document?.slug);
  const category = projectCategories.find((entry) => entry.slug === document?.category)?.slug;
  const title = text(document?.title), summary = text(document?.summary), role = text(document?.role);
  const status = statusLabels.get(document?.status);
  const cover = image(document?.cover, true);
  if (!id || /^(?:drafts|versions)\./.test(id) || !slugPattern.test(slug) || !category || !title || !summary || !role || !status || !cover) return null;

  const problem = document.problemStory, practice = document.practiceStory;
  const solvesProblem = document.purpose === 'problem-solving';
  if (solvesProblem ? !text(problem?.problem) || !text(problem?.solution)
    : document.purpose !== 'skill-practice' || !text(practice?.goal) || !text(practice?.exploration)) return null;
  const story = solvesProblem
    ? sections([['Problem', problem.problem], ['Solution', problem.solution],
      ['Observed outcome', text(problem.evidence) && problem.outcome], ['Evidence', text(problem.outcome) && problem.evidence]])
    : sections([['Learning goal', practice.goal], ['Exploration', practice.exploration], ['Reflection', practice.reflection]]);

  const details = document.aiDetails;
  if (category === 'ai-integration' && ![details?.input, details?.function, details?.output].every(text)) return null;
  const ai = category === 'ai-integration'
    ? sections([['Input', details.input], ['AI function', details.function], ['Output', details.output], ['Limitations', details.limitations]]) : [];

  const screenshots = new Map();
  for (const shot of (Array.isArray(document.screenshots) ? document.screenshots : []).slice(0, 11)) {
    const screenshot = image(shot);
    const caption = text(shot?.caption);
    if (screenshot && caption && !screenshots.has(screenshot.src)) screenshots.set(screenshot.src, { ...screenshot, caption });
  }
  return { slug, category, title, summary, role, status, audience: text(document.audience), coverAlt: cover.alt,
    image: cover.src, screenshots: [...screenshots.values()], story, ai, links: links(document.links), technologies: technologies(document.technologies) };
}

export function readPublishedProjects(result) {
  if (!Array.isArray(result)) throw new Error('Invalid Sanity Projects response.');
  const entries = result.map(readProject);
  if (entries.includes(null) || new Set(entries.map((item) => `${item.category}/${item.slug}`)).size !== entries.length) {
    throw new Error('Invalid published project content.');
  }
  return entries;
}

export async function fetchPublishedProjects(signal, priority = 'auto') {
  return readPublishedProjects(await fetchPublishedContent(publishedProjectsQuery, signal, priority));
}
