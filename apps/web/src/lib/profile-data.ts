import { getCollection } from 'astro:content';

export async function loadProfile() {
  const [profile] = await getCollection('profile');
  return {
    profile,
    history: await getCollection('history'),
    talks: await getCollection('talks'),
    projects: await getCollection(
      'pages',
      (page) => page.data.listed !== false && page.data.tags?.includes('projects') === true,
    ),
  };
}
