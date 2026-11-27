import { defineType } from 'sanity';
import { careerFields, careerPreview } from './careerFields.js';

export const education = defineType({
  name: 'education',
  title: 'Education',
  type: 'document',
  fields: careerFields({ organization: 'Institution', role: 'Program' }),
  preview: careerPreview,
});
