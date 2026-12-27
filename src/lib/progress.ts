/**
 * Completion ticks live only in this browser's localStorage. Every access is
 * guarded because storage can be disabled in private or embedded contexts.
 */
export const COMPLETED_STORAGE_KEY = 'flag-visualizer-completed';

export const readCompletedFlags = (): string[] => {
	try {
		const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return [...new Set(parsed.filter((item): item is string => typeof item === 'string'))];
	} catch {
		return [];
	}
};

export const markFlagCompleted = (flagId: string): string[] => {
	const next = [...new Set([...readCompletedFlags(), flagId])];
	try {
		window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(next));
	} catch {
		// Ignore unavailable or full storage; completion ticks are optional.
	}
	return next;
};
