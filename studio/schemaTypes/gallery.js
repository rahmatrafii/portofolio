import { defineArrayMember, defineField, defineType } from 'sanity';

const maxPhotos = 12;

export const gallery = defineType({
  name: 'gallery',
  title: 'Gallery',
  type: 'document',
  fields: [
    defineField({
      name: 'photos',
      title: 'Photos',
      description: `Add up to ${maxPhotos} photos. Reorder them to set the display order.`,
      type: 'array',
      validation: (rule) => rule.max(maxPhotos).error(`Remove photos until the gallery has ${maxPhotos} or fewer.`),
      of: [defineArrayMember({
        name: 'galleryPhoto',
        title: 'Photo',
        type: 'image',
        options: {
          hotspot: { previews: [{ title: 'Gallery (4:5)', aspectRatio: 4 / 5 }] },
        },
        validation: (rule) => rule.required().assetRequired().error('Upload an image for this photo.'),
        fields: [defineField({
          name: 'alt',
          title: 'Alt text',
          description: 'Describe the main subject or activity in the photo.',
          type: 'string',
          validation: (rule) => rule.required().custom((value) => (
            value === undefined || (typeof value === 'string' && value.trim().length > 0)
            || 'Describe the photo for visitors who cannot see it.'
          )),
        })],
        preview: { select: { title: 'alt', media: 'asset' } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Gallery' }) },
});
