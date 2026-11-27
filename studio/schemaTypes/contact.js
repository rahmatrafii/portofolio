import { defineField, defineType } from 'sanity';

export const contact = defineType({
  name: 'contact',
  title: 'Contact',
  type: 'document',
  fields: [
    defineField({
      name: 'email',
      title: 'Business email',
      description: 'Enter the email address visitors can use to contact you.',
      type: 'email',
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || (typeof value === 'string' && value.length > 0 && value === value.trim())
        || 'Enter a business email address without spaces.'
      )),
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp number',
      description: 'Start with + and the country code (such as +62). Leave out spaces and the domestic leading zero.',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.regex(/^\+[1-9]\d{6,14}$/).error('Enter + followed by 7 to 15 digits, including the country code.'),
      ],
    }),
    defineField({
      name: 'githubUsername',
      title: 'GitHub username',
      description: 'Enter your GitHub username without @ or the profile URL.',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.max(39).regex(/^[a-z\d]+(?:-[a-z\d]+)*$/i)
          .error('Enter up to 39 letters, digits, or single hyphens between letters and digits.'),
      ],
    }),
    defineField({
      name: 'instagramUsername',
      title: 'Instagram username',
      description: 'Enter your Instagram username without @ or the profile URL.',
      type: 'string',
      validation: (rule) => [
        rule.required(),
        rule.max(30).regex(/^[a-z\d_]+(?:\.[a-z\d_]+)*$/i)
          .error('Enter up to 30 letters, digits, underscores, or single periods between them.'),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Contact' }) },
});
