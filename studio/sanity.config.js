import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { contact } from './schemaTypes/contact.js';
import { education } from './schemaTypes/education.js';
import { experience } from './schemaTypes/experience.js';
import { gallery } from './schemaTypes/gallery.js';
import { profile } from './schemaTypes/profile.js';

export default defineConfig({
  title: 'Rafi Portfolio',
  projectId: 'jbfwgudd',
  dataset: 'production',
  plugins: [structureTool()],
  schema: { types: [education, experience, gallery, profile, contact] },
  document: { singletons: ['profile', 'gallery', 'contact'] },
});
