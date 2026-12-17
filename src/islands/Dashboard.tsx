import { bookmarks, chapterToContinue, completed, reading, recentIds } from '../lib/learner';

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
  const visited = find(recentIds(reading.value));
  if (!done.length && !saved.length && !visited.length) return null;

  const nextId = chapterToContinue([...byId.keys()], reading.value, completed.value);
  const next = nextId ? byId.get(nextId) : undefined;
  const place = nextId ? reading.value[nextId] : undefined;
  const recent = visited.filter((chapter) => chapter !== next).slice(0, 4);

  return (
    <section class="dashboard" aria-label="Your learning">
      {next && (
        <div>
          <h2 class="label">{place ? 'Continue learning' : 'Next chapter'}</h2>
          <a
            class="dashboard-title"
            href={place?.heading ? `${next.href}#${place.heading}` : next.href}
          >
            {next.title}
          </a>
          <p>
            Chapter {next.number}
            {place && `, ${place.read}% read`}
          </p>
        </div>
      )}
      <div>
        <h2 class="label">Progress</h2>
        <progress value={done.length} max={chapters.length} aria-label="Chapters completed" />
        <p>
          {done.length} of {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'}{' '}
          completed
        </p>
      </div>
      <ChapterList title="Bookmarks" chapters={saved} />
      <ChapterList title="Recent" chapters={recent} />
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
