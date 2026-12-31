import { contrastRatio, mixHex, parseHex, relativeLuminance, toHex } from './color';
import type { FlagBrand, FlagPhase, PaletteEntry } from './flags/types';
import { BASE_THEMES, type ThemeName } from './theme-base';

export type Oklch = { l: number; c: number; h: number };

export type AccentSource = {
	palette: Record<string, PaletteEntry>;
	brand: FlagBrand;
};

export type AccentTokens = {
	/** The palette or neutral hex the accent was derived from. */
	source: string;
	accent: string;
	accentInk: string;
	accentContrast: string;
	accentSoft: string;
	accentRing: string;
	panelWash: string;
	paperWash: string;
};

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const NEAR_BLACK = '#1A1206';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const clampTint = (value: number) =>
	Number.isFinite(value) ? Math.min(1.6, Math.max(0, value)) : 1;

const srgbToLinear = (byte: number) => {
	const c = byte / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const linearToByte = (linear: number) => {
	const c = clamp01(linear);
	const s = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
	return Math.round(clamp01(s) * 255);
};

const normalizeHex = (hex: string): string => {
	const parsed = parseHex(hex);
	return toHex(parsed).toUpperCase();
};

/** Convert an sRGB hex colour to OKLCH (D65, Björn Ottosson's OKLab). */
export const hexToOklch = (hex: string): Oklch => {
	const { r, g, b } = parseHex(hex);
	const lr = srgbToLinear(r);
	const lg = srgbToLinear(g);
	const lb = srgbToLinear(b);

	const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
	const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
	const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

	const l_ = Math.cbrt(l);
	const m_ = Math.cbrt(m);
	const s_ = Math.cbrt(s);

	const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
	const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
	const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
	const c = Math.hypot(a, bb);
	const h = c < 1e-9 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
	return { l: L, c, h };
};

const linearRgbFor = (l: number, a: number, b: number): [number, number, number] => {
	const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = l - 0.0894841775 * a - 1.291485548 * b;

	const ll = l_ * l_ * l_;
	const mm = m_ * m_ * m_;
	const ss = s_ * s_ * s_;

	return [
		4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
		-1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
		-0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss
	];
};

const inGamut = ([r, g, b]: [number, number, number]) =>
	[r, g, b].every((value) => value >= -1e-4 && value <= 1 + 1e-4);

/** Convert OKLCH to sRGB, reducing chroma only when needed to stay in gamut. */
export const oklchToHex = ({ l, c, h }: Oklch): string => {
	const L = clamp01(l);
	const rad = (h * Math.PI) / 180;
	const a = Math.cos(rad);
	const b = Math.sin(rad);
	let chroma = Math.max(0, c);
	let rgb = linearRgbFor(L, chroma * a, chroma * b);
	if (!inGamut(rgb)) {
		let lo = 0;
		let hi = chroma;
		for (let i = 0; i < 32; i++) {
			const mid = (lo + hi) / 2;
			const candidate = linearRgbFor(L, mid * a, mid * b);
			if (inGamut(candidate)) lo = mid;
			else hi = mid;
		}
		chroma = lo;
		rgb = linearRgbFor(L, chroma * a, chroma * b);
	}
	return toHex({
		r: linearToByte(rgb[0]),
		g: linearToByte(rgb[1]),
		b: linearToByte(rgb[2])
	});
};

/** White, near-white or extremely dark/dull colours make poor UI accents. */
export const isUsableAccent = (hex: string): boolean => {
	if (!HEX.test(hex.trim())) return false;
	const { l, c } = hexToOklch(hex);
	return c >= 0.05 && l >= 0.1 && l <= 0.92;
};

const passesContrast = (hex: string, backgrounds: string[], minimum: number): boolean =>
	backgrounds.every((background) => contrastRatio(hex, background) >= minimum);

/**
 * Move only OKLCH lightness (keeping hue and chroma) until the colour clears
 * the contrast threshold against every background. The nearest passing
 * lightness to the original is chosen.
 */
const adjustLightness = (hex: string, backgrounds: string[], minimum: number): string => {
	const normalized = normalizeHex(hex);
	if (passesContrast(normalized, backgrounds, minimum)) return normalized;

	const { l, c, h } = hexToOklch(normalized);
	const darker = relativeLuminance(backgrounds[0]) > 0.5;
	const passesAt = (lightness: number) =>
		passesContrast(oklchToHex({ l: lightness, c, h }), backgrounds, minimum);

	let lightness: number;
	if (darker) {
		if (!passesAt(0)) return '#000000';
		let lo = 0;
		let hi = l;
		for (let i = 0; i < 32; i++) {
			const mid = (lo + hi) / 2;
			if (passesAt(mid)) lo = mid;
			else hi = mid;
		}
		lightness = lo;
		for (let i = 0; i < 30 && !passesAt(lightness); i++) lightness = Math.max(0, lightness - 0.004);
	} else {
		if (!passesAt(1)) return '#FFFFFF';
		let lo = l;
		let hi = 1;
		for (let i = 0; i < 32; i++) {
			const mid = (lo + hi) / 2;
			if (passesAt(mid)) hi = mid;
			else lo = mid;
		}
		lightness = hi;
		for (let i = 0; i < 30 && !passesAt(lightness); i++) lightness = Math.min(1, lightness + 0.004);
	}
	return oklchToHex({ l: lightness, c, h });
};

/**
 * Derive the five interface accent tokens plus subtle panel washes from a
 * flag colour. Unusable inputs (white, pale, dark or grey) fall back to the
 * theme's neutral ink so the returned tokens always meet their contrast rules.
 */
export const deriveAccent = (hex: string, theme: ThemeName, tint = 1): AccentTokens => {
	const base = BASE_THEMES[theme];
	const strength = clampTint(tint);
	const source = isUsableAccent(hex) ? normalizeHex(hex) : normalizeHex(base.ink);

	const accent = adjustLightness(source, [base.paper], 3);
	const alpha = Number(((theme === 'dark' ? 0.14 : 0.12) * strength).toFixed(4));
	const wash = Math.min(0.03, 0.02 * strength);
	const panelWash = mixHex(source, base.panel, wash);
	const paperWash = mixHex(source, base.paper, wash);

	// Soft tints sit on top of the theme and washed surfaces; accent text must
	// stay legible there too.
	const inkBackgrounds = [
		base.surface,
		base.paper,
		base.panel,
		paperWash,
		panelWash,
		mixHex(accent, base.surface, alpha),
		mixHex(accent, base.paper, alpha),
		mixHex(accent, base.panel, alpha),
		mixHex(accent, paperWash, alpha),
		mixHex(accent, panelWash, alpha)
	];
	const accentInk = adjustLightness(source, inkBackgrounds, 4.5);
	const accentRing = adjustLightness(source, [base.paper, base.surface], 3);

	const whiteContrast = contrastRatio('#FFFFFF', accent);
	const blackContrast = contrastRatio(NEAR_BLACK, accent);
	const accentContrast = whiteContrast >= blackContrast ? '#FFFFFF' : NEAR_BLACK;

	const rgb = parseHex(accent);
	const accentSoft = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;

	return {
		source,
		accent,
		accentInk,
		accentContrast,
		accentSoft,
		accentRing,
		panelWash,
		paperWash
	};
};

/**
 * Choose the flag's primary colour, then its secondary, then the neutral ink.
 * Derivation runs separately for light and dark themes.
 */
export const deriveFlagAccent = (flag: AccentSource, theme: ThemeName, tint = 1): AccentTokens => {
	const keys = [flag.brand.primary, flag.brand.secondary].filter(
		(key): key is string => typeof key === 'string' && key.length > 0
	);
	for (const key of keys) {
		const entry = flag.palette[key];
		if (entry && isUsableAccent(entry.hex)) return deriveAccent(entry.hex, theme, tint);
	}
	return deriveAccent(BASE_THEMES[theme].ink, theme, tint);
};

/** Unique palette colours in brand order, then the remaining palette entries. */
export const orderedFlagColors = (flag: AccentSource): string[] => {
	const keys = [flag.brand.primary, flag.brand.secondary, ...Object.keys(flag.palette)];
	const seen = new Set<string>();
	const colors: string[] = [];
	for (const key of keys) {
		if (!key) continue;
		const entry = flag.palette[key];
		if (!entry) continue;
		const normalized = entry.hex.toUpperCase();
		if (seen.has(normalized)) continue;
		seen.add(normalized);
		colors.push(entry.hex);
	}
	return colors;
};

/** One flag colour per phase, cycling through its palette in turn. */
export const phaseColors = (flag: AccentSource & { phases: FlagPhase[] }): string[] => {
	const colors = orderedFlagColors(flag);
	if (colors.length === 0) return flag.phases.map(() => BASE_THEMES.light.ink);
	return flag.phases.map((_, index) => colors[index % colors.length]);
};
