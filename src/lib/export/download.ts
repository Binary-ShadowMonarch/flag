/** Browser-side helpers for saving the PNG and SVG exports. */

export const exportFileName = (flagId: string, clause: number, extension: 'png' | 'svg'): string =>
	`${flagId}-flag-step-${String(clause).padStart(2, '0')}.${extension}`;

export const canvasToPngBlob = (canvas: HTMLCanvasElement): Promise<Blob | null> =>
	new Promise((resolve) => {
		try {
			canvas.toBlob((blob) => resolve(blob), 'image/png');
		} catch {
			resolve(null);
		}
	});

export const downloadBlob = (filename: string, blob: Blob): void => {
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = 'noopener';
	anchor.style.display = 'none';
	document.body.append(anchor);
	anchor.click();
	anchor.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const downloadTextFile = (filename: string, text: string, mimeType: string): void => {
	downloadBlob(filename, new Blob([text], { type: mimeType }));
};
