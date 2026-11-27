import { createImageUrlBuilder } from '@sanity/image-url';
import { contact as localContact } from '../data/portfolio.js';

const projectId = 'jbfwgudd';
const dataset = 'production';
const chapterQuery = (type) => `*[_type == "${type}"] | order(startYear desc, _createdAt asc, _id asc){
  _id, organization, role, startYear, endYear, isCurrent, category, affiliation, note, "logo": logo.asset->url
}`;
const portfolioQuery = `{
  "education": ${chapterQuery('education')},
  "experience": ${chapterQuery('experience')},
  "profile": *[_type == "profile" && _id == "profile"][0]{bioHeading, biography},
  "gallery": *[_type == "gallery" && _id == "gallery"][0]{
    photos[0...12]{_key, alt, crop, hotspot, "assetId": asset->_id}
  },
  "contact": *[_type == "contact" && _id == "contact"][0]{email, whatsappNumber, githubUsername, instagramUsername}
}`;
const logoBase = `https://cdn.sanity.io/images/${projectId}/${dataset}/`;
export const imageBuilder = createImageUrlBuilder({ projectId, dataset });

const text = (value) => typeof value === 'string' ? value.trim() || undefined : undefined;
const isYear = (value) => Number.isInteger(value) && value >= 1000 && value <= 9999;
const isFraction = (value) => Number.isFinite(value) && value >= 0 && value <= 1;

function toEntry(document, prefix) {
  const sourceId = text(document?._id);
  const id = sourceId?.startsWith(prefix) ? sourceId.slice(prefix.length) : sourceId;
  const organization = text(document?.organization);
  const role = text(document?.role);
  if (!id || !organization || !role || !isYear(document.startYear)) return undefined;

  const { startYear, endYear, isCurrent } = document;
  if (endYear != null && (!isYear(endYear) || endYear < startYear || isCurrent === true)) return undefined;
  const logo = text(document.logo);
  return {
    id, organization, role,
    start: String(startYear),
    end: isCurrent === true ? 'Present' : endYear?.toString(),
    logo: logo?.startsWith(logoBase) ? logo : undefined,
    category: text(document.category),
    affiliation: text(document.affiliation),
    note: text(document.note),
  };
}

function readChapter(documents, type) {
  if (!Array.isArray(documents)) return undefined;
  const prefix = `${type}-`;
  const entries = documents.map((document) => toEntry(document, prefix));
  if (entries.includes(undefined) || new Set(entries.map(({ id }) => id)).size !== entries.length) return undefined;
  return entries;
}

function readBio(profile) {
  const heading = text(profile?.bioHeading);
  if (!heading || !Array.isArray(profile.biography) || profile.biography.length === 0) return undefined;
  const paragraphs = profile.biography.map(text);
  if (paragraphs.includes(undefined)) return undefined;
  return { heading, paragraphs };
}

function readGallery(gallery) {
  if (!gallery || typeof gallery !== 'object' || Array.isArray(gallery)) return undefined;
  if (gallery.photos === null) return [];
  if (!Array.isArray(gallery.photos)) return undefined;
  const photos = gallery.photos.slice(0, 12).map((photo) => {
    const id = text(photo?._key);
    const alt = text(photo?.alt);
    const assetId = text(photo?.assetId);
    if (!id || !alt || !assetId || !/^image-[\da-f]{40}-[1-9]\d*x[1-9]\d*-[a-z\d]+$/.test(assetId)) return undefined;
    const { crop, hotspot } = photo;
    if (crop != null && (![crop.top, crop.right, crop.bottom, crop.left].every(isFraction)
      || crop.left + crop.right >= 1 || crop.top + crop.bottom >= 1)) return undefined;
    if (hotspot != null && ![hotspot.x, hotspot.y, hotspot.width, hotspot.height].every(isFraction)) return undefined;

    const image = imageBuilder.image({ asset: { _ref: assetId }, crop, hotspot }).auto('format');
    return { id, alt, smallSrc: image.width(480).height(600).url(), src: image.width(960).height(1200).url() };
  });
  if (photos.includes(undefined) || new Set(photos.map(({ id }) => id)).size !== photos.length) return undefined;
  return photos;
}

function readContact(document) {
  if (!document || typeof document !== 'object' || Array.isArray(document)) return undefined;

  const address = text(document.email);
  const email = address?.match(/^([a-z\d.!#$%&'*+/=?^_`{|}~-]+)@([a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)*)$/i);
  const number = text(document.whatsappNumber);
  const whatsappUrl = number && /^\+[1-9]\d{6,14}$/.test(number) ? `https://wa.me/${number.slice(1)}` : undefined;
  const github = text(document.githubUsername);
  const instagram = text(document.instagramUsername);
  const profiles = {
    GitHub: github && github.length <= 39 && /^[a-z\d]+(?:-[a-z\d]+)*$/i.test(github)
      ? { handle: `@${github}`, url: `https://github.com/${github}` }
      : undefined,
    Instagram: instagram && instagram.length <= 30 && /^[a-z\d_]+(?:\.[a-z\d_]+)*$/i.test(instagram)
      ? { handle: `@${instagram}`, url: `https://www.instagram.com/${instagram}/` }
      : undefined,
  };

  return {
    email: email ? { address, url: `mailto:${encodeURIComponent(email[1])}@${email[2]}` } : localContact.email,
    whatsapp: whatsappUrl && whatsappUrl !== localContact.whatsapp.url ? { number, url: whatsappUrl } : localContact.whatsapp,
    socials: localContact.socials.map((channel) => ({ ...channel, ...profiles[channel.name] })),
  };
}

export async function fetchPublishedContent(query, signal, priority = 'low') {
  const endpoint = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  endpoint.searchParams.set('perspective', 'published');
  endpoint.searchParams.set('query', query);
  const requestSignal = typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.any([signal, AbortSignal.timeout(5000)])
    : signal;
  const response = await fetch(endpoint, {
    signal: requestSignal,
    credentials: 'omit',
    cache: 'no-store',
    priority,
  });
  if (!response.ok) throw new Error(`Sanity request failed (${response.status}).`);
  const { result } = await response.json();
  return result;
}

export async function fetchPortfolioContent(signal) {
  const result = await fetchPublishedContent(portfolioQuery, signal);
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('Invalid Sanity response.');
  return {
    education: readChapter(result.education, 'education'),
    experience: readChapter(result.experience, 'experience'),
    bio: readBio(result.profile),
    gallery: readGallery(result.gallery),
    contact: readContact(result.contact),
  };
}
