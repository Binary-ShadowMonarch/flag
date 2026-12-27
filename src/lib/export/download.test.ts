import { describe, expect, it } from 'vitest';
import { exportFileName } from './download';

describe('export file names', () => {
	it('pads the clause number and keeps the flag id', () => {
		expect(exportFileName('nepal', 1, 'svg')).toBe('nepal-flag-step-01.svg');
		expect(exportFileName('nepal', 24, 'png')).toBe('nepal-flag-step-24.png');
	});
});
