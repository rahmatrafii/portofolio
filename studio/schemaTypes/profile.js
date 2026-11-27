import { defineArrayMember, defineField, defineType } from 'sanity';

export const profile = defineType({
  name: 'profile',
  title: 'Profile',
  type: 'document',
  fields: [
    defineField({
      name: 'bioHeading',
      title: 'Bio heading',
      type: 'string',
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || /\S/.test(value) || 'Enter a heading for the bio.'
      )),
    }),
    defineField({
      name: 'biography',
      title: 'Bio paragraphs',
      type: 'array',
      of: [defineArrayMember({ type: 'text', rows: 3 })],
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || (value.length > 0 && value.every((paragraph) => typeof paragraph === 'string' && /\S/.test(paragraph)))
        || 'Add at least one paragraph and fill in or remove any blank paragraphs.'
      )),
    }),
  ],
  preview: { select: { title: 'bioHeading' } },
});
