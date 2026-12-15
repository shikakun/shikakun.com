import type { APIRoute } from 'astro';
import { stringifyResume } from '../lib/profile';
import { loadProfile } from '../lib/profile-data';

export const GET: APIRoute = async (context) => {
  const { profile, ...sources } = await loadProfile();
  const site = context.site ?? new URL('https://shikakun.com');
  const resume = profile ? stringifyResume({ ...sources, profile, site }) : '{}';

  return new Response(resume, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
