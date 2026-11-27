import { defineField } from 'sanity';

function isYear(value) {
  return Number.isInteger(value) && value >= 1000 && value <= 9999;
}

export function careerFields({ organization = 'Organization', role = 'Role' } = {}) {
  const period = role.toLowerCase();
  return [
    defineField({
      name: 'organization',
      title: organization,
      type: 'string',
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || /\S/.test(value) || `Enter the ${organization.toLowerCase()} name.`
      )),
    }),
    defineField({
      name: 'role',
      title: role,
      type: 'string',
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || /\S/.test(value) || `Enter the ${period}.`
      )),
    }),
    defineField({ name: 'category', title: 'Category', type: 'string' }),
    defineField({
      name: 'startYear',
      title: 'Start year',
      type: 'number',
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || isYear(value) || 'Enter a four-digit start year.'
      )),
    }),
    defineField({
      name: 'isCurrent',
      title: `Current ${period} (Present)`,
      type: 'boolean',
      options: { layout: 'checkbox' },
    }),
    defineField({
      name: 'endYear',
      title: 'End year',
      description: `Leave blank if the ${period} is ongoing or the end year is unknown.`,
      type: 'number',
      validation: (rule) => rule.custom((year, { document }) => {
        if (year === undefined) return true;
        if (document?.isCurrent) return `Clear the end year for a current ${period}.`;
        if (!isYear(year)) return 'Enter a four-digit end year.';
        if (isYear(document?.startYear) && year < document.startYear) {
          return 'Enter an end year on or after the start year.';
        }
        return true;
      }),
    }),
    defineField({ name: 'logo', title: `${organization} logo`, type: 'image' }),
  ];
}

export const careerPreview = { select: { title: 'organization', subtitle: 'role', media: 'logo' } };
