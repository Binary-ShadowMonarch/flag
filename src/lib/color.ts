export type RGB = { r: number; g: number; b: number };

export const parseHex = (hex: string): RGB => {
	const clean = hex.replace('#', '').trim();
	const expanded =
		clean.length === 3
			? clean
					.split('')
					.map((c) => c + c)
					.join('')
			: clean.padEnd(6, '0').slice(0, 6);
	return {
		r: parseInt(expanded.slice(0, 2), 16),
		g: parseInt(expanded.slice(2, 4), 16),
		b: parseInt(expanded.slice(4, 6), 16)
	};
};

const toByte = (n: number) =>
	Math.round(Math.min(255, Math.max(0, n)))
		.toString(16)
		.padStart(2, '0');

export const toHex = ({ r, g, b }: RGB): string => `#${toByte(r)}${toByte(g)}${toByte(b)}`;

/** Mix two hex colours by `amountOfA` (0 = b, 1 = a). */
export const mixHex = (a: string, b: string, amountOfA: number): string => {
	const ca = parseHex(a);
	const cb = parseHex(b);
	const t = Math.min(1, Math.max(0, amountOfA));
	return toHex({
		r: ca.r * t + cb.r * (1 - t),
		g: ca.g * t + cb.g * (1 - t),
		b: ca.b * t + cb.b * (1 - t)
	});
};

/** WCAG relative luminance for a hex colour. */
export const relativeLuminance = (hex: string): number => {
	const { r, g, b } = parseHex(hex);
	const linear = (value: number) => {
		const s = value / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

export const contrastRatio = (a: string, b: string): number => {
	const la = relativeLuminance(a);
	const lb = relativeLuminance(b);
	const lighter = Math.max(la, lb);
	const darker = Math.min(la, lb);
	return (lighter + 0.05) / (darker + 0.05);
};

export const isLightColor = (hex: string, threshold = 0.7): boolean =>
	relativeLuminance(hex) >= threshold;
