import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { contact } from './schemaTypes/contact.js';
import { education } from './schemaTypes/education.js';
import { experience } from './schemaTypes/experience.js';
import { gallery } from './schemaTypes/gallery.js';
import { profile } from './schemaTypes/profile.js';
import { project } from './schemaTypes/project.js';
import { portfolioStructure, projectTemplates } from './projectStructure.js';

export default defineConfig({
  title: 'Rafi Portfolio',
  projectId: 'jbfwgudd',
  dataset: 'production',
  plugins: [structureTool({ structure: portfolioStructure })],
  schema: {
    types: [education, experience, gallery, profile, contact, project],
    templates: (previous) => [...previous, ...projectTemplates],
  },
  document: { singletons: ['profile', 'gallery', 'contact'] },
});
