export const OPEN_PALETTE_EVENT = 'flag-visualizer:open-palette';

/** Ask the layout's command palette to open. */
export const openCommandPalette = (): void => {
	if (typeof window !== 'undefined') window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
};
