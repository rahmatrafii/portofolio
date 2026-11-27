import { projectCategories } from './schemaTypes/project.js';

export const projectTemplates = projectCategories.map(({ title, value }) => ({
  id: `project-${value}`, title: `${title} project`,
  schemaType: 'project', value: { category: value, order: 100 },
}));

const ordering = [{ field: 'order', direction: 'asc' }, { field: 'title', direction: 'asc' }];

export function portfolioStructure(S) {
  const projects = S.listItem().id('projects').title('Projects').child(
    S.list().id('projects-menu').title('Projects').items([
      S.listItem().id('all-projects').title('All projects').child(
        S.documentTypeList('project').title('All projects').defaultOrdering(ordering),
      ),
      ...projectCategories.map(({ title, value }) => S.listItem().id(value).title(title).child(
        S.documentTypeList('project').title(title).apiVersion('2025-02-19')
          .filter('_type == "project" && category == $category').params({ category: value })
          .defaultOrdering(ordering).initialValueTemplates([S.initialValueTemplateItem(`project-${value}`)]),
      )),
    ]),
  );
  const root = S.defaults();
  return root.items([
    ...root.getItems().filter((item) => item.getId() !== 'project'),
    projects,
  ]);
}
