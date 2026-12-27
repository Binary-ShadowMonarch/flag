import { redirect } from '@sveltejs/kit';
import { listMeta } from '../lib/flags/registry';

export const prerender = true;

export const load = () => {
	const first = listMeta()[0];
	if (!first) return {};
	// SvelteKit redirects are control-flow values thrown by design.
	// eslint-disable-next-line @typescript-eslint/only-throw-error
	throw redirect(307, `/flags/${first.id}`);
};
