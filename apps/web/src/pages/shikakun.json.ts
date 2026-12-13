import type { APIRoute } from 'astro';
import { buildResume } from '../lib/profile';
import { loadProfile } from '../lib/profile-data';

export const GET: APIRoute = async (context) => {
  const { profile, ...sources } = await loadProfile();
  const site = context.site ?? new URL('https://shikakun.com');
  const resume = profile ? buildResume({ ...sources, profile, site }) : {};

  return new Response(JSON.stringify(resume, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
