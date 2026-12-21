import { describe, expect, it } from 'vitest';
import { NEPAL_COLORS } from './palette';

describe('Nepal palette', () => {
	it('uses the specified flag colours', () => {
		expect(NEPAL_COLORS.crimson).toBe('#DC143C');
		expect(NEPAL_COLORS.blue).toBe('#003893');
		expect(NEPAL_COLORS.white).toBe('#FFFFFF');
	});
});
