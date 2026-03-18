import { Injectable, HttpException, HttpStatus } from "@nestjs/common"
import type {
	EnhancedEvaluationScores,
	JDMatchAnalysis,
	JDProfile,
} from "@shared/interview"
import { DigitalOceanGradientService } from "../../digitalocean-gradient/digitalocean-gradient.service"

interface EvaluationResult {
	scores: EnhancedEvaluationScores
	feedback: string
	jdMatchAnalysis: JDMatchAnalysis
}

interface RawEvaluationResponse {
	scores?: Partial<Record<keyof EnhancedEvaluationScores, unknown>> | Record<string, unknown>
	feedback?: unknown
	addressedKeywords?: unknown
	missedKeywords?: unknown
	jdMatchAnalysis?: {
		addressedKeywords?: unknown
		missedKeywords?: unknown
	}
}

const SCORE_FIELDS: (keyof EnhancedEvaluationScores)[] = [
	"technicalRelevance",
	"completeness",
	"clarity",
	"communicationQuality",
	"confidence",
	"jdAlignment",
]

const EVALUATION_PROMPT = `You are an expert interview evaluator. Evaluate the candidate's answer to an interview question using six criteria, each scored 1-10.

Return JSON only in this shape:
{
  "scores": {
    "technicalRelevance": 1,
    "completeness": 1,
    "clarity": 1,
    "communicationQuality": 1,
    "confidence": 1,
    "jdAlignment": 1
  },
  "feedback": "string",
  "addressedKeywords": ["string"],
  "missedKeywords": ["string"]
}

Scoring criteria:
- technicalRelevance
- completeness
- clarity
- communicationQuality
- confidence
- jdAlignment

Only include keywords from the provided JD required skills list.

Interview Question:
{QUESTION}

Candidate Answer:
{ANSWER}

Candidate Resume:
{RESUME_TEXT}

Job Description Text:
{JD_TEXT}

JD Required Skills:
{JD_SKILLS}`

@Injectable()
export class EvaluationAgent {
	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async evaluate(
		question: string,
		answer: string,
		resumeText: string,
		jdText: string,
		jdProfile: JDProfile,
		questionId?: string,
	): Promise<EvaluationResult> {
		const jdSkillsList = jdProfile.requiredSkills
			.map((skill) => `- ${skill.name} (priority: ${skill.priorityWeight})`)
			.join("\n")

		const prompt = EVALUATION_PROMPT.replace("{QUESTION}", question)
			.replace("{ANSWER}", answer)
			.replace("{RESUME_TEXT}", resumeText)
			.replace("{JD_TEXT}", jdText)
			.replace("{JD_SKILLS}", jdSkillsList)

		const parsed =
			await this.gradientService.generateStructuredOutput<RawEvaluationResponse>(
				"evaluateAnswer",
				prompt,
				{ maxCompletionTokens: 2200, temperature: 0.2 },
			)

		return this.buildResult(parsed, jdProfile, questionId ?? "")
	}

	private buildResult(
		raw: RawEvaluationResponse,
		jdProfile: JDProfile,
		questionId: string,
	): EvaluationResult {
		const normalized = this.normalizeEvaluationResponse(raw)
		const sanitizedKeywords = this.sanitizeKeywords(
			normalized.addressedKeywords,
			normalized.missedKeywords,
			jdProfile,
		)
		this.validateScores(normalized.scores)
		this.validateFeedback(normalized.feedback)
		this.validateKeywords(
			sanitizedKeywords.addressedKeywords,
			sanitizedKeywords.missedKeywords,
			jdProfile,
		)

		return {
			scores: normalized.scores,
			feedback: normalized.feedback,
			jdMatchAnalysis: {
				questionId,
				addressedKeywords: sanitizedKeywords.addressedKeywords,
				missedKeywords: sanitizedKeywords.missedKeywords,
			},
		}
	}

	private normalizeEvaluationResponse(raw: RawEvaluationResponse): {
		scores: EnhancedEvaluationScores
		feedback: string
		addressedKeywords: string[]
		missedKeywords: string[]
	} {
		const sourceScores =
			raw.scores && typeof raw.scores === "object" ? raw.scores : {}
		const rawObject =
			raw && typeof raw === "object"
				? (raw as unknown as Record<string, unknown>)
				: {}
		const scores = {
			technicalRelevance: this.normalizeScoreValue(
				sourceScores,
				rawObject,
				[
					"technicalRelevance",
					"relevance",
					"technical_accuracy",
					"technicalAccuracy",
					"technical",
					"technicalScore",
					"technical_relevance",
				],
			),
			completeness: this.normalizeScoreValue(sourceScores, rawObject, [
				"completeness",
				"complete",
				"coverage",
				"thoroughness",
			]),
			clarity: this.normalizeScoreValue(sourceScores, rawObject, [
				"clarity",
				"clearCommunication",
				"structure",
				"structured",
			]),
			communicationQuality: this.normalizeScoreValue(
				sourceScores,
				rawObject,
				[
					"communicationQuality",
					"communication",
					"communication_score",
					"communicationSkills",
					"articulation",
				],
			),
			confidence: this.normalizeScoreValue(sourceScores, rawObject, [
				"confidence",
				"confidenceLevel",
				"assertiveness",
			]),
			jdAlignment: this.normalizeScoreValue(sourceScores, rawObject, [
				"jdAlignment",
				"alignment",
				"jobDescriptionAlignment",
				"jobAlignment",
				"roleAlignment",
			]),
		} satisfies EnhancedEvaluationScores

		const jdMatch = raw.jdMatchAnalysis ?? {}

		return {
			scores,
			feedback: typeof raw.feedback === "string" ? raw.feedback.trim() : "",
			addressedKeywords: this.normalizeStringArray(
				raw.addressedKeywords ?? jdMatch.addressedKeywords,
			),
			missedKeywords: this.normalizeStringArray(
				raw.missedKeywords ?? jdMatch.missedKeywords,
			),
		}
	}

	private normalizeScoreValue(
		source: Record<string, unknown>,
		fallbackSource: Record<string, unknown>,
		candidates: string[],
	): number {
		for (const key of candidates) {
			for (const container of [source, fallbackSource]) {
				const value = container[key]
				if (typeof value === "number" && Number.isFinite(value)) {
					return Math.max(1, Math.min(10, Math.round(value)))
				}
				if (typeof value === "string" && value.trim()) {
					const parsed = Number(value)
					if (Number.isFinite(parsed)) {
						return Math.max(1, Math.min(10, Math.round(parsed)))
					}
					const embeddedNumber = value.match(/\b([1-9]|10)\b/)
					if (embeddedNumber) {
						return Number(embeddedNumber[1])
					}
				}
			}
		}
		return 0
	}

	private normalizeStringArray(value: unknown): string[] {
		if (!Array.isArray(value)) {
			return []
		}

		return value
			.map((item) => (typeof item === "string" ? item.trim() : ""))
			.filter((item) => item.length > 0)
	}

	private sanitizeKeywords(
		addressed: string[],
		missed: string[],
		jdProfile: JDProfile,
	): {
		addressedKeywords: string[]
		missedKeywords: string[]
	} {
		const jdSkillMap = new Map(
			jdProfile.requiredSkills.map((skill) => [skill.name.toLowerCase(), skill.name]),
		)
		const addressedSet = new Set<string>()
		const missedSet = new Set<string>()

		for (const keyword of addressed) {
			const matched = jdSkillMap.get(keyword.toLowerCase())
			if (matched) {
				addressedSet.add(matched)
			}
		}

		for (const keyword of missed) {
			const matched = jdSkillMap.get(keyword.toLowerCase())
			if (matched && !addressedSet.has(matched)) {
				missedSet.add(matched)
			}
		}

		return {
			addressedKeywords: [...addressedSet],
			missedKeywords: [...missedSet],
		}
	}

	private validateScores(scores: EnhancedEvaluationScores): void {
		const errors: string[] = []

		for (const field of SCORE_FIELDS) {
			const value = scores[field]
			if (value === undefined || value === null) {
				errors.push(`Missing score field: ${field}`)
			} else if (!Number.isInteger(value) || value < 1 || value > 10) {
				errors.push(
					`Invalid score for ${field}: ${value} (must be integer 1-10)`,
				)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `Evaluation produced invalid scores: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}
	}

	private validateFeedback(feedback: string): void {
		if (!feedback || feedback.trim().length === 0) {
			throw new HttpException(
				{ error: "Evaluation produced empty feedback" },
				HttpStatus.BAD_GATEWAY,
			)
		}
	}

	private validateKeywords(
		addressed: string[],
		missed: string[],
		jdProfile: JDProfile,
	): void {
		const errors: string[] = []

		const addressedSet = new Set((addressed ?? []).map((item) => item.toLowerCase()))
		const missedSet = new Set((missed ?? []).map((item) => item.toLowerCase()))

		for (const keyword of addressedSet) {
			if (missedSet.has(keyword)) {
				errors.push(
					`Keyword "${keyword}" appears in both addressed and missed lists`,
				)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `Evaluation produced invalid JD keyword analysis: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}
	}
}
