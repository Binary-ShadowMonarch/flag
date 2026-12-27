import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const root = path.resolve('build');
const KB = 1024;

const walk = (dir: string): string[] =>
	readdirSync(dir).flatMap((entry) => {
		const full = path.join(dir, entry);
		return statSync(full).isDirectory() ? walk(full) : [full];
	});

const gzipSize = (file: string): number => gzipSync(readFileSync(file), { level: 9 }).length;

const moduleRefs = (text: string): string[] => {
	const refs = new Set<string>();
	for (const pattern of [/from\s*["']([^"']+\.js)["']/g, /import\s*["']([^"']+\.js)["']/g]) {
		for (const match of text.matchAll(pattern)) {
			if (match[1]) refs.add(match[1]);
		}
	}
	return [...refs];
};

/** Resolve a URL-ish path relative to a route HTML file under build/. */
const resolveBuildRef = (htmlPath: string, ref: string): string => {
	if (ref.startsWith('/')) return path.join(root, ref.slice(1));
	const htmlDir = path.dirname(htmlPath);
	const resolved = path.resolve(htmlDir, ref);
	if (resolved.startsWith(root)) return resolved;
	return path.join(root, ref.replace(/^(\.\.\/)+/, ''));
};

const routeModules = (htmlFile: string): Set<string> => {
	const html = readFileSync(htmlFile, 'utf8');
	const seen = new Set<string>();
	const queue: string[] = [];
	for (const match of html.matchAll(/(?:href|src)="([^"]+\.js)"/g)) {
		if (match[1]) queue.push(resolveBuildRef(htmlFile, match[1]));
	}
	while (queue.length > 0) {
		const file = queue.pop();
		if (!file || seen.has(file)) continue;
		if (!file.startsWith(root) || !statSync(file).isFile()) continue;
		seen.add(file);
		const text = readFileSync(file, 'utf8');
		for (const ref of moduleRefs(text)) {
			const base = path.dirname(file);
			const next = ref.startsWith('/') ? path.join(root, ref.slice(1)) : path.resolve(base, ref);
			if (next.startsWith(root)) queue.push(next);
		}
	}
	return seen;
};

const total = (files: Iterable<string>): number => {
	let sum = 0;
	for (const file of files) sum += gzipSize(file);
	return sum;
};

const failures: string[] = [];
const report = (label: string, bytes: number, limit: number): void => {
	const size = (bytes / KB).toFixed(1);
	const ok = bytes <= limit * KB;
	console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${size} KB (budget ${limit} KB)`);
	if (!ok) failures.push(`${label}: ${size} KB exceeds ${limit} KB`);
};

// 1. Gallery and flag-route JavaScript budgets (gzip).
const galleryHtml = path.join(root, 'index.html');
const galleryModules = routeModules(galleryHtml);
report('gallery route JS (gzip)', total(galleryModules), 90);
const threeMarkers = ['WebGLRenderer', 'OrthographicCamera', 'BufferGeometry'];
const galleryHasThree = [...galleryModules].some((file) => {
	const text = readFileSync(file, 'utf8');
	return threeMarkers.some((marker) => text.includes(marker));
});
if (galleryHasThree) {
	console.log('FAIL gallery route loads Three.js code');
	failures.push('gallery route loads Three.js code');
} else {
	console.log('ok   gallery route does not load Three.js');
}

const flagHtmlFiles = readdirSync(path.join(root, 'flags'))
	.filter((name) => name.endsWith('.html'))
	.map((name) => path.join(root, 'flags', name));
const flagModules = new Set<string>();
for (const htmlFile of flagHtmlFiles) {
	const modules = routeModules(htmlFile);
	for (const file of modules) flagModules.add(file);
	report(`${path.basename(htmlFile)} route JS (gzip)`, total(modules), 320);
}

// Lazy chunks (flag definitions and the gallery hover preview) stay small.
const chunkFiles = walk(path.join(root, '_app', 'immutable', 'chunks')).filter((file) =>
	file.endsWith('.js')
);
const lazyChunks = chunkFiles.filter((file) => !galleryModules.has(file) && !flagModules.has(file));
for (const chunk of lazyChunks) {
	report(`lazy chunk ${path.basename(chunk)} (gzip)`, gzipSize(chunk), 30);
}

// 2. Self-hosted fonts under 100 KB total.
const fontFiles = walk(path.join(root, 'fonts'));
report(
	'fonts total',
	fontFiles.reduce((sum, file) => sum + statSync(file).size, 0),
	100
);

// 3. No unused Draco, Basis or WebAssembly decoder assets.
const allFiles = walk(root);
const forbidden = allFiles.filter((file) =>
	/(draco|basis|\.wasm($|\.))/i.test(path.basename(file))
);
if (forbidden.length > 0) {
	console.log(`FAIL decoder assets present:\n  ${forbidden.join('\n  ')}`);
	failures.push('decoder assets present');
} else {
	console.log('ok   no Draco, Basis or WebAssembly decoder assets in build');
}

if (failures.length > 0) {
	console.error(`\nBudget check failed:\n- ${failures.join('\n- ')}`);
	process.exit(1);
}
