import { Injectable, HttpException, HttpStatus } from "@nestjs/common"
import type {
	EnhancedSkillProfile,
	JDProfile,
	QuestionPlan,
	EnhancedQuestion,
	RequestedQuestionCounts,
} from "@shared/interview"
import { v4 as uuidv4 } from "uuid"
import { DigitalOceanGradientService } from "../../digitalocean-gradient/digitalocean-gradient.service"

const DEFAULT_PER_CATEGORY = 3

interface QuestionCountTargets {
	hrCount: number
	technicalCount: number
	situationalBehavioralCount: number
}

interface RawQuestionPlanResponse {
	hrQuestions?: unknown[]
	technicalQuestions?: unknown[]
	situationalBehavioralQuestions?: unknown[]
	behavioralQuestions?: unknown[]
}

const QUESTION_PLANNING_PROMPT = `You are an expert interview question planner. Given a candidate's skill profile, job description profile, resume text, and job description text, generate a structured interview question plan.

## Candidate Skill Profile
{SKILL_PROFILE}

## Job Description Profile
{JD_PROFILE}

## Candidate Resume Text
{RESUME_TEXT}

## Job Description Text
{JD_TEXT}

Generate exactly:
- {HR_COUNT} HR questions
- {TECHNICAL_COUNT} technical questions
- {SITUATIONAL_BEHAVIORAL_COUNT} situational/behavioral questions

Return JSON only in this shape:
{
  "hrQuestions": [{ "text": "string" }],
  "technicalQuestions": [{ "text": "string" }],
  "situationalBehavioralQuestions": [{ "text": "string" }]
}`

@Injectable()
export class QuestionPlannerAgent {
	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async plan(
		skillProfile: EnhancedSkillProfile,
		jdProfile: JDProfile,
		resumeText: string,
		jdText: string,
		requestedCounts?: Partial<RequestedQuestionCounts>,
	): Promise<QuestionPlan> {
		const targets = this.resolveQuestionCountTargets(requestedCounts)

		const prompt = QUESTION_PLANNING_PROMPT.replace(
			"{SKILL_PROFILE}",
			JSON.stringify(skillProfile, null, 2),
		)
			.replace("{JD_PROFILE}", JSON.stringify(jdProfile, null, 2))
			.replace("{RESUME_TEXT}", resumeText.trim())
			.replace("{JD_TEXT}", jdText.trim())
			.replace("{HR_COUNT}", String(targets.hrCount))
			.replace("{TECHNICAL_COUNT}", String(targets.technicalCount))
			.replace(
				"{SITUATIONAL_BEHAVIORAL_COUNT}",
				String(targets.situationalBehavioralCount),
			)

		const parsed =
			await this.gradientService.generateStructuredOutput<RawQuestionPlanResponse>(
				"planQuestions",
				prompt,
				{ maxCompletionTokens: 2600, temperature: 0.3 },
			)

		return this.buildQuestionPlan(parsed, targets)
	}

	private buildQuestionPlan(
		raw: RawQuestionPlanResponse,
		targets: QuestionCountTargets,
	): QuestionPlan {
		const normalized = this.normalizeRawResponse(raw)
		this.validateRawResponse(normalized, targets)

		const hrQuestions = normalized.hrQuestions.slice(0, targets.hrCount)
		const technicalQuestions = normalized.technicalQuestions.slice(
			0,
			targets.technicalCount,
		)
		const situationalBehavioralQuestions =
			normalized.situationalBehavioralQuestions.slice(
				0,
				targets.situationalBehavioralCount,
			)

		const questions: EnhancedQuestion[] = []
		let orderIndex = 0

		for (const q of hrQuestions) {
			questions.push({
				id: uuidv4(),
				text: q.text,
				category: "hr",
				orderIndex: orderIndex++,
			})
		}

		for (const q of technicalQuestions) {
			questions.push({
				id: uuidv4(),
				text: q.text,
				category: "technical",
				orderIndex: orderIndex++,
			})
		}

		for (const q of situationalBehavioralQuestions) {
			questions.push({
				id: uuidv4(),
				text: q.text,
				category: "situational_behavioral",
				orderIndex: orderIndex++,
			})
		}

		return {
			questions,
			hrCount: hrQuestions.length,
			technicalCount: technicalQuestions.length,
			situationalBehavioralCount: situationalBehavioralQuestions.length,
		}
	}

	private normalizeRawResponse(raw: RawQuestionPlanResponse): {
		hrQuestions: Array<{ text: string }>
		technicalQuestions: Array<{ text: string }>
		situationalBehavioralQuestions: Array<{ text: string }>
	} {
		return {
			hrQuestions: this.normalizeQuestionItems(raw.hrQuestions),
			technicalQuestions: this.normalizeQuestionItems(raw.technicalQuestions),
			situationalBehavioralQuestions: this.normalizeQuestionItems(
				raw.situationalBehavioralQuestions ?? raw.behavioralQuestions,
			),
		}
	}

	private normalizeQuestionItems(items: unknown[] | undefined): Array<{ text: string }> {
		return (items ?? [])
			.map((item) => {
				if (typeof item === "string") {
					return { text: item.trim() }
				}
				if (!item || typeof item !== "object") {
					return { text: "" }
				}
				const candidate = item as Record<string, unknown>
				const text =
					typeof candidate.text === "string"
						? candidate.text
						: typeof candidate.question === "string"
							? candidate.question
							: typeof candidate.prompt === "string"
								? candidate.prompt
								: ""
				return { text: text.trim() }
			})
			.filter((item) => item.text.length > 0)
	}

	private validateRawResponse(
		raw: {
			hrQuestions: Array<{ text: string }>
			technicalQuestions: Array<{ text: string }>
			situationalBehavioralQuestions: Array<{ text: string }>
		},
		targets: QuestionCountTargets,
	): void {
		const errors: string[] = []

		if (!raw.hrQuestions || raw.hrQuestions.length < targets.hrCount) {
			errors.push(
				`HR questions must have at least ${targets.hrCount} entries (got ${raw.hrQuestions?.length ?? 0})`,
			)
		}
		if (
			!raw.technicalQuestions ||
			raw.technicalQuestions.length < targets.technicalCount
		) {
			errors.push(
				`Technical questions must have at least ${targets.technicalCount} entries (got ${raw.technicalQuestions?.length ?? 0})`,
			)
		}
		if (
			!raw.situationalBehavioralQuestions ||
			raw.situationalBehavioralQuestions.length <
				targets.situationalBehavioralCount
		) {
			errors.push(
				`Situational/behavioral questions must have at least ${targets.situationalBehavioralCount} entries (got ${raw.situationalBehavioralQuestions?.length ?? 0})`,
			)
		}

		const allRaw = [
			...(raw.hrQuestions ?? []),
			...(raw.technicalQuestions ?? []),
			...(raw.situationalBehavioralQuestions ?? []),
		]
		for (let index = 0; index < allRaw.length; index++) {
			if (!allRaw[index].text || allRaw[index].text.trim().length === 0) {
				errors.push(`Question at index ${index} has empty text`)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `Question planning produced invalid results: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_REQUEST,
			)
		}
	}

	private resolveQuestionCountTargets(
		requestedCounts?: Partial<RequestedQuestionCounts>,
	): QuestionCountTargets {
		const toBoundedInt = (
			value: number | undefined,
			fallback: number,
		): number => {
			if (typeof value !== "number" || !Number.isFinite(value)) {
				return fallback
			}
			return Math.max(1, Math.min(10, Math.floor(value)))
		}

		return {
			hrCount: toBoundedInt(requestedCounts?.hrCount, DEFAULT_PER_CATEGORY),
			technicalCount: toBoundedInt(
				requestedCounts?.technicalCount,
				DEFAULT_PER_CATEGORY,
			),
			situationalBehavioralCount: toBoundedInt(
				requestedCounts?.situationalBehavioralCount,
				DEFAULT_PER_CATEGORY,
			),
		}
	}
}
