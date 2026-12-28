/** All interface copy lives here so another language can be added later. */
export const strings = {
	meta: {
		titleSuffix: 'Construction Visualizer'
	},
	header: {
		steps: 'Steps',
		about: 'About this construction',
		settings: 'Settings',
		toDark: 'Switch to dark theme',
		toLight: 'Switch to light theme',
		openSteps: 'Open step list',
		gallery: 'All flags',
		share: 'Copy link to this step',
		shareCopied: 'Link copied'
	},
	identity: {
		adopted: (year: string) => `Adopted ${year}`,
		ratioLabel: (ratio: string) => `Ratio ${ratio}`,
		source: 'Source',
		sources: 'Sources',
		provenance: 'Provenance'
	},
	sourceKinds: {
		primary: 'Primary',
		government: 'Government',
		secondary: 'Secondary'
	},
	gallery: {
		title: 'Flag Construction Visualizer',
		subtitle:
			'Build each flag step by step from the clauses and schedules of its primary legal or regulatory source.',
		openFlag: (title: string) => `Open ${title} construction`,
		completed: 'Completed',
		difficulty: (level: number) => `Difficulty ${level} of 3`,
		steps: (count: number) => (count === 1 ? '1 step' : `${count} steps`),
		searchLabel: 'Search flags',
		searchPlaceholder: 'Search flags, countries or laws',
		regionLabel: 'Region',
		allRegions: 'All regions',
		regions: {
			asia: 'Asia',
			europe: 'Europe',
			africa: 'Africa',
			americas: 'Americas',
			oceania: 'Oceania'
		},
		difficultyLabel: 'Difficulty',
		allDifficulties: 'Any difficulty',
		sortLabel: 'Sort',
		sortAlphabetical: 'A–Z',
		sortDifficulty: 'Difficulty',
		results: (count: number) => (count === 1 ? '1 flag' : `${count} flags`),
		noResults: 'No flags match those filters.',
		clearFilters: 'Clear filters'
	},
	provenance: {
		law: 'Law',
		regulation: 'Regulation',
		'construction-sheet': 'Construction sheet',
		published: 'Published proportions'
	},
	rail: {
		title: 'Steps',
		groupRange: (from: number, to: number) => (from === to ? `${from}` : `${from}–${to}`),
		itemLabel: (clause: number, title: string) => `Step ${clause}: ${title}`
	},
	stepCard: {
		stepOf: (clause: number, total: number) => `Step ${clause} of ${total}`,
		uses: 'Uses',
		measures: 'Measures',
		highlights: 'Highlights',
		sources: 'Sources',
		source: 'Source',
		explainer: 'Explainer',
		tabsLabel: 'Step details',
		tabs: {
			explain: 'Explain',
			official: 'Sources',
			maths: 'Maths'
		},
		highlightPoint: (label: string) => `Highlight point ${label} on the canvas`,
		noOfficialText:
			'This construction is explained in our own words; it is not a quotation from the source. The sources for this flag are listed below.',
		noMaths: 'No new formula is introduced in this step.',
		mathsNote: 'Values are in units of the flag’s base length, as defined in the source.'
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
	stage: {
		toolbar: 'Stage view',
		zoomIn: 'Zoom in',
		zoomOut: 'Zoom out',
		fit: 'Fit flag to stage',
		labels: 'Point labels',
		guides: 'Construction guides',
		ghost: 'Finished flag silhouette',
		pointHint: 'Click to jump to this step',
		pointDefined: (clause: number, title: string) => `Defined in step ${clause}: ${title}`
	},
	finale: {
		title: 'Construction complete',
		subtitle: (title: string) => `You have drawn the ${title}.`,
		colours: 'Colours',
		proportions: 'Proportions',
		adopted: 'Adopted',
		facts: 'Notes',
		replay: 'Replay',
		nextFlag: 'Next flag',
		close: 'Close summary',
		approximateNote: 'Approximate screen value',
		swatchSources: {
			law: 'Named in law',
			regulation: 'Named in regulation',
			approximate: 'Approximate value'
		}
	},
	commandPalette: {
		title: 'Jump to a flag or step',
		placeholder: 'Search flags and steps…',
		flags: 'Flags',
		steps: 'Steps',
		empty: 'No matching flags or steps.',
		loading: 'Loading steps…',
		close: 'Close command palette',
		openKey: 'Ctrl/Cmd + K',
		trigger: 'Jump to'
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
		accentTint: 'Flag colour tint',
		accentTintHint: 'Turn the coloured panel wash and highlights up or down',
		tintSubtle: 'Subtle',
		tintStandard: 'Standard',
		tintStrong: 'Strong',
		themeLight: 'Light',
		themeDark: 'Dark',
		about: 'About',
		aboutHint: 'Source, method and notes'
	},
	about: {
		title: 'About this construction',
		close: 'Close',
		sourceLabel: 'Sources',
		provenanceLabel: 'Basis',
		controlsTitle: 'Controls',
		controlsText:
			'Use Space to play or pause, the left and right arrows to step through clauses, and Home or End to jump to the start or finish. The progress bar can be scrubbed, and the address bar keeps the current clause in ?step=. Press Ctrl/Cmd + K to jump to any flag or step.'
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
