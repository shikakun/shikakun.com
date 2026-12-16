import { validate } from '@jsonresume/schema';
import { describe, expect, it } from 'vitest';
import { buildChapters, buildPerson, buildResume } from './profile';

const career = {
  id: 'company',
  data: {
    category: 'career' as const,
    organization: '会社',
    position: 'デザイナー',
    start: '2012-04',
    end: '2023-12',
  },
  body: '説明の[リンク](https://example.com)です。',
};
const current = {
  id: 'current',
  data: { category: 'career' as const, organization: '現在の会社', start: '2024-01' },
  body: undefined,
};
const school = {
  id: 'school',
  data: {
    category: 'education' as const,
    organization: '大学',
    unit: '学科',
    start: '2008-04',
    end: '2011-03',
  },
  body: undefined,
};
const history = [career, current, school];

const talk = (id: string, date: string) => ({
  id,
  data: { date, title: id, event: 'イベント' },
  body: undefined,
});
const publication = (id: string, date: string) => ({
  id,
  data: { date, title: id, publisher: '媒体', url: `https://example.com/${id}` },
  body: '本文です。',
});
const project = (id: string, displayDate: string) => ({
  id,
  data: { title: id, displayDate },
  body: undefined,
});

describe('buildChapters', () => {
  it('日付より前に始まった章のうち最も新しい章に入れ、年だけの日付はその年の初日として比べる', () => {
    const chapters = buildChapters({
      history,
      talks: [talk('year-only', '2024'), talk('in-gap', '2011-10'), talk('too-old', '2001')],
      publications: [],
      projects: [],
    });
    expect(chapters.map(({ entry, talks }) => [entry.id, talks.map((t) => t.id)])).toEqual([
      ['current', ['year-only']],
      ['company', []],
      ['school', ['in-gap']],
    ]);
  });

  it('期間を持つProjectsは開始日で章に入れる', () => {
    const chapters = buildChapters({
      history,
      talks: [],
      publications: [],
      projects: [project('long-project', '2020/2025')],
    });
    expect(chapters.find(({ entry }) => entry.id === 'company')?.projects.map((p) => p.id)).toEqual(
      ['long-project'],
    );
  });
});

describe('buildResume', () => {
  const resume = buildResume({
    profile: {
      data: { name: 'shikakun', role: 'ソフトウェアデザイナー' },
      body: '要約です。',
    },
    history,
    talks: [
      {
        id: 'talk',
        data: {
          date: '2026-10',
          title: '登壇',
          event: 'イベント',
          page: { id: 'article', collection: 'pages' as const },
        },
        body: undefined,
      },
    ],
    publications: [publication('article', '2024-12-08')],
    projects: [project('long-project', '2020/2025')],
    site: new URL('https://example.com'),
  });

  it('経歴は記法を取り除いた説明を持つ', () => {
    expect(resume.work.find((work) => work.name === '会社')).toEqual({
      name: '会社',
      position: 'デザイナー',
      startDate: '2012-04',
      endDate: '2023-12',
      summary: '説明のリンクです。',
    });
  });

  it('期間を持つProjectsは開始日と終了日に分ける', () => {
    expect(resume.projects).toEqual([
      {
        name: 'long-project',
        summary: undefined,
        startDate: '2020',
        endDate: '2025',
        url: 'https://example.com/long-project/',
      },
    ]);
  });

  it('Projectsは、期間なら終了日で並べる', () => {
    const { projects } = buildResume({
      profile: { data: { name: 'shikakun', role: 'ソフトウェアデザイナー' }, body: undefined },
      history,
      talks: [],
      publications: [],
      projects: [project('short-project', '2025'), project('long-project', '2020/2026')],
      site: new URL('https://example.com'),
    });
    expect(projects.map(({ name }) => name)).toEqual(['long-project', 'short-project']);
  });

  it('登壇と執筆はtypeで区別して新しい順に並べ、記事のページがなければ外部のURLを持つ', () => {
    expect(resume.publications).toEqual([
      {
        name: '登壇',
        type: 'talk',
        publisher: 'イベント',
        releaseDate: '2026-10',
        url: 'https://example.com/article/',
        summary: undefined,
      },
      {
        name: 'article',
        type: 'article',
        publisher: '媒体',
        releaseDate: '2024-12-08',
        url: 'https://example.com/article',
        summary: '本文です。',
      },
    ]);
  });

  it('JSON Resumeのスキーマで検証して通る', async () => {
    const result = await new Promise<{ errors: unknown; valid: boolean }>((resolve) =>
      validate(JSON.parse(JSON.stringify(resume)), (errors, valid) => resolve({ errors, valid })),
    );
    expect(result).toEqual({ errors: null, valid: true });
  });
});

describe('buildPerson', () => {
  it('終わっていない経歴をworksForに、それ以外の経歴と学歴をalumniOfに入れる', () => {
    const person = buildPerson({
      profile: { data: { name: 'shikakun', role: 'ソフトウェアデザイナー' }, body: '' },
      history,
      site: new URL('https://example.com'),
    });
    expect(person.worksFor).toEqual([{ '@type': 'Organization', name: '現在の会社' }]);
    expect(person.alumniOf).toEqual([
      { '@type': 'Organization', name: '会社' },
      { '@type': 'EducationalOrganization', name: '大学' },
    ]);
  });
});
