import { describe, expect, it } from 'vitest';
import { stepIndexFromParam, stepParamFromIndex } from './url';

describe('?step= URL helpers', () => {
	it('maps 1-based clause numbers to 0-based indexes', () => {
		expect(stepIndexFromParam('1', 24)).toBe(0);
		expect(stepIndexFromParam('13', 24)).toBe(12);
		expect(stepIndexFromParam('24', 24)).toBe(23);
	});

	it('round-trips every step', () => {
		for (let index = 0; index < 24; index++) {
			expect(stepIndexFromParam(stepParamFromIndex(index), 24)).toBe(index);
		}
	});

	it('clamps out-of-range numbers and ignores invalid values', () => {
		expect(stepIndexFromParam('0', 24)).toBe(0);
		expect(stepIndexFromParam('999', 24)).toBe(23);
		expect(stepIndexFromParam('-4', 24)).toBe(0);
		expect(stepIndexFromParam('4.6', 24)).toBe(4);
		expect(stepIndexFromParam(null, 24)).toBeNull();
		expect(stepIndexFromParam('', 24)).toBeNull();
		expect(stepIndexFromParam('moon', 24)).toBeNull();
		expect(stepIndexFromParam('5', 0)).toBeNull();
	});
});
