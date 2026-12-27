/**
 * Feature-detect WebGL before mounting the Threlte canvas so unsupported
 * devices get the lightweight SVG fallback instead of a broken renderer.
 */
export const detectWebGLSupport = (): boolean => {
	if (typeof document === 'undefined') return false;
	try {
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
		if (!context) return false;
		context.getExtension('WEBGL_lose_context')?.loseContext();
		return true;
	} catch {
		return false;
	}
};
