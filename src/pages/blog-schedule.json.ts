// The times at which waiting articles go public, and nothing else about them. Read by workers/blog-clock.
import type { APIRoute } from 'astro';
import { waitingTimes } from '../data/posts';

export const prerender = true;

export const GET: APIRoute = () => new Response(JSON.stringify({ waiting: waitingTimes }));
