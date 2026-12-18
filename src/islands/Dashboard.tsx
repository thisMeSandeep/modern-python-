import { bookmarks, completed } from '../lib/learner';

export interface ChapterInfo {
  id: string;
  number: string;
  title: string;
  href: string;
}

/** Progress on the home page. A new visitor does not see it. */
export default function Dashboard({ chapters }: { chapters: ChapterInfo[] }) {
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  const find = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);

  const done = find(completed.value);
  const saved = find(bookmarks.value);
  if (!done.length && !saved.length) return null;

  return (
    <section class="dashboard" aria-label="Your learning">
      <div>
        <h2 class="label">Progress</h2>
        <progress value={done.length} max={chapters.length} aria-label="Chapters completed" />
        <p>
          {done.length} of {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'}{' '}
          completed
        </p>
      </div>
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
