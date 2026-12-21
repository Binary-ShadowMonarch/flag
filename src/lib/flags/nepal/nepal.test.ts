import { describe, expect, it } from 'vitest';
import { boxHeight, boxWidth, distance, polar } from '../../geometry/primitives';
import { buildNepalConstruction, nepalConstruction } from './construction';

const close = (actual: number, expected: number, digits = 5) => {
	expect(Math.abs(actual - expected)).toBeLessThanOrEqual(10 ** -digits * 10);
};

describe('Nepal construction points (section 4.1)', () => {
	const expected: Record<string, [number, number]> = {
		A: [0, 0],
		B: [1, 0],
		C: [0, 1.333333],
		D: [0, 1],
		E: [0.292893, 0.707107],
		F: [0, 0.707107],
		G: [1, 0.707107],
		H: [0.25, 0],
		I: [0.25, 1.176777],
		J: [0, 1.02022],
		K: [0.5, 1.02022],
		L: [0.25, 1.02022],
		M: [0.25, 0.941942],
		N: [0.25, 0.806218],
		O: [0, 0.941942],
		P: [0.050829, 0.941942],
		Q: [0.449171, 0.941942],
		R: [0.121281, 0.849257],
		S: [0.378719, 0.849257],
		T: [0.25, 0.849257],
		U: [0, 0.353553],
		V: [0.646447, 0.353553],
		W: [0.25, 0.353553]
	};

	for (const [name, [x, y]] of Object.entries(expected)) {
		it(`matches ${name}`, () => {
			const pt = nepalConstruction.points[name as keyof typeof nepalConstruction.points];
			close(pt.x, x);
			close(pt.y, y);
		});
	}
});

describe('Nepal construction lengths', () => {
	const expected: Record<string, number> = {
		LN: 0.214002,
		MN: 0.135723,
		MQ: 0.199171,
		TS: 0.128719,
		TM: 0.092684,
		TN: 0.043039
	};

	for (const [name, value] of Object.entries(expected)) {
		it(`matches ${name}`, () => {
			close(nepalConstruction.lengths[name as keyof typeof nepalConstruction.lengths], value);
		});
	}
});

describe('Nepal arcs', () => {
	it('arc 13 is the lower semicircle from π to 2π through P, N and Q', () => {
		const { points } = nepalConstruction;
		const arc13 = nepalConstruction.arcs.arc13;
		expect(arc13.c).toEqual(points.L);
		expect(arc13.from).toBeCloseTo(Math.PI, 9);
		expect(arc13.to).toBeCloseTo(2 * Math.PI, 9);
		expect(distance(arc13.c, points.P)).toBeCloseTo(arc13.r, 9);
		expect(distance(arc13.c, points.N)).toBeCloseTo(arc13.r, 9);
		expect(distance(arc13.c, points.Q)).toBeCloseTo(arc13.r, 9);
	});

	it('arc 14 is the lower semicircle from P to Q', () => {
		const { points } = nepalConstruction;
		const arc14 = nepalConstruction.arcs.arc14;
		expect(arc14.c).toEqual(points.M);
		expect(distance(arc14.c, polar(arc14.c, arc14.r, arc14.from))).toBeCloseTo(
			distance(points.M, points.P),
			9
		);
		expect(polar(arc14.c, arc14.r, arc14.from).x).toBeCloseTo(points.P.x, 9);
		expect(polar(arc14.c, arc14.r, arc14.to).x).toBeCloseTo(points.Q.x, 9);
	});

	it('arc 15 passes over the top from S to R', () => {
		const { points } = nepalConstruction;
		const arc15 = nepalConstruction.arcs.arc15;
		expect(arc15.c).toEqual(points.N);
		expect(polar(arc15.c, arc15.r, arc15.from).x).toBeCloseTo(points.S.x, 9);
		expect(polar(arc15.c, arc15.r, arc15.to).x).toBeCloseTo(points.R.x, 9);
		expect(polar(arc15.c, arc15.r, Math.PI / 2).y).toBeCloseTo(points.M.y, 9);
	});

	it('arc 16 is the upper half from S to R', () => {
		const { points } = nepalConstruction;
		const arc16 = nepalConstruction.arcs.arc16;
		expect(arc16.c).toEqual(points.T);
		expect(polar(arc16.c, arc16.r, arc16.from).x).toBeCloseTo(points.S.x, 9);
		expect(polar(arc16.c, arc16.r, arc16.to).x).toBeCloseTo(points.R.x, 9);
	});

	it('arc 17 passes over the top between its intersections with circle(L, LN)', () => {
		const { points } = nepalConstruction;
		const arc17 = nepalConstruction.arcs.arc17;
		const arcs = nepalConstruction.arcs;
		const start = polar(arc17.c, arc17.r, arc17.from);
		const end = polar(arc17.c, arc17.r, arc17.to);
		close(start.x, 0.339699);
		close(start.y, 0.825925);
		close(end.x, 0.160301);
		close(end.y, 0.825925);
		expect(distance(start, arcs.arc13.c)).toBeCloseTo(arcs.arc13.r, 9);
		expect(distance(end, arcs.arc13.c)).toBeCloseTo(arcs.arc13.r, 9);
		expect(distance(polar(arc17.c, arc17.r, Math.PI / 2), points.M)).toBeLessThan(1e-9);
	});
});

describe('Nepal final shapes', () => {
	it('matches the expected border vertices', () => {
		const expected = [
			[-0.043039, -0.043039],
			[1.103905, -0.043039],
			[0.396798, 0.664068],
			[1.149819, 0.664068],
			[-0.043039, 1.411067]
		];
		expect(nepalConstruction.border).toHaveLength(5);
		expected.forEach(([x, y], i) => {
			close(nepalConstruction.border[i].x, x);
			close(nepalConstruction.border[i].y, y);
		});
	});

	it('has the acceptance bounding box and ratio', () => {
		const { bounds } = nepalConstruction;
		close(boxWidth(bounds), 1.192858);
		close(boxHeight(bounds), 1.454106);
		const ratio = boxHeight(bounds) / boxWidth(bounds);
		expect(Math.abs(ratio - 1.2190103)).toBeLessThanOrEqual(1e-6);
	});

	it('has 8 moon triangles with bases on TM and apexes on TS', () => {
		const { moonTriangles, points, lengths } = nepalConstruction;
		expect(moonTriangles).toHaveLength(8);
		for (const tri of moonTriangles) {
			expect(distance(tri[0], points.T)).toBeCloseTo(lengths.TM, 9);
			expect(distance(tri[2], points.T)).toBeCloseTo(lengths.TM, 9);
			expect(distance(tri[1], points.T)).toBeCloseTo(lengths.TS, 9);
		}
	});

	it('has a 24-vertex sun with two apexes on HI', () => {
		const { sunStar, points, lengths } = nepalConstruction;
		expect(sunStar).toHaveLength(24);
		const onHI = sunStar.filter((p) => Math.abs(p.x - points.H.x) < 1e-9);
		expect(onHI).toHaveLength(2);
		for (const p of onHI) expect(distance(p, points.W)).toBeCloseTo(lengths.LN, 9);
	});

	it('contains no NaN or infinite coordinates', () => {
		const numbers: number[] = [];
		const collect = (value: unknown) => {
			if (typeof value === 'number') numbers.push(value);
			else if (Array.isArray(value)) value.forEach(collect);
			else if (value && typeof value === 'object') Object.values(value).forEach(collect);
		};
		collect(nepalConstruction);
		expect(numbers.length).toBeGreaterThan(100);
		expect(numbers.every((n) => Number.isFinite(n))).toBe(true);
		expect(buildNepalConstruction().bounds).toEqual(nepalConstruction.bounds);
	});
});
