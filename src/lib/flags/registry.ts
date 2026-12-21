import type { Flag, FlagRepository } from './types';
import { nepalFlag } from './nepal';

const flags: Flag[] = [nepalFlag];

export const staticFlagRepository: FlagRepository = {
	list: () => flags.map(({ id, name }) => ({ id, name })),
	get: (id) => flags.find((flag) => flag.id === id)
};
