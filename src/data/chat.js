import { career } from './career.js';
import { profile, resume, skills } from './portfolio.js';
import { projectCategories, projects } from './projects.js';

export const chatEndpoint = '/api/chat';
export const chatMessageLimit = 500;
export const chatHistoryLimit = 2;

const about = { label: 'About', href: '#about' };
const journey = { label: 'Education & Experience', href: '#journey' };
const contact = { label: 'Contact Rafi', href: '#contact' };
const collections = projectCategories.map(({ slug, label }) => ({ label, href: `/${slug}` }));
const [education, experience] = career.map(({ entries }) => entries);
const organizations = experience.filter(({ category }) => category === 'Community').map(({ organization }) => organization).join(', ');
const placement = experience.find(({ id }) => id === 'solusi-media');
const technologies = skills.map(({ name }) => name).join(', ');
const projectNames = projects.map(({ title }) => title).join(', ');
const emptyCollections = projectCategories.filter(({ slug }) => !projects.some(({ category }) => category === slug));
const emptyNames = emptyCollections.map(({ label }) => label).join(' & ');
const fullName = `${profile.givenName} ${profile.familyName}`;

const records = {
  about: {
    en: `${fullName} is an ${profile.role}. Rafi builds AI apps and automation tools to make everyday work easier, from understanding the problem to connecting models and interfaces.`,
    id: `${fullName} adalah ${profile.role}. Rafi membuat aplikasi AI dan alat otomasi untuk mempermudah pekerjaan sehari-hari, dari memahami masalah hingga menghubungkan model dengan antarmuka.`,
    sources: [about],
  },
  skills: { en: `The portfolio highlights ${technologies}.`, id: `Portofolio menampilkan ${technologies}.`, sources: [{ label: 'Home', href: '#home' }] },
  education: {
    en: education.map(({ organization, role, start, end }) => `${role} at ${organization} (${start}–${end}).`).join(' '),
    id: education.map(({ organization, role, start, end }) => `${role} di ${organization} (${start}–${end === 'Present' ? 'sekarang' : end}).`).join(' '),
    sources: [journey],
  },
  experience: {
    en: `Rafi's experience includes community roles at ${organizations} and a ${placement.start} Network Technician internship at ${placement.organization}.`,
    id: `Pengalaman Rafi mencakup peran komunitas di ${organizations} dan PKL sebagai Network Technician di ${placement.organization} pada ${placement.start}.`,
    sources: [journey],
  },
  ...Object.fromEntries(experience.map(({ id, organization, role, affiliation, start, note }) => [id, {
    en: `${organization} — ${role} (${start})${affiliation ? `, affiliated with ${affiliation}` : ''}${note ? `, ${note}` : ''}.`,
    id: `${organization} — ${role} (${start})${affiliation ? `, berafiliasi dengan ${affiliation}` : ''}${note ? ', PKL' : ''}.`,
    sources: [journey],
  }])),
  projects: {
    en: `Featured projects: ${projectNames}.${emptyNames ? ` ${emptyNames}: no projects yet.` : ''}`,
    id: `Proyek pilihan: ${projectNames}.${emptyNames ? ` Belum ada proyek di ${emptyNames}.` : ''}`,
    sources: collections,
  },
  ...Object.fromEntries(projectCategories.map(({ slug, label }, index) => {
    const names = projects.filter(({ category }) => category === slug).map(({ title }) => title).join(', ');
    return [slug, {
      en: names ? `${label} features ${names}.` : `${label} has no projects yet.`,
      id: names ? `${label} menampilkan ${names}.` : `Belum ada proyek di ${label}.`,
      sources: [collections[index]],
    }];
  })),
  cv: { en: 'Download the CV from the portfolio.', id: 'CV tersedia untuk diunduh dari portofolio.', sources: [{ label: 'Download CV', href: resume.url, download: resume.fileName }] },
  contact: { en: 'The Contact section has Rafi’s public ways to get in touch.', id: 'Cara menghubungi Rafi tersedia di bagian Contact.', sources: [contact] },
};

export const chatFacts = Object.fromEntries(Object.entries(records).map(([id, record]) => [id, record.en]));

const messages = {
  en: { partial: 'The portfolio does not list the remaining details.', unknown: 'I don’t have that information in Rafi’s portfolio.', unavailable: 'The AI assistant is temporarily unavailable. You can still use the quick links or contact Rafi directly.' },
  id: { partial: 'Rincian lainnya belum tercantum di portofolio.', unknown: 'Informasi itu belum tersedia di portofolio Rafi.', unavailable: 'Asisten AI sedang tidak tersedia. Kamu masih bisa memakai tautan cepat atau menghubungi Rafi langsung.' },
};

export function chatLanguage(question) {
  return /\b(apa|apakah|aku|bagaimana|beliau|boleh|bisa|ceritakan|gimana|kuliah|kapan|di mana|berapa|pengalaman|pendidikan|kontak|menghubungi|tentang|proyek|unduh|jelaskan|kerja|siapa)\b/i.test(question) ? 'id' : 'en';
}

export function materializeChatReply({ ids = [], language = 'en', complete = false, unavailable = false }) {
  const chosen = [...new Set(ids)].map((id) => records[id]);
  const status = unavailable ? 'unavailable' : !chosen.length ? 'unknown' : complete ? 'answered' : 'partial';
  const paragraphs = chosen.map((record) => record[language]);
  if (status !== 'answered') paragraphs.push(messages[language][status]);
  const sources = chosen.flatMap((record) => record.sources);
  if (status !== 'answered') sources.push(contact);
  return {
    status, language, text: paragraphs.join('\n\n'),
    sources: [...new Map(sources.map((source) => [source.href, { ...source,
      label: language === 'id' && source.download ? 'Unduh CV' : source.label,
    }])).values()],
  };
}

const faq = new Map([
  ['cv', 'cv'], ['download cv', 'cv'], ['unduh cv', 'cv'], ['where can i download the cv', 'cv'], ['di mana saya bisa unduh cv', 'cv'],
  ['experience', 'experience'], ['pengalaman', 'experience'],
  ['education', 'education'], ['pendidikan', 'education'], ['rafi kuliah di mana', 'education'],
  ['projects', 'projects'], ['proyek', 'projects'],
  ['contact', 'contact'], ['contact rafi', 'contact'], ['kontak rafi', 'contact'], ['bagaimana cara menghubungi rafi', 'contact'],
  ['skills', 'skills'], ['about rafi', 'about'], ['who is rafi', 'about'], ['tentang rafi', 'about'], ['siapa rafi', 'about'],
]);

export function findChatFaq(question) {
  const normalized = question.toLowerCase().replace(/[.!?]+$/, '').trim();
  const id = faq.get(normalized);
  return id ? materializeChatReply({ ids: [id], language: chatLanguage(question), complete: true }) : null;
}
