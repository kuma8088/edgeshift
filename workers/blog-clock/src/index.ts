import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { NonRetryableError } from 'cloudflare:workflows';
import { Refused, startPublishing } from './publish';

interface Env {
  GITHUB_TOKEN?: string;
}

/** Every 15 minutes. A failure shows as an errored instance, and the next run tries again. */
export class BlogClock extends WorkflowEntrypoint<Env, { force?: boolean }> {
  async run(event: WorkflowEvent<{ force?: boolean }>, step: WorkflowStep) {
    return step.do('start publishing', { retries: { limit: 3, delay: '20 seconds', backoff: 'exponential' }, timeout: '1 minute' }, async () => {
      try {
        return await startPublishing(this.env.GITHUB_TOKEN, Date.now(), event.payload?.force);
      } catch (error) {
        throw error instanceof Refused ? new NonRetryableError(error.message) : error;
      }
    });
  }
}

// No route leads here.
export default {
  fetch: () => new Response(null, { status: 404 }),
};
