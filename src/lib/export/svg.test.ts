import { describe, expect, it } from 'vitest';
import { nepalFlag } from '../flags/nepal';
import { compareFlagToReference } from './reference-compare';

describe('SVG export of the finished flag', () => {
	it('matches static/reference-nepal.svg in paint order and region', () => {
		const result = compareFlagToReference(nepalFlag, 'nepal');
		expect(result.samples).toBeGreaterThan(10_000);
		expect(result.mismatches / result.samples).toBeLessThan(0.0015);
		expect(result.shapeMismatches / result.shapeSamples).toBeLessThan(0.08);
	}, 15000);
});
