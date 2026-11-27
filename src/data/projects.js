export const projectCategories = [
  { slug: 'web-app', label: 'Web Apps', description: 'Landing pages and web application projects.' },
  { slug: 'mobile-app', label: 'Mobile Apps', description: 'Projects focused on mobile app experiences.' },
  { slug: 'ai-integration', label: 'AI Integration', description: 'Projects focused on integrating AI into products and workflows.' },
];

const sesiCoffeeImages = '/images/projects/sesi-coffee';
const rafnitureImages = '/images/projects/rafniture';

export const projects = [{
  category: 'web-app',
  slug: 'sesi-coffee',
  title: 'Sesi Coffee',
  summary: 'A responsive landing page concept for a coffee shop.',
  description: 'I designed a video-led introduction, a filterable menu, and a photo gallery to help prospective visitors explore the space and plan a visit. The responsive prototype uses sample content and imagery.',
  role: 'UI/UX Design',
  image: `${sesiCoffeeImages}/landing-desktop.webp`,
  technologies: [
    { name: 'React', icon: '/icons/react.svg' },
    { name: 'TypeScript', icon: '/icons/typescript.svg' },
    { name: 'Vite', icon: '/icons/vite.svg' },
    { name: 'GSAP', icon: '/icons/gsap.svg' },
    { name: 'CSS', icon: '/icons/css.svg' },
  ],
  screenshots: [
    { src: `${sesiCoffeeImages}/katalog-detail-desktop.webp`, width: 960, height: 600, caption: 'Desktop menu', alt: 'Drink category, Signature filter and selected Dirty Latte' },
    { src: `${sesiCoffeeImages}/galeri-desktop.webp`, width: 960, height: 600, caption: 'Atmosphere gallery', alt: 'Indoor and outdoor seating in the horizontal photo gallery' },
    { src: `${sesiCoffeeImages}/video-showreel-desktop.webp`, width: 960, height: 600, caption: 'Video showreel', alt: 'Video of the coffee shop playing in an overlay above the home page' },
    { src: `${sesiCoffeeImages}/kunjungi-desktop.webp`, width: 960, height: 600, caption: 'Visit information', alt: 'Sample opening hours, location and contact buttons' },
    { src: `${sesiCoffeeImages}/landing-mobile.webp`, width: 375, height: 812, caption: 'Mobile home', alt: 'Video backdrop with menu and directions buttons on a narrow screen' },
    { src: `${sesiCoffeeImages}/katalog-mobile.webp`, width: 375, height: 812, caption: 'Mobile menu', alt: 'Pastry category with Tiramisu Ball selected' },
  ],
}, {
  category: 'web-app',
  slug: 'rafniture',
  title: 'Rafniture',
  summary: 'A responsive landing page concept for a bespoke furniture studio.',
  description: 'I designed a furniture studio website that pairs an editorial layout with an interactive room showcase, a filterable catalog, and a material configurator. The concept shows how visitors could explore pieces by room and compare timber, dimensions, and finishes using sample content and imagery.',
  role: 'UI/UX Design',
  image: `${rafnitureImages}/landing-desktop.webp`,
  technologies: [
    { name: 'Next.js', icon: '/icons/nextjs.svg' },
    { name: 'React', icon: '/icons/react.svg' },
    { name: 'TypeScript', icon: '/icons/typescript.svg' },
    { name: 'Tailwind CSS', icon: '/icons/tailwindcss.svg' },
    { name: 'Framer Motion', icon: '/icons/motion.svg' },
    { name: 'React Icons', icon: '/icons/react-icons.svg' },
  ],
  screenshots: [
    { src: `${rafnitureImages}/showcase-desktop.webp`, width: 960, height: 600, caption: 'Room showcase', alt: 'Interior photograph with selectable furniture hotspots and a case study sidebar' },
    { src: `${rafnitureImages}/catalog-desktop.webp`, width: 960, height: 600, caption: 'Furniture catalog', alt: 'Furniture catalog with room filters above a carousel of product cards' },
    { src: `${rafnitureImages}/atelier-desktop.webp`, width: 960, height: 600, caption: 'Material configurator', alt: 'Furniture preview beside controls for timber, dimensions, and finish' },
    { src: `${rafnitureImages}/process-desktop.webp`, width: 960, height: 600, caption: 'Commission process', alt: 'Commission process with a stage selector and an illustrated description' },
    { src: `${rafnitureImages}/landing-mobile.webp`, width: 375, height: 812, caption: 'Mobile home', alt: 'Furniture studio home page with layered photography and stacked layout on mobile' },
    { src: `${rafnitureImages}/atelier-mobile.webp`, width: 375, height: 812, caption: 'Mobile configurator', alt: 'Timber and size controls in the mobile material configurator' },
  ],
}];

export function resolveProjectRoute(pathname, entries = projects) {
  const path = pathname.replace(/\/+$/, '');
  if (!path) return { type: 'home' };
  let parts;
  try { parts = path.slice(1).split('/').map(decodeURIComponent); }
  catch { return { type: 'not-found' }; }
  const categorySlug = ['mobile-app-ai', 'web-app-ai'].includes(parts[0]) ? 'ai-integration' : parts[0];
  const category = projectCategories.find(({ slug }) => slug === categorySlug);
  if (!category || parts.length > 2) return { type: 'not-found' };
  if (parts.length === 1) return { type: 'category', category };
  const project = entries.find((item) => item.category === category.slug && item.slug === parts[1]);
  return project ? { type: 'detail', category, project } : { type: 'not-found', category };
}
