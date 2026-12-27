import type { FlagPhase } from './types';

export const phaseLabel = (phases: FlagPhase[], id: string): string =>
	phases.find((phase) => phase.id === id)?.label ?? id;
