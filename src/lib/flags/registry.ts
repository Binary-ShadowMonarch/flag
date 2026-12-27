import type { Flag, FlagIndexEntry, FlagRepository } from './types';

// Every flag folder contributes one small index module (metadata only) and one
// lazily loaded definition module. The gallery and command palette can inspect
// the index without pulling any flag or rendering library into the main chunk.
const indexModules = import.meta.glob<{ flagIndex: FlagIndexEntry }>('./*/meta.ts', {
	eager: true
});

const flagLoaders = import.meta.glob<{ flag: Flag }>('./*/index.ts');

const entries: FlagIndexEntry[] = Object.values(indexModules)
	.map((module) => module.flagIndex)
	.sort((a, b) => a.title.localeCompare(b.title));

const entryById = new Map(entries.map((entry) => [entry.id, entry]));
const loaderById = new Map(
	Object.entries(flagLoaders).map(([path, loader]) => {
		const match = /^\.\/([^/]+)\/index\.ts$/.exec(path);
		return [match?.[1] ?? path, loader];
	})
);

export const listMeta = (): FlagIndexEntry[] => entries;

export const load = async (id: string): Promise<Flag | undefined> => {
	if (!entryById.has(id)) return undefined;
	const loader = loaderById.get(id);
	if (!loader) return undefined;
	const module = await loader();
	return module.flag;
};

export const flagRepository: FlagRepository = { listMeta, load };

/** @deprecated Use `flagRepository`, `listMeta()` and `load()` instead. */
export const staticFlagRepository = flagRepository;
