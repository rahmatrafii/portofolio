import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchPortfolioContent } from '../src/lib/sanityPortfolio.js';
import { contact as localContact } from '../src/data/portfolio.js';

const logo = 'https://cdn.sanity.io/images/jbfwgudd/production/example.webp';
const internship = {
  _id: 'experience-solusi-media', organization: 'PT Solusi Media Telekomunikasi',
  role: 'Network Technician', startYear: 2022, endYear: null, isCurrent: null,
  logo, note: 'Internship (PKL)',
};
const education = {
  _id: 'education-uin', organization: 'UIN Maulana Malik Ibrahim Malang',
  role: 'Informatics', startYear: 2024, isCurrent: true, logo,
};
const profile = { bioHeading: 'Making AI easier to use.', biography: ['First paragraph.', 'Second paragraph.'] };
const publishedContact = {
  email: 'business+portfolio@example.com', whatsappNumber: '+12025550123',
  githubUsername: 'sample-profile', instagramUsername: 'sample.profile_1',
};
const imageId = 'image-aaa749e3b132fb66fe4941dce95e8da30e6edd9d-6000x4000-jpg';
const photo = (index) => ({ _key: `photo-${index}`, assetId: imageId, alt: `Photo ${index}` });

test('one public request reads Education, Experience, Bio, Gallery, and Contact without browser cache', async (t) => {
  const controller = new AbortController();
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ result: {
    education: [education],
    experience: [
      { ...internship, _id: 'z-community', startYear: 2025, endYear: null, isCurrent: true },
      { ...internship, _id: 'a-contract', startYear: 2025, endYear: 2026, logo: 'https://example.com/logo.webp' },
      internship,
    ],
    profile, gallery: { photos: [photo(2), photo(1)] }, contact: publishedContact,
  } }));
  const content = await fetchPortfolioContent(controller.signal);
  assert.equal(fetch.mock.callCount(), 1);
  const [endpoint, options] = fetch.mock.calls[0].arguments;
  assert.equal(new URL(endpoint).searchParams.get('perspective'), 'published');
  const query = new URL(endpoint).searchParams.get('query');
  assert.match(query, /order\(startYear desc,/);
  assert.match(query, /_type == "profile" && _id == "profile"/);
  assert.match(query, /_type == "gallery" && _id == "gallery"/);
  assert.match(query, /_type == "contact" && _id == "contact"/);
  assert.equal(options.credentials, 'omit');
  assert.equal(options.cache, 'no-store');
  controller.abort();
  assert.ok(options.signal.aborted);
  assert.deepEqual(content.education.map(({ id, start, end }) => ({ id, start, end })), [
    { id: 'uin', start: '2024', end: 'Present' },
  ]);
  assert.deepEqual(content.experience.map(({ id, start, end }) => ({ id, start, end })), [
    { id: 'z-community', start: '2025', end: 'Present' },
    { id: 'a-contract', start: '2025', end: '2026' },
    { id: 'solusi-media', start: '2022', end: undefined },
  ]);
  assert.equal(content.experience[1].logo, undefined);
  assert.equal(content.experience[2].logo, logo);
  assert.equal(content.experience[2].note, internship.note);
  assert.deepEqual(content.bio, { heading: profile.bioHeading, paragraphs: profile.biography });
  assert.deepEqual(content.gallery.map(({ id, alt }) => [id, alt]), [['photo-2', 'Photo 2'], ['photo-1', 'Photo 1']]);
  assert.deepEqual(content.contact.email, { address: publishedContact.email, url: 'mailto:business%2Bportfolio@example.com' });
  assert.deepEqual(content.contact.whatsapp, { number: publishedContact.whatsappNumber, url: 'https://wa.me/12025550123' });
  assert.deepEqual(content.contact.socials.map(({ name, handle, url }) => [name, handle, url]), [
    ['GitHub', '@sample-profile', 'https://github.com/sample-profile'],
    ['Instagram', '@sample.profile_1', 'https://www.instagram.com/sample.profile_1/'],
  ]);
});

test('Contact falls back per channel and keeps published email delimiters out of URL headers', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { contact: null } }));
  const signal = new AbortController().signal;
  assert.equal((await fetchPortfolioContent(signal)).contact, undefined);

  fetch.mock.mockImplementationOnce(async () => Response.json({ result: { contact: {
    email: 'business@example.com?bcc=other@example.com', whatsappNumber: '+0',
    githubUsername: 'https://example.com/', instagramUsername: 'new.profile',
  } } }));
  const partial = (await fetchPortfolioContent(signal)).contact;
  assert.deepEqual(partial.email, localContact.email);
  assert.deepEqual(partial.whatsapp, localContact.whatsapp);
  assert.deepEqual(partial.socials[0], localContact.socials[0]);
  assert.equal(partial.socials[1].url, 'https://www.instagram.com/new.profile/');

  fetch.mock.mockImplementationOnce(async () => Response.json({ result: { contact: {
    email: 'team?draft@example.com', whatsappNumber: `+${new URL(localContact.whatsapp.url).pathname.slice(1)}`,
    githubUsername: '..', instagramUsername: 'https://example.com/',
  } } }));
  const content = (await fetchPortfolioContent(signal)).contact;
  assert.equal(content.email.url, 'mailto:team%3Fdraft@example.com');
  assert.deepEqual(content.whatsapp, localContact.whatsapp);
  assert.deepEqual(content.socials, localContact.socials);
});

test('Gallery respects editorial crops and focal points and limits output to 12 responsive photos', async (t) => {
  const photos = Array.from({ length: 13 }, (_, index) => photo(index));
  photos[0].hotspot = { x: .32, y: .5, width: .1, height: .1 };
  photos[0].crop = { top: 0, right: 0, bottom: 0, left: .1 };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { gallery: { photos } } }));
  const { gallery } = await fetchPortfolioContent(new AbortController().signal);
  assert.deepEqual(gallery.map(({ id }) => id), photos.slice(0, 12).map(({ _key }) => _key));
  const small = new URL(gallery[0].smallSrc);
  const large = new URL(gallery[0].src);
  const defaultCrop = new URL(gallery[1].src).searchParams.get('rect');
  assert.equal(large.origin, 'https://cdn.sanity.io');
  assert.match(large.pathname, /^\/images\/jbfwgudd\/production\//);
  assert.equal(small.searchParams.get('w'), '480');
  assert.equal(small.searchParams.get('h'), '600');
  assert.equal(large.searchParams.get('w'), '960');
  assert.equal(large.searchParams.get('h'), '1200');
  assert.equal(large.searchParams.get('auto'), 'format');
  assert.equal(large.searchParams.get('rect'), '600,0,3200,4000');
  assert.equal(small.searchParams.get('rect'), large.searchParams.get('rect'));
  assert.notEqual(defaultCrop, large.searchParams.get('rect'));
});

test('empty published Gallery is intentional, while missing or invalid Gallery uses local content', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { gallery: null, profile } }));
  const signal = new AbortController().signal;
  assert.equal((await fetchPortfolioContent(signal)).gallery, undefined);
  for (const field of [[], null]) {
    fetch.mock.mockImplementationOnce(async () => Response.json({ result: { gallery: { photos: field }, profile } }));
    assert.deepEqual((await fetchPortfolioContent(signal)).gallery, []);
  }
  for (const invalid of [
    [photo(1), photo(1)], [{ ...photo(1), alt: ' ' }], [{ ...photo(1), assetId: null }],
    [{ ...photo(1), crop: { top: 0, right: .9, bottom: 0, left: .9 } }],
    [{ ...photo(1), hotspot: { x: 'left', y: .5, width: .1, height: .1 } }],
  ]) {
    fetch.mock.mockImplementationOnce(async () => Response.json({ result: { gallery: { photos: invalid }, profile } }));
    const content = await fetchPortfolioContent(signal);
    assert.equal(content.gallery, undefined);
    assert.deepEqual(content.bio.paragraphs, profile.biography);
  }
});

test('empty chapters stay empty and invalid sections fall back independently', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ result: {
    education: [], experience: [internship, internship], profile,
  } }));
  const signal = new AbortController().signal;
  const content = await fetchPortfolioContent(signal);
  assert.deepEqual(content.education, []);
  assert.equal(content.experience, undefined);
  assert.deepEqual(content.bio.paragraphs, profile.biography);

  fetch.mock.mockImplementationOnce(async () => Response.json({ result: {
    education: [null], experience: [internship], profile: { ...profile, biography: ['  '] },
  } }));
  const partial = await fetchPortfolioContent(signal);
  assert.equal(partial.experience[0].id, 'solusi-media');
  assert.equal(partial.education, undefined);
  assert.equal(partial.bio, undefined);

  fetch.mock.mockImplementationOnce(async () => new Response('', { status: 503 }));
  await assert.rejects(fetchPortfolioContent(signal), /503/);
});
