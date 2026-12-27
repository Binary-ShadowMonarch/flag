import { describe, expect, it } from 'vitest';
import { detectWebGLSupport } from './webgl';

describe('WebGL detection', () => {
	it('reports unsupported when there is no DOM', () => {
		expect(detectWebGLSupport()).toBe(false);
	});
});
