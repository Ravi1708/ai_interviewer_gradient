// Shared validation constants and utility functions
// for the Voice Interview Enhancement feature.

// --- Score range constants ---

export const EVALUATION_SCORE_MIN = 1
export const EVALUATION_SCORE_MAX = 10

export const REPORT_SCORE_MIN = 0
export const REPORT_SCORE_MAX = 100

export const JD_PRIORITY_WEIGHT_MIN = 1
export const JD_PRIORITY_WEIGHT_MAX = 10

// --- Question plan minimums ---

export const QUESTION_PLAN_MIN_PER_CATEGORY = 3
export const QUESTION_PLAN_MIN_TOTAL = QUESTION_PLAN_MIN_PER_CATEGORY * 3 // 9

// --- Valid proficiency indicators ---

export const VALID_PROFICIENCY_INDICATORS = [
	"beginner",
	"intermediate",
	"advanced",
	"expert",
] as const

// --- UUID v4 regex ---

const UUID_V4_REGEX =
	/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// --- Validators ---

export function isValidEvaluationScore(value: number): boolean {
	return (
		Number.isInteger(value) &&
		value >= EVALUATION_SCORE_MIN &&
		value <= EVALUATION_SCORE_MAX
	)
}

export function isValidReportScore(value: number): boolean {
	return (
		Number.isInteger(value) &&
		value >= REPORT_SCORE_MIN &&
		value <= REPORT_SCORE_MAX
	)
}

export function isValidPriorityWeight(value: number): boolean {
	return (
		Number.isInteger(value) &&
		value >= JD_PRIORITY_WEIGHT_MIN &&
		value <= JD_PRIORITY_WEIGHT_MAX
	)
}

export function isValidUUIDv4(value: string): boolean {
	return UUID_V4_REGEX.test(value)
}
