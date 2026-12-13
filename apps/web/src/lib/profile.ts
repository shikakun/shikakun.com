import type { CollectionEntry } from 'astro:content';
import { extractExcerpt, toPlainParagraphs } from './excerpt';
import { compareByDateDesc, getPageDate } from './page-date';

type ProfileEntry = Pick<CollectionEntry<'profile'>, 'data' | 'body'>;
type HistoryEntry = Pick<CollectionEntry<'history'>, 'id' | 'data' | 'body'>;
type TalkEntry = Pick<CollectionEntry<'talks'>, 'id' | 'data' | 'body'>;
type ProjectEntry = Pick<CollectionEntry<'pages'>, 'id' | 'data' | 'body'>;

type Sources<H extends HistoryEntry, T extends TalkEntry, P extends ProjectEntry> = {
  history: H[];
  talks: T[];
  projects: P[];
};

export type Chapter<
  H extends HistoryEntry = HistoryEntry,
  T extends TalkEntry = TalkEntry,
  P extends ProjectEntry = ProjectEntry,
> = {
  entry: H;
  projects: P[];
  talks: T[];
};

const startOf = (date: string): string => date.split('/')[0];

const endOf = (date: string): string | undefined => date.split('/')[1];

// 年だけ・年月だけの日付は、その期間の初日として比べる
const toComparable = (date: string): string => {
  const [year, month = '01', day = '01'] = startOf(date).split('-');
  return `${year}-${month}-${day}`;
};

const byDateDesc = (a: string, b: string): number => toComparable(b).localeCompare(toComparable(a));

const sortHistory = <H extends HistoryEntry>(history: H[]): H[] =>
  [...history].sort((a, b) => byDateDesc(a.data.start, b.data.start));

const sortTalks = <T extends TalkEntry>(talks: T[]): T[] =>
  [...talks].sort((a, b) => byDateDesc(a.data.date, b.data.date));

const toPlainText = (body: string | undefined): string | undefined =>
  toPlainParagraphs(body).join('\n\n') || undefined;

export function buildChapters<H extends HistoryEntry, T extends TalkEntry, P extends ProjectEntry>({
  history,
  talks,
  projects,
}: Sources<H, T, P>): Chapter<H, T, P>[] {
  const chapters: Chapter<H, T, P>[] = sortHistory(history).map((entry) => ({
    entry,
    projects: [],
    talks: [],
  }));
  const findChapter = (date: string) =>
    chapters.find(({ entry }) => toComparable(entry.data.start) <= toComparable(date));

  for (const project of [...projects].sort(compareByDateDesc)) {
    const date = getPageDate(project);
    if (date) {
      findChapter(date)?.projects.push(project);
    }
  }
  for (const talk of sortTalks(talks)) {
    findChapter(talk.data.date)?.talks.push(talk);
  }
  return chapters;
}

export function buildCategories<
  H extends HistoryEntry,
  T extends TalkEntry,
  P extends ProjectEntry,
>({ history, talks, projects }: Sources<H, T, P>) {
  const sorted = sortHistory(history);
  return {
    careers: sorted.filter((entry) => entry.data.category === 'career'),
    educations: sorted.filter((entry) => entry.data.category === 'education'),
    projects: [...projects].sort(compareByDateDesc),
    talks: sortTalks(talks),
  };
}

export function buildResume({
  profile,
  history,
  talks,
  projects,
  site,
}: Sources<HistoryEntry, TalkEntry, ProjectEntry> & { profile: ProfileEntry; site: URL }) {
  const { careers, educations } = buildCategories({ history, talks, projects });
  const pageUrl = (id: string) => new URL(`/${id}/`, site).href;

  const projectItems = projects.flatMap((project) => {
    const date = getPageDate(project);
    if (!date) {
      return [];
    }
    return {
      name: project.data.title,
      description: project.data.description ?? (extractExcerpt(project.body) || undefined),
      startDate: startOf(date),
      endDate: endOf(date),
      url: pageUrl(project.id),
    };
  });
  const talkItems = talks.map((talk) => ({
    name: talk.data.title,
    description: toPlainText(talk.body),
    type: 'talk',
    entity: talk.data.event,
    startDate: talk.data.date,
    url: talk.data.page ? pageUrl(talk.data.page.id) : talk.data.url,
  }));

  return {
    basics: {
      name: profile.data.name,
      label: profile.data.role,
      summary: toPlainText(profile.body),
      url: new URL('/shikakun/', site).href,
    },
    work: careers.flatMap((entry) =>
      entry.data.category === 'career'
        ? {
            name: entry.data.organization,
            position:
              [...(entry.data.positions ?? [])].sort((a, b) => byDateDesc(a.start, b.start))[0]
                ?.title ?? entry.data.unit,
            startDate: entry.data.start,
            endDate: entry.data.end,
            summary: toPlainText(entry.body),
          }
        : [],
    ),
    education: educations.flatMap((entry) =>
      entry.data.category === 'education'
        ? {
            institution: entry.data.organization,
            area: entry.data.unit,
            startDate: entry.data.start,
            endDate: entry.data.end,
          }
        : [],
    ),
    projects: [...projectItems, ...talkItems].sort((a, b) => byDateDesc(a.startDate, b.startDate)),
  };
}

export function buildPerson({
  profile,
  history,
  site,
}: Pick<Sources<HistoryEntry, TalkEntry, ProjectEntry>, 'history'> & {
  profile: ProfileEntry;
  site: URL;
}) {
  const sorted = sortHistory(history);
  const toOrganization = (entry: HistoryEntry) => ({
    '@type': entry.data.category === 'education' ? 'EducationalOrganization' : 'Organization',
    name: entry.data.organization,
  });
  const isCurrent = (entry: HistoryEntry) =>
    entry.data.category === 'career' && entry.data.end === undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.data.name,
    jobTitle: profile.data.role,
    description: toPlainText(profile.body),
    url: new URL('/shikakun/', site).href,
    worksFor: sorted.filter(isCurrent).map(toOrganization),
    alumniOf: sorted.filter((entry) => !isCurrent(entry)).map(toOrganization),
  };
}
