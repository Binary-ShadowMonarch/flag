export type Vec2 = { x: number; y: number };

export const EPS = 1e-9;

export const vec = (x: number, y: number): Vec2 => ({ x, y });

export const add = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, y: a.y + b.y });

export const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });

export const scale = (a: Vec2, s: number): Vec2 => ({ x: a.x * s, y: a.y * s });

export const dot = (a: Vec2, b: Vec2): number => a.x * b.x + a.y * b.y;

export const cross = (a: Vec2, b: Vec2): number => a.x * b.y - a.y * b.x;

export const length = (a: Vec2): number => Math.hypot(a.x, a.y);

export const distance = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);

export const midpoint = (a: Vec2, b: Vec2): Vec2 => ({
	x: (a.x + b.x) / 2,
	y: (a.y + b.y) / 2
});

export const normalize = (a: Vec2): Vec2 => {
	const len = length(a);
	if (len < EPS) return { x: 0, y: 0 };
	return { x: a.x / len, y: a.y / len };
};

export const lerp = (a: Vec2, b: Vec2, t: number): Vec2 => ({
	x: a.x + (b.x - a.x) * t,
	y: a.y + (b.y - a.y) * t
});

export const angleOf = (a: Vec2, b: Vec2 = { x: 0, y: 0 }): number =>
	Math.atan2(a.y - b.y, a.x - b.x);

export const polar = (center: Vec2, radius: number, angle: number): Vec2 => ({
	x: center.x + radius * Math.cos(angle),
	y: center.y + radius * Math.sin(angle)
});

export const rotate = (a: Vec2, angle: number): Vec2 => ({
	x: a.x * Math.cos(angle) - a.y * Math.sin(angle),
	y: a.x * Math.sin(angle) + a.y * Math.cos(angle)
});

export const clamp = (value: number, min = 0, max = 1): number =>
	Math.min(max, Math.max(min, value));

const sortPoints = (points: Vec2[]): Vec2[] =>
	points.sort((a, b) => (Math.abs(a.x - b.x) > EPS ? a.x - b.x : a.y - b.y));

/** Distance from point p to the infinite line through a and b. */
export const pointLineDistance = (p: Vec2, a: Vec2, b: Vec2): number => {
	const ab = sub(b, a);
	const len = length(ab);
	if (len < EPS) return distance(p, a);
	return Math.abs(cross(ab, sub(p, a))) / len;
};

/** Intersection of two infinite lines. Returns null when parallel or coincident. */
export const lineLineIntersection = (a1: Vec2, a2: Vec2, b1: Vec2, b2: Vec2): Vec2 | null => {
	const r = sub(a2, a1);
	const s = sub(b2, b1);
	const denom = cross(r, s);
	if (Math.abs(denom) < 1e-12) return null;
	const t = cross(sub(b1, a1), s) / denom;
	return add(a1, scale(r, t));
};

/** Intersections of an infinite line through a,b with a circle. Sorted by x then y. */
export const lineCircleIntersections = (a: Vec2, b: Vec2, center: Vec2, radius: number): Vec2[] => {
	const d = sub(b, a);
	const f = sub(a, center);
	const qa = dot(d, d);
	if (qa < EPS) return [];
	const qb = 2 * dot(f, d);
	const qc = dot(f, f) - radius * radius;
	const disc = qb * qb - 4 * qa * qc;
	if (disc < -1e-9) return [];
	const sq = Math.sqrt(Math.max(0, disc));
	const t1 = (-qb - sq) / (2 * qa);
	const t2 = (-qb + sq) / (2 * qa);
	const points = [add(a, scale(d, t1))];
	if (Math.abs(t1 - t2) > 1e-9) points.push(add(a, scale(d, t2)));
	return sortPoints(points);
};

/** Intersections of two circles. Sorted by x then y. */
export const circleCircleIntersections = (c1: Vec2, r1: number, c2: Vec2, r2: number): Vec2[] => {
	const delta = sub(c2, c1);
	const d = length(delta);
	if (d < EPS) return [];
	if (d > r1 + r2 + 1e-9) return [];
	if (d < Math.abs(r1 - r2) - 1e-9) return [];
	const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
	const hSq = r1 * r1 - a * a;
	const h = Math.sqrt(Math.max(0, hSq));
	const p2 = add(c1, scale(delta, a / d));
	const offset = { x: (-delta.y / d) * h, y: (delta.x / d) * h };
	const points = [add(p2, offset)];
	if (h > 1e-9) points.push(sub(p2, offset));
	return sortPoints(points);
};

/** Short aliases kept for authoring kits and tests. */
export const lineLine = lineLineIntersection;
export const lineCircle = lineCircleIntersections;
export const circleCircle = circleCircleIntersections;

/** A point at fraction t along a straight segment. */
export const sampleSegment = (a: Vec2, b: Vec2, t: number): Vec2 => lerp(a, b, t);

/**
 * Sample a circular arc from angle `from` to `to` (radians, counter-clockwise
 * when to > from and clockwise when to < from), including both endpoints.
 */
export const sampleArc = (
	center: Vec2,
	radius: number,
	from: number,
	to: number,
	segments?: number
): Vec2[] => {
	const sweep = to - from;
	const count = segments ?? Math.max(2, Math.ceil(Math.abs(sweep) / (Math.PI / 48)));
	const points: Vec2[] = [];
	for (let i = 0; i <= count; i++) {
		const angle = from + (sweep * i) / count;
		points.push(polar(center, radius, angle));
	}
	return points;
};

export const sampleCircle = (center: Vec2, radius: number, segments = 96): Vec2[] =>
	sampleArc(center, radius, 0, Math.PI * 2, segments);

/**
 * Return the leading fraction `t` (0..1) of a polyline, measured by length,
 * interpolating the last point.
 */
export const partialPolyline = (points: Vec2[], t: number): Vec2[] => {
	const progress = clamp(t, 0, 1);
	if (points.length === 0) return [];
	if (points.length === 1 || progress >= 1) return points.map((p) => ({ ...p }));
	if (progress <= 0) return [{ ...points[0] }];
	let total = 0;
	const lengths: number[] = [];
	for (let i = 1; i < points.length; i++) {
		const segLength = distance(points[i - 1], points[i]);
		lengths.push(segLength);
		total += segLength;
	}
	if (total < EPS) return [{ ...points[0] }];
	let remaining = total * progress;
	const out: Vec2[] = [{ ...points[0] }];
	for (let i = 1; i < points.length; i++) {
		const segLength = lengths[i - 1];
		if (remaining >= segLength) {
			out.push({ ...points[i] });
			remaining -= segLength;
		} else {
			const ratio = segLength < EPS ? 0 : remaining / segLength;
			out.push(lerp(points[i - 1], points[i], ratio));
			break;
		}
	}
	return out;
};

export const polygonArea = (points: Vec2[]): number => {
	let area = 0;
	for (let i = 0; i < points.length; i++) {
		const a = points[i];
		const b = points[(i + 1) % points.length];
		area += a.x * b.y - b.x * a.y;
	}
	return area / 2;
};

/**
 * Offset a simple polygon outward by `distance` with mitred joins. Works for
 * both winding orders.
 */
export const offsetPolygon = (points: Vec2[], distance: number): Vec2[] => {
	const n = points.length;
	if (n < 3) return points.map((p) => ({ ...p }));
	const sign = polygonArea(points) >= 0 ? 1 : -1;

	const edges = points.map((p, i) => {
		const next = points[(i + 1) % n];
		const dir = normalize(sub(next, p));
		// For a counter-clockwise polygon, the right-hand normal points outward.
		const normal = { x: dir.y * sign, y: -dir.x * sign };
		return { dir, normal, start: add(p, scale(normal, distance)) };
	});

	return points.map((p, i) => {
		const prev = edges[(i - 1 + n) % n];
		const curr = edges[i];
		const hit = lineLineIntersection(
			prev.start,
			add(prev.start, prev.dir),
			curr.start,
			add(curr.start, curr.dir)
		);
		if (hit) return hit;
		// Collinear edges: just push the vertex along its averaged normal.
		const normal = normalize(add(prev.normal, curr.normal));
		return add(p, scale(normal, distance));
	});
};

export type PathCommand =
	| { op: 'M'; p: Vec2 }
	| { op: 'L'; p: Vec2 }
	| { op: 'A'; c: Vec2; r: number; from: number; to: number }
	| { op: 'Z' };

/** Convert a path made of move/line/arc/close commands into a flat polygon. */
export const samplePath = (path: PathCommand[]): Vec2[] => {
	const points: Vec2[] = [];
	const pushPoint = (p: Vec2) => {
		const last = points[points.length - 1];
		if (!last || distance(last, p) > 1e-7) points.push({ ...p });
	};
	for (const cmd of path) {
		if (cmd.op === 'M' || cmd.op === 'L') {
			pushPoint(cmd.p);
		} else if (cmd.op === 'A') {
			const arcPoints = sampleArc(cmd.c, cmd.r, cmd.from, cmd.to);
			for (const p of arcPoints) pushPoint(p);
		}
	}
	// Drop a duplicated closing point; fills close automatically.
	if (points.length > 1 && distance(points[0], points[points.length - 1]) < 1e-7) {
		points.pop();
	}
	return points;
};

export type Box = { minX: number; minY: number; maxX: number; maxY: number };

export const boundsOfPoints = (points: Vec2[]): Box => {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const p of points) {
		if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
			throw new Error('Non-finite point in boundsOfPoints');
		}
		minX = Math.min(minX, p.x);
		minY = Math.min(minY, p.y);
		maxX = Math.max(maxX, p.x);
		maxY = Math.max(maxY, p.y);
	}
	return { minX, minY, maxX, maxY };
};

export const expandBox = (box: Box, padding: number): Box => ({
	minX: box.minX - padding,
	minY: box.minY - padding,
	maxX: box.maxX + padding,
	maxY: box.maxY + padding
});

export const boxWidth = (box: Box): number => box.maxX - box.minX;
export const boxHeight = (box: Box): number => box.maxY - box.minY;
export const boxCenter = (box: Box): Vec2 => ({
	x: (box.minX + box.maxX) / 2,
	y: (box.minY + box.maxY) / 2
});
