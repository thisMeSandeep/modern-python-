import { getCollection, type CollectionEntry } from 'astro:content';

export const parts = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Start here if you are new to Python. No programming experience is needed.',
  },
  {
    id: 'python-in-depth',
    title: 'Python in Depth',
    description:
      'Classes, generators, decorators and type hints: the features you will meet in every serious codebase.',
  },
  {
    id: 'professional-python',
    title: 'Professional Python',
    description:
      'Concurrency, performance, design, packaging, libraries and interview preparation.',
  },
];

export interface ChapterLink {
  id: string;
  /** Number shown to the learner, such as "5.2". */
  number: string;
  title: string;
  /** Missing until the chapter is written. */
  href?: string;
  entry?: CollectionEntry<'chapters'>;
}

export interface SectionLink {
  id: string;
  number: number;
  part: number;
  title: string;
  summary: string;
  level: string;
  /** Text for search engines. */
  description: string;
  /** Missing until the section has a written chapter. */
  href?: string;
  chapters: ChapterLink[];
}

/** The whole curriculum in teaching order. All navigation is built from this. */
export async function getCurriculum(): Promise<SectionLink[]> {
  const written = new Map((await getCollection('chapters')).map((entry) => [entry.id, entry]));
  const sections = (await getCollection('sections')).sort((a, b) => a.data.order - b.data.order);

  const curriculum = sections.map(({ id: sectionId, data }): SectionLink => {
    const chapters = data.chapters.map(({ slug, title }, index): ChapterLink => {
      const id = `${sectionId}/${slug}`;
      const entry = written.get(id);
      written.delete(id);
      return {
        id,
        number: `${data.order}.${index + 1}`,
        title: entry?.data.title ?? title,
        href: entry && `/learn/${id}/`,
        entry,
      };
    });
    return {
      id: sectionId,
      number: data.order,
      part: data.part,
      title: data.title,
      summary: data.summary,
      level: data.level,
      description: `${data.summary} Section ${data.order} of the Modern Python course, with ${data.chapters.length} chapters.`,
      href: chapters.some((chapter) => chapter.href) ? `/learn/${sectionId}/` : undefined,
      chapters,
    };
  });

  if (written.size) {
    throw new Error(`Add these chapters to their section file: ${[...written.keys()].join(', ')}`);
  }
  return curriculum;
}
