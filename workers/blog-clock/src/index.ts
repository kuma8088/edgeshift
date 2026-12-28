import { DurableObject } from 'cloudflare:workers';
import { startPublishing } from './publish';

interface Env {
  CLOCK: DurableObjectNamespace<BlogClock>;
  GITHUB_TOKEN?: string;
}

const PERIOD = 15 * 60 * 1000; // On the hour, and at a quarter past, half past and a quarter to

/** Rings every 15 minutes: each alarm sets the next one. */
export class BlogClock extends DurableObject<Env> {
  /** Starts the clock if it stands still. Returns when it rings next and how it went last time. */
  async wind() {
    if (await this.ctx.storage.getAlarm() === null) await this.setNext();
    return { next: new Date((await this.ctx.storage.getAlarm())!).toISOString(), last: await this.ctx.storage.get('last') ?? null };
  }

  async alarm() {
    await this.setNext(); // First, so nothing below can stop the clock
    let result: string;
    try {
      // A new token is tried once, at once. When no article is due, GitHub looks and does nothing.
      const token = this.env.GITHUB_TOKEN;
      const id = token && await fingerprint(token);
      const isNew = Boolean(id) && id !== await this.ctx.storage.get('tried');
      result = await startPublishing(token, Date.now(), isNew);
      if (isNew) await this.ctx.storage.put('tried', id);
    } catch (error) {
      result = 'failed: ' + (error instanceof Error ? error.message : String(error));
      console.error(result);
    }
    await this.ctx.storage.put('last', { time: new Date().toISOString(), result });
  }

  private setNext() {
    return this.ctx.storage.setAlarm((Math.floor(Date.now() / PERIOD) + 1) * PERIOD);
  }
}

const fingerprint = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(byte => byte.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(_request, env) {
    return Response.json(await env.CLOCK.getByName('blog').wind(), { headers: { 'Cache-Control': 'no-store' } });
  },
} satisfies ExportedHandler<Env>;
