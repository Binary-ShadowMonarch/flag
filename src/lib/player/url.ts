/**
 * Helpers for the `?step=N` deep link (1-based clause number in the URL,
 * 0-based index in the player).
 */
export const stepParamFromIndex = (stepIndex: number): string =>
	String(Math.max(0, Math.round(stepIndex)) + 1);

/**
 * Parse a `?step=` value into a 0-based step index. Returns null when the
 * parameter is missing or not a finite number, which leaves the player in
 * autoplay mode.
 */
export const stepIndexFromParam = (raw: string | null, stepCount: number): number | null => {
	if (raw === null || raw.trim() === '' || stepCount <= 0) return null;
	const value = Number(raw);
	if (!Number.isFinite(value)) return null;
	return Math.min(stepCount - 1, Math.max(0, Math.round(value) - 1));
};
