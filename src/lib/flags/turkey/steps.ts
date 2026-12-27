import { vec } from '../../geometry/primitives';
import { circle, defineSteps, dimension, fillPath, point, segment } from '../step-builder';
import { turkeyConstruction as tc } from './construction';

const corners = {
	A: vec(0, 0),
	B: vec(tc.length, 0),
	C: vec(tc.length, tc.height),
	D: vec(0, tc.height)
};
const outer = tc.outer;
const inner = tc.inner;
const star = tc.starCircle;
const sourceNote =
	'Türk Bayrağı Kanunu (Kanun No. 2893, 22 Eylül 1983), Madde 2 ve ekli cetvel; Türk Bayrağı Tüzüğü (85/9034), Madde 4';

export const turkeySteps = defineSteps(sourceNote, [
	{
		id: 'step-1',
		clause: 1,
		phase: 'field',
		title: 'Set the 3 : 2 field',
		explanation:
			'The Law makes the flag red with a white crescent and star in the shape and proportions of the attached table. Taking the hoist width G as one unit, the length is 3/2 G.',
		officialText: [
			'Madde 2: “Türk Bayrağı, bu Kanuna ekli cetvelde gösterilen şekil ve oranlarda olmak kaydıyla beyaz ay - yıldızlı albayraktır.”',
			'Ekli cetvel: G Genişlik; L Boy 1 1/2 G'
		],
		measures: [
			{ label: 'Width G', value: '1', targets: ['dim-height'] },
			{ label: 'Length L', value: '3/2 G', targets: ['dim-length'] }
		],
		maths: [{ label: 'L', formula: '(3/2) G', value: '1.5 G' }],
		adds: [
			point('pt-A', corners.A, 'A', 'sw'),
			segment('edge-bottom', corners.A, corners.B, { timing: { start: 0, end: 0.25 } }),
			point('pt-B', corners.B, 'B', 'se', { timing: { start: 0.2, end: 0.35 } }),
			segment('edge-right', corners.B, corners.C, { timing: { start: 0.25, end: 0.5 } }),
			point('pt-C', corners.C, 'C', 'ne', { timing: { start: 0.45, end: 0.6 } }),
			segment('edge-top', corners.C, corners.D, { timing: { start: 0.5, end: 0.75 } }),
			point('pt-D', corners.D, 'D', 'nw', { timing: { start: 0.7, end: 0.85 } }),
			segment('edge-left', corners.D, corners.A, { timing: { start: 0.75, end: 1 } }),
			dimension('dim-length', corners.A, corners.B, '3/2 G', -0.14, {
				timing: { start: 0.7, end: 1 }
			}),
			dimension('dim-height', corners.A, corners.D, 'G', 0.14, {
				timing: { start: 0.7, end: 1 }
			})
		],
		durationMs: 1500
	},
	{
		id: 'step-2',
		clause: 2,
		phase: 'field',
		title: 'White hem at the hoist',
		explanation:
			'The white hoist hem (uçkurluk) is one-thirtieth of the width G. Draw it along the left edge; the red field and the crescent geometry start at its inner seam.',
		officialText: [
			'Ekli cetvel: M Uçkurluk genişliği 1/30 G',
			'Türk Bayrağı Tüzüğü, Madde 4(H): “Uçkurluğun genişliği, Bayrak eninin otuzda biridir.”'
		],
		measures: [{ label: 'Hem M', value: '1/30 G', targets: ['dim-hem'] }],
		maths: [{ label: 'M', formula: 'G / 30', value: '0.0333 G' }],
		adds: [
			segment('hem-seam', vec(tc.hem, 0), vec(tc.hem, tc.height), {
				timing: { start: 0, end: 0.7 }
			}),
			fillPath('fill-hem', tc.hemPath, 'white', { layer: 20 }),
			dimension('dim-hem', corners.A, vec(tc.hem, 0), '1/30 G', -0.2, {
				timing: { start: 0.6, end: 1 }
			})
		],
		durationMs: 1300
	},
	{
		id: 'step-3',
		clause: 3,
		phase: 'crescent',
		title: 'Outer crescent circle',
		explanation:
			'The outer crescent circle has diameter 1/2 G (radius 1/4 G). Its centre lies on the horizontal axis, 1/2 G from the inner seam of the hem, so at x = 1/30 + 1/2 = 16/30 G.',
		officialText: [
			'Ekli cetvel: A Dış ay merkezinin uçkurluktan mesafesi 1/2 G; B Ayın dış dairesi kutru 1/2 G',
			'Türk Bayrağı Tüzüğü, Madde 4(D): “Ayın dış çemberinin çapı, Bayrak eninin yarısına eşittir, merkezi, uçkurluğun iç kenarından Bayrak eninin yarısına eşit uzaklıktadır.”'
		],
		measures: [
			{ label: 'Centre from seam', value: '1/2 G', targets: ['dim-outer-centre'] },
			{ label: 'Radius', value: '1/4 G', targets: ['dim-outer-radius', 'outer-circle'] }
		],
		maths: [
			{ label: 'Outer centre x', formula: 'M + A', value: '16/30 G' },
			{ label: 'Outer radius', formula: 'B / 2', value: '1/4 G' }
		],
		adds: [
			point('pt-outer', outer.c, 'A', 's', { timing: { start: 0, end: 0.25 } }),
			circle('outer-circle', outer.c, outer.r, {
				role: 'outline',
				timing: { start: 0.15, end: 0.75 }
			}),
			segment('outer-radius', outer.c, vec(outer.c.x + outer.r, outer.c.y), {
				timing: { start: 0.65, end: 1 }
			}),
			dimension('dim-outer-centre', vec(tc.hem, outer.c.y), outer.c, '1/2 G', 0.17, {
				timing: { start: 0.7, end: 1 }
			}),
			dimension('dim-outer-radius', outer.c, vec(outer.c.x + outer.r, outer.c.y), '1/4 G', -0.33, {
				timing: { start: 0.75, end: 1 }
			})
		],
		durationMs: 1800
	},
	{
		id: 'step-4',
		clause: 4,
		phase: 'crescent',
		title: 'Inner circle and crescent horns',
		explanation:
			'The inner crescent circle has diameter 2/5 G (radius 1/5 G) and its centre is shifted 1/16 G towards the fly. The two circles intersect at the horn points; the crescent opens towards the fly.',
		officialText: [
			'Ekli cetvel: C Ayın iç, dış merkezleri arası 0,0625 G; D Ayın iç dairesinin kutru 0,4 G',
			'Türk Bayrağı Tüzüğü, Madde 4(C): “Ay, iç ve dış çemberlerinin birbirini kesmesinden meydana gelir.”',
			'Türk Bayrağı Tüzüğü, Madde 4(E): “Ayın iç çemberinin çapı, Bayrak eninin onda dördüne eşittir, merkezi, dış çember merkezinden uçum yönüne doğru Bayrak eninin 0,0625 katı uzaklıktadır.”'
		],
		measures: [
			{ label: 'Centre shift', value: '1/16 G', targets: ['dim-inner-shift'] },
			{ label: 'Radius', value: '1/5 G', targets: ['inner-circle'] },
			{ label: 'Horn line', value: '279/800 G', targets: ['horn-line'] }
		],
		maths: [
			{ label: 'Inner centre x', formula: 'outer x + 1/16 G', value: '0.5958 G' },
			{ label: 'Horn x', formula: 'radical line of circles', value: '0.7446 G' }
		],
		adds: [
			point('pt-inner', inner.c, 'C', 's', { timing: { start: 0, end: 0.25 } }),
			circle('inner-circle', inner.c, inner.r, {
				role: 'outline',
				timing: { start: 0.15, end: 0.7 }
			}),
			point('pt-horn-top', tc.horns[1] ?? tc.horns[0], 'H1', 'ne', {
				timing: { start: 0.65, end: 0.85 }
			}),
			point('pt-horn-bottom', tc.horns[0], 'H2', 'se', {
				timing: { start: 0.65, end: 0.85 }
			}),
			segment('horn-line', vec(tc.hornLineX, 0.2), vec(tc.hornLineX, 0.8), {
				timing: { start: 0.7, end: 1 }
			}),
			dimension('dim-inner-shift', outer.c, inner.c, '1/16 G', 0.17, {
				timing: { start: 0.75, end: 1 }
			})
		],
		highlights: ['outer-circle', 'pt-outer'],
		durationMs: 1900
	},
	{
		id: 'step-5',
		clause: 5,
		phase: 'star',
		title: 'Locate the star circle',
		explanation:
			'The star circle has diameter 1/4 G (radius 1/8 G). Its left point lies on the horizontal axis, 1/3 G to the fly side of where the inner circle cuts the axis towards the hoist; that places the left point at 0.7292 G and the centre at 0.8542 G.',
		officialText: [
			'Ekli cetvel: E Yıldız dairesinin ayın iç dairesinden olan mesafesi 1/3 G; F Yıldız dairesi kutru 1/4 G',
			'Türk Bayrağı Tüzüğü, Madde 4(G): “Yıldız, çapı Bayrak eninin dörtte birine eşit olan ve beş eşit parçaya bölündüğü farzedilen bir çemberin bölüşme noktaları birer atlanarak meydana getirilir...”'
		],
		measures: [
			{ label: 'Left point', value: '0.7292 G', targets: ['pt-star-left'] },
			{ label: 'Circle radius', value: '1/8 G', targets: ['star-circle', 'dim-star-radius'] }
		],
		maths: [
			{ label: 'Star left point x', formula: 'inner x − D/2 + E', value: '0.7292 G' },
			{ label: 'Star centre x', formula: 'left point + F/2', value: '0.8542 G' }
		],
		adds: [
			point('pt-star-left', vec(star.c.x - star.r, star.c.y), 'S', 'sw', {
				timing: { start: 0, end: 0.3 }
			}),
			circle('star-circle', star.c, star.r, {
				role: 'outline',
				timing: { start: 0.2, end: 0.8 }
			}),
			dimension('dim-star-radius', star.c, vec(star.c.x + star.r, star.c.y), '1/8 G', -0.3, {
				timing: { start: 0.75, end: 1 }
			})
		],
		highlights: ['horn-line', 'inner-circle'],
		durationMs: 1700
	},
	{
		id: 'step-6',
		clause: 6,
		phase: 'star',
		title: 'The five-pointed star',
		explanation:
			'Divide the star circle into five equal parts and join every second point to form the star; one point lies on the axis facing the hoist. Fill the star white.',
		officialText: [
			'Türk Bayrağı Tüzüğü, Madde 4(G): “...beş eşit parçaya bölündüğü farzedilen bir çemberin bölüşme noktaları birer atlanarak meydana getirilir, yıldızın uçlarından biri, Bayrak ekseniyle ayın iki ucundan geçtiği farzedilen çizginin kesiştikleri nokta üzerindedir...”'
		],
		measures: [
			{ label: 'Star points', value: '5', targets: ['fill-star'] },
			{ label: 'Inner radius', value: '0.382 × R', targets: ['fill-star'] }
		],
		maths: [
			{ label: 'Star step angle', formula: '360° / 5', value: '72°' },
			{ label: 'Inner ratio', formula: '(3 − √5) / 2', value: '0.381966' }
		],
		adds: [
			...tc.starPoints.map((pointAt, index) =>
				point(`pt-star-${index}`, pointAt, `S${index + 1}`, 'ne', {
					timing: { start: index * 0.08, end: index * 0.08 + 0.2 }
				})
			),
			fillPath('fill-star', tc.starPath, 'white', { layer: 50 })
		],
		highlights: ['star-circle'],
		durationMs: 1800
	},
	{
		id: 'step-7',
		clause: 7,
		phase: 'finish',
		title: 'Red flag, white crescent and star',
		explanation:
			'The red field carries the white crescent and star, with the white hem at the hoist. The Law names the red and white colours without numerical values; the red hex is approximate.',
		officialText: [
			'Madde 2: “Türk Bayrağı, bu Kanuna ekli cetvelde gösterilen şekil ve oranlarda olmak kaydıyla beyaz ay - yıldızlı albayraktır.”',
			'Türk Bayrağı Tüzüğü, Madde 2(B): “Uçkurluk, Bayrağın, ipin geçeceği, beyaz kumaştan, Bayrak enince yapılmış bölümü...”'
		],
		measures: [
			{ label: 'Ratio', value: '3 : 2' },
			{ label: 'Colours', value: 'Red · White' }
		],
		adds: [
			fillPath('fill-field', tc.field, 'red', { layer: 10 }),
			fillPath('fill-crescent', tc.outerPath, 'white', { layer: 30 }),
			fillPath('fill-inner', tc.innerPath, 'red', { layer: 40 })
		],
		highlights: ['fill-hem', 'fill-star', 'inner-circle'],
		durationMs: 1800
	}
]);
