import { defineArrayMember, defineField, defineType } from 'sanity';

export const projectCategories = [
  { title: 'Web Apps', value: 'web-app' },
  { title: 'Mobile Apps', value: 'mobile-app' },
  { title: 'AI Integration', value: 'ai-integration' },
];

const purposes = [
  { title: 'Problem-solving case study', value: 'problem-solving' },
  { title: 'Skill practice or design exploration', value: 'skill-practice' },
];
const statuses = [
  { title: 'Concept', value: 'concept' },
  { title: 'Interactive prototype', value: 'prototype' },
  { title: 'Released', value: 'released' },
];

const hasText = (value) => typeof value === 'string' && /\S/.test(value);
const solvesProblem = (document) => document?.purpose === 'problem-solving';
const practicesSkills = (document) => document?.purpose === 'skill-practice';
const usesAi = (document) => document?.category === 'ai-integration';

function requiredText(rule) {
  return rule.required().custom((value) => value === undefined || hasText(value) || 'Enter meaningful text.');
}

function choice(name, title, list, description) {
  return defineField({
    name, title, description, type: 'string', group: 'overview', options: { list },
    validation: (rule) => rule.required().valid(list.map(({ value }) => value)),
  });
}

function storyText(name, title, description, requiredWhen) {
  return defineField({
    name, title, description, type: 'text', rows: 3,
    validation: (rule) => rule.custom((value, { document }) => (
      !requiredWhen?.(document) || hasText(value) || `Enter ${title.toLowerCase()}.`
    )),
  });
}

function story(name, title, group, applies, fields) {
  return defineField({
    name, title, group, type: 'object', fields,
    hidden: ({ document }) => !applies(document),
    validation: (rule) => rule.custom((value, { document }) => (
      !applies(document) || Boolean(value) || `Complete ${title.toLowerCase()}.`
    )),
  });
}

const alt = defineField({
  name: 'alt', title: 'Alt text', type: 'string',
  description: 'Describe what this screenshot shows.',
  validation: requiredText,
});

function projectLink(name, title) {
  return defineField({ name, title, type: 'url',
    validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
  });
}

export const project = defineType({
  name: 'project', title: 'Project', type: 'document',
  groups: [
    { name: 'overview', title: 'Overview', default: true },
    { name: 'story', title: 'Story' },
    { name: 'ai', title: 'AI', hidden: ({ document }) => !usesAi(document) },
    { name: 'media', title: 'Media' },
    { name: 'links', title: 'Links' },
  ],
  initialValue: { order: 100 },
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'overview', validation: requiredText }),
    defineField({
      name: 'slug', title: 'Slug', type: 'slug', group: 'overview',
      description: 'Generate from the title. Keep this stable once the project URL is shared.',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required().custom((value) => (
        value === undefined || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current ?? '')
        || 'Use lowercase letters, digits, and single hyphens.'
      )),
    }),
    choice('category', 'Category', projectCategories, 'Choose the collection that best matches the work you want to showcase.'),
    choice('purpose', 'Project purpose', purposes, 'Choose the kind of story you can tell about the project.'),
    choice('status', 'Status', statuses, 'Describe the current state of the project. Use Released for a confirmed release.'),
    defineField({
      name: 'summary', title: 'Short summary', type: 'text', rows: 2, group: 'overview',
      description: 'One or two short sentences in English for the project card.',
      validation: (rule) => requiredText(rule).max(180),
    }),
    defineField({
      name: 'role', title: 'Your role', type: 'string', group: 'overview',
      description: 'State what you contributed, such as UI/UX Design or Frontend Development.',
      validation: requiredText,
    }),
    defineField({
      name: 'audience', title: 'Target audience', type: 'string', group: 'overview',
      description: 'Who would use this project or benefit from it?',
    }),
    defineField({
      name: 'technologies', title: 'Technologies', type: 'array', group: 'overview',
      description: 'List the tools actually used. Use their usual names, such as React or Flutter.',
      options: { layout: 'tags' },
      of: [defineArrayMember({ type: 'string', validation: requiredText })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'order', title: 'Display order', type: 'number', group: 'overview',
      description: 'Lower numbers appear first within a collection.',
      validation: (rule) => rule.required().integer().min(0),
    }),
    story('problemStory', 'Problem-solving story', 'story', solvesProblem, [
      storyText('problem', 'Problem', 'Describe who faced the problem and what was difficult for them.', solvesProblem),
      storyText('solution', 'Solution', 'Describe what you made and the key decisions behind it.', solvesProblem),
      storyText('outcome', 'Observed outcome', 'Describe a result you observed. Leave blank when the impact is unknown.'),
      storyText('evidence', 'Evidence', 'If you include an outcome, explain how you observed or measured it.',
        (document) => solvesProblem(document) && hasText(document.problemStory?.outcome)),
    ]),
    story('practiceStory', 'Skill practice story', 'story', practicesSkills, [
      storyText('goal', 'Learning goal', 'Name the design or technical skill you set out to practice.', practicesSkills),
      storyText('exploration', 'What you explored', 'Describe the approach, interactions, or ideas you tried.', practicesSkills),
      storyText('reflection', 'What you learned', 'Summarize what worked, what changed, or what you would try next.'),
    ]),
    story('aiDetails', 'AI workflow', 'ai', usesAi, [
      storyText('input', 'Input', 'Describe what goes into the AI feature, such as text, an image, or selected context.', usesAi),
      storyText('function', 'AI function', 'Explain what the AI does with the input. Name the model or service if relevant.', usesAi),
      storyText('output', 'Output', 'Describe what users receive and what they can do with it.', usesAi),
      storyText('limitations', 'Limitations', 'Record known failure cases or where human review is needed.'),
    ]),
    defineField({
      name: 'cover', title: 'Cover image', type: 'image', group: 'media', fields: [alt],
      description: 'Choose a wide screenshot for the project card and the first gallery thumbnail.',
      options: { hotspot: { previews: [{ title: 'Project card (16:9)', aspectRatio: 16 / 9 }] } },
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: 'screenshots', title: 'Additional screenshots', type: 'array', group: 'media',
      description: 'Add desktop or mobile views in the order they should appear in the thumbnail strip.',
      validation: (rule) => rule.max(11),
      of: [defineArrayMember({
        name: 'projectScreenshot', title: 'Screenshot', type: 'image',
        validation: (rule) => rule.required().assetRequired(),
        fields: [
          defineField({
            name: 'caption', title: 'Screen name', type: 'string',
            description: 'A short label, such as Mobile checkout or Desktop catalog.',
            validation: requiredText,
          }),
          alt,
        ],
        preview: { select: { title: 'caption', media: 'asset' } },
      })],
    }),
    defineField({
      name: 'links', title: 'Project links', type: 'object', group: 'links',
      description: 'Add links that visitors are allowed to access.',
      fields: [
        projectLink('liveUrl', 'Live site or app'),
        projectLink('demoUrl', 'Demo'),
        projectLink('repositoryUrl', 'Repository'),
        projectLink('designUrl', 'Design file'),
      ],
    }),
  ],
  preview: {
    select: { title: 'title', category: 'category', purpose: 'purpose', status: 'status', media: 'cover' },
    prepare({ title, category, purpose, status, media }) {
      const subtitle = [projectCategories.find(({ value }) => value === category)?.title,
        purposes.find(({ value }) => value === purpose)?.title,
        statuses.find(({ value }) => value === status)?.title].filter(Boolean).join(' · ');
      return { title, subtitle, media };
    },
  },
});
