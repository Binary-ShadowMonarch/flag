/** All interface copy lives here so another language can be added later. */
export const strings = {
	meta: {
		title: 'Flag of Nepal · Construction Visualizer',
		description:
			'Watch the flag of Nepal build itself step by step from the 24 clauses of Schedule-1 of the Constitution of Nepal.'
	},
	brand: {
		title: 'Flag of Nepal',
		subtitle: 'Constructed per Schedule-1'
	},
	header: {
		steps: 'Steps',
		about: 'About this construction',
		settings: 'Settings',
		toDark: 'Switch to dark theme',
		toLight: 'Switch to light theme',
		openSteps: 'Open step list'
	},
	phases: {
		shape: 'Shape',
		moon: 'Moon',
		sun: 'Sun',
		border: 'Border'
	},
	rail: {
		title: 'Steps',
		groupRange: (from: number, to: number) => (from === to ? `${from}` : `${from}–${to}`),
		itemLabel: (clause: number, title: string) => `Step ${clause}: ${title}`
	},
	stepCard: {
		stepOf: (clause: number, total: number) => `Step ${clause} of ${total}`,
		uses: 'Uses',
		highlights: 'Highlights',
		officialText: 'Official text',
		source: 'Source'
	},
	transport: {
		replay: 'Replay from start',
		previous: 'Previous step',
		next: 'Next step',
		play: 'Play',
		pause: 'Pause',
		progress: 'Construction progress',
		progressValue: (clause: number, total: number, percent: number) =>
			`Step ${clause} of ${total}, ${percent}% complete`
	},
	settings: {
		title: 'Settings',
		close: 'Close',
		speed: 'Playback speed',
		speedSlow: '0.5×',
		speedNormal: '1×',
		speedFast: '2×',
		showLabels: 'Point labels',
		showLabelsHint: 'Show letter names beside construction points',
		showGuides: 'Construction guides',
		showGuidesHint: 'Keep arcs, circles and helper lines visible',
		autoZoom: 'Auto-zoom',
		autoZoomHint: 'Frame the area being built on detail-heavy steps',
		replay: 'Replay construction',
		replayHint: 'Start again from clause 1',
		exportTitle: 'Export',
		downloadPng: 'PNG image',
		downloadPngHint: 'Download the canvas as a PNG',
		downloadSvg: 'SVG vector',
		downloadSvgHint: 'Download the current step as SVG',
		pngUnavailable: 'PNG export needs WebGL, which is unavailable',
		theme: 'Appearance',
		themeLight: 'Light',
		themeDark: 'Dark',
		about: 'About',
		aboutHint: 'Source, method and notes'
	},
	about: {
		title: 'About this construction',
		close: 'Close',
		intro:
			'This visualizer draws the flag of Nepal straight from the definitions in Schedule-1 of the Constitution of Nepal. Every point, arc, circle and fill is calculated from those clauses; nothing is traced from a picture.',
		sourceLabel: 'Source',
		geometryTitle: 'How it is drawn',
		geometryText:
			'The flag is built on a single module: a horizontal baseline AB. Clauses 1–5 shape the double-pennant outline, 6–18 build the moon, 19–22 build the sun, and 23–24 apply the crimson field, blue border and finished state.',
		interactionTitle: 'Controls',
		interactionText:
			'Use Space to play or pause, the left and right arrows to step through clauses, and Home or End to jump to the start or finish. The progress bar can be scrubbed, and the address bar keeps the current clause in ?step=.'
	},
	canvas: {
		label: (clause: number, total: number, title: string) =>
			`Construction canvas: step ${clause} of ${total}, ${title}`,
		livePrefix: 'Step',
		liveOf: (clause: number, total: number, title: string) =>
			`Step ${clause} of ${total}: ${title}.`
	},
	webgl: {
		title: 'The drawing canvas could not start',
		body: 'This visualizer needs WebGL, which this browser or device has turned off. The written steps are still available on this page.'
	}
} as const;

export const PHASE_ORDER = ['shape', 'moon', 'sun', 'border'] as const;
