import type { DisplayItem, Emphasis } from './types-public';
import { clamp } from '../geometry/primitives';
import { isLightColor } from '../color';
import type { Flag, Primitive, Shape, Step } from '../flags/types';

export type { DisplayItem, Emphasis };

type IndexedPrimitive = {
	primitive: Primitive;
	step: Step;
	stepIndex: number;
};

const collectPrimitives = (flag: Flag, stepIndex: number): IndexedPrimitive[] => {
	const items: IndexedPrimitive[] = [];
	for (let s = 0; s <= stepIndex; s++) {
		const step = flag.steps[s];
		for (const primitive of step.adds) {
			items.push({ primitive, step, stepIndex: s });
		}
	}
	return items;
};

const localProgress = (primitive: Primitive, progress: number): number => {
	const start = primitive.timing?.start ?? 0;
	const end = primitive.timing?.end ?? 1;
	if (end <= start) return progress >= end ? 1 : 0;
	return clamp((progress - start) / (end - start), 0, 1);
};

const isLightFill = (flag: Flag, shape: Shape): boolean => {
	if (shape.kind !== 'fill') return false;
	const entry = flag.palette[shape.color];
	return entry ? isLightColor(entry.hex) : false;
};

/**
 * Pure frame function: computes everything needed to paint a frame for a given
 * step and progress. Seeking, reversing and replaying need no renderer state.
 */
export const frame = (flag: Flag, rawStepIndex: number, rawProgress: number): DisplayItem[] => {
	const lastIndex = flag.steps.length - 1;
	const stepIndex = Math.min(lastIndex, Math.max(0, Math.floor(rawStepIndex)));
	const progress = clamp(rawProgress, 0, 1);
	const currentStep = flag.steps[stepIndex];
	const highlightIds = new Set(currentStep.highlights);
	const isFinalStep = stepIndex === lastIndex;
	const finalizeIndex = flag.steps.findIndex((s) => s.id === flag.finalizeStepId);
	const tintLight = finalizeIndex >= 0 && stepIndex < finalizeIndex;

	const collected = collectPrimitives(flag, stepIndex);
	const display: DisplayItem[] = [];

	for (const { primitive, stepIndex: itemStepIndex } of collected) {
		// Measurements are listed in the step card; as brackets they read as extra outlines.
		if (primitive.shape.kind === 'dimension') continue;

		const isCurrent = itemStepIndex === stepIndex;
		const draw = isCurrent ? localProgress(primitive, progress) : 1;
		if (draw <= 0) continue;

		let opacity = 1;
		let emphasis: Emphasis;
		let labelOpacity = 1;

		if (isFinalStep) {
			if (primitive.role === 'final') {
				opacity = 1;
				emphasis = 'normal';
			} else {
				opacity = 1 - progress;
				emphasis = 'normal';
				labelOpacity = 1 - progress;
				if (opacity <= 0) continue;
			}
		} else if (isCurrent) {
			emphasis = 'current';
		} else if (highlightIds.has(primitive.id)) {
			emphasis = 'highlight';
		} else if (primitive.role === 'final') {
			emphasis = 'normal';
		} else {
			emphasis = 'dim';
			opacity = primitive.role === 'outline' ? 0.85 : 0.62;
		}

		// Once the field colour arrives, older guides and labels leave the drawing.
		if (finalizeIndex >= 0 && stepIndex >= finalizeIndex && primitive.role !== 'final') {
			if (itemStepIndex < finalizeIndex) {
				const fade = stepIndex === finalizeIndex ? clamp(1 - progress * 2, 0, 1) : 0;
				opacity *= fade;
				labelOpacity *= fade;
				if (opacity <= 0) continue;
			}
		}

		const shape = primitive.shape;
		const tint = tintLight && isLightFill(flag, shape);

		display.push({
			id: primitive.id,
			shape,
			role: primitive.role,
			progress: draw,
			opacity,
			emphasis,
			tinted: tint,
			labelOpacity,
			clause: flag.steps[itemStepIndex].clause
		});
	}

	return display;
};
