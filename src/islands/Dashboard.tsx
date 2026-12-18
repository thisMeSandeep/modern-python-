import { bookmarks } from '../lib/learner';

export interface ChapterInfo {
  id: string;
  number: string;
  title: string;
  href: string;
}

/** Bookmarks on the home page. Completion shows as a tick beside each chapter. */
export default function Dashboard({ chapters }: { chapters: ChapterInfo[] }) {
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  const saved = bookmarks.value.flatMap((id) => byId.get(id) ?? []);
  if (!saved.length) return null;

  return (
    <section class="dashboard" aria-label="Your learning">
      <ChapterList title="Bookmarks" chapters={saved} />
    </section>
  );
}

function ChapterList({ title, chapters }: { title: string; chapters: ChapterInfo[] }) {
  if (!chapters.length) return null;
  return (
    <div>
      <h2 class="label">{title}</h2>
      <ul>
        {chapters.map((chapter) => (
          <li key={chapter.id}>
            <a href={chapter.href}>{chapter.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
