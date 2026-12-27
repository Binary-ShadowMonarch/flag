import { describe, expect, it } from 'vitest';
import { NEPAL_COLORS, NEPAL_PALETTE } from './palette';

describe('Nepal palette', () => {
	it('uses the specified flag colours', () => {
		expect(NEPAL_COLORS.crimson).toBe('#DC143C');
		expect(NEPAL_COLORS.blue).toBe('#003893');
		expect(NEPAL_COLORS.white).toBe('#FFFFFF');
	});

	it('marks the colours as approximate and names each entry', () => {
		for (const [key, entry] of Object.entries(NEPAL_PALETTE)) {
			expect(entry.name.length).toBeGreaterThan(0);
			expect(entry.hex).toBe(NEPAL_COLORS[key as keyof typeof NEPAL_COLORS]);
			expect(entry.source).toBe('approximate');
		}
	});
});
