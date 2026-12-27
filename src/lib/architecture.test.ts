import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const walk = (dir: string): string[] =>
	readdirSync(dir).flatMap((entry) => {
		const path = join(dir, entry);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});

const forbidden = /from\s+['"](three|@threlte\/[^'"]+)['"]/;

describe('library boundaries', () => {
	it('keeps three and Threlte out of geometry, flags and player modules', () => {
		const offenders: string[] = [];
		for (const dir of ['src/lib/geometry', 'src/lib/flags', 'src/lib/player']) {
			for (const file of walk(dir).filter((f) => /\.(ts|js)$/.test(f) && !f.endsWith('.test.ts'))) {
				if (forbidden.test(readFileSync(file, 'utf8'))) offenders.push(file);
			}
		}
		expect(offenders).toEqual([]);
	});

	it('keeps flag-specific names and colour words outside flag directories and tests', () => {
		// Files directly in flags/ (types, registry, builders) are generic, as is
		// the rest of src/. A flag's own folder (flags/<id>/) may use its own words.
		const flagWord = /\b(nepal|crimson|moon|sun)\b/i;
		const insideFlagDir = /^src\/lib\/flags\/[^/]+\//;
		const offenders: string[] = [];
		for (const file of walk('src').filter(
			(path) =>
				/\.(ts|js|svelte)$/.test(path) && !path.endsWith('.test.ts') && !path.endsWith('.spec.ts')
		)) {
			const normalised = file.split('\\').join('/');
			if (insideFlagDir.test(normalised)) continue;
			if (flagWord.test(readFileSync(file, 'utf8'))) offenders.push(file);
		}
		expect(offenders).toEqual([]);
	});
});
