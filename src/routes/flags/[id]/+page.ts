import { error } from '@sveltejs/kit';
import { listMeta, load as loadFlag } from '../../../lib/flags/registry';

export const prerender = true;

export const entries = () => listMeta().map((entry) => ({ id: entry.id }));

export const load = async ({ params }: { params: { id: string } }) => {
	const flag = await loadFlag(params.id);
	if (!flag) error(404, 'Flag not found');
	return { flag };
};
