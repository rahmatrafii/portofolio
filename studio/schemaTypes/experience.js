import { defineField, defineType } from 'sanity';
import { careerFields, careerPreview } from './careerFields.js';

export const experience = defineType({
  name: 'experience',
  title: 'Experience',
  type: 'document',
  fields: [
    ...careerFields(),
    defineField({ name: 'affiliation', title: 'Affiliation', type: 'string' }),
    defineField({ name: 'note', title: 'Note', type: 'text', rows: 2 }),
  ],
  preview: careerPreview,
});
