import { Injectable, HttpException, HttpStatus } from "@nestjs/common"
import type {
	EnhancedSkillProfile,
	JDProfile,
	EnhancedEvaluation,
	JDMatchAnalysis,
	QuestionWithAnswer,
	EnhancedFeedbackReport,
	AggregateJDMatchAnalysis,
	PerQuestionFeedback,
	ImprovementPlanData,
} from "@shared/interview"
import { DigitalOceanGradientService } from "../../digitalocean-gradient/digitalocean-gradient.service"

export interface FeedbackCoachInput {
	questions: QuestionWithAnswer[]
	evaluations: EnhancedEvaluation[]
	skillProfile: EnhancedSkillProfile
	jdProfile: JDProfile
	jdMatchAnalyses: JDMatchAnalysis[]
	resumeText: string
	jdText: string
}

interface RawReportResponse {
	overallScore?: unknown
	communicationScore?: unknown
	technicalRelevanceScore?: unknown
	confidenceClarityScore?: unknown
	perQuestionFeedback?: Array<{
		questionId: string
		questionText: string
		answerSummary: string
		missingPoints: string[]
		idealAnswerGuidance: string
	}>
	recommendations?: Array<{
		area: string
		description: string
		practiceActions: string[]
	}>
}

const REPORT_SCORE_FIELDS = [
	"overallScore",
	"communicationScore",
	"technicalRelevanceScore",
	"confidenceClarityScore",
] as const

const FEEDBACK_COACH_PROMPT = `You are an expert interview feedback coach. Analyze the candidate's complete interview session and produce a comprehensive feedback report.

Return JSON only in this shape:
{
  "overallScore": 0,
  "communicationScore": 0,
  "technicalRelevanceScore": 0,
  "confidenceClarityScore": 0,
  "perQuestionFeedback": [
    {
      "questionId": "string",
      "questionText": "string",
      "answerSummary": "string",
      "missingPoints": ["string"],
      "idealAnswerGuidance": "string"
    }
  ],
  "recommendations": [
    {
      "area": "string",
      "description": "string",
      "practiceActions": ["string"]
    }
  ]
}

Use observation-based language only.

Candidate Skill Profile:
{SKILL_PROFILE}

JD Profile:
{JD_PROFILE}

Resume Text:
{RESUME_TEXT}

Job Description Text:
{JD_TEXT}

Interview Questions and Answers:
{QUESTIONS_AND_ANSWERS}

Per-Answer Evaluation Scores:
{EVALUATIONS}`

@Injectable()
export class FeedbackCoachAgent {
	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async generateReport(
		input: FeedbackCoachInput,
	): Promise<EnhancedFeedbackReport> {
		const prompt = this.buildPrompt(input)
		const parsed =
			await this.gradientService.generateStructuredOutput<RawReportResponse>(
				"generateReport",
				prompt,
				{ maxCompletionTokens: 3200, temperature: 0.2 },
			)

		return this.buildReport(parsed, input)
	}

	private buildPrompt(input: FeedbackCoachInput): string {
		const skillProfileStr = JSON.stringify(input.skillProfile, null, 2)
		const jdProfileStr = JSON.stringify(input.jdProfile, null, 2)

		const qaStr = input.questions
			.map((question, index) => `Q${index + 1}: ${question.question}\nA${index + 1}: ${question.answer}`)
			.join("\n\n")

		const evalsStr = input.evaluations
			.map(
				(evaluation) =>
					`Question ${evaluation.questionId}: scores=${JSON.stringify(evaluation.scores)}, feedback="${evaluation.feedback}"`,
			)
			.join("\n")

		return FEEDBACK_COACH_PROMPT.replace("{SKILL_PROFILE}", skillProfileStr)
			.replace("{JD_PROFILE}", jdProfileStr)
			.replace("{RESUME_TEXT}", input.resumeText)
			.replace("{JD_TEXT}", input.jdText)
			.replace("{QUESTIONS_AND_ANSWERS}", qaStr)
			.replace("{EVALUATIONS}", evalsStr)
	}

	private buildReport(
		raw: RawReportResponse,
		input: FeedbackCoachInput,
	): EnhancedFeedbackReport {
		const normalized = this.normalizeReportResponse(raw)
		this.validateReportScores(normalized)
		this.validatePerQuestionFeedback(normalized.perQuestionFeedback)
		this.validateRecommendations(normalized.recommendations)

		const aggregateJDMatch = this.computeAggregateJDMatch(
			input.jdMatchAnalyses,
			input.jdProfile,
		)

		const perQuestionFeedback: PerQuestionFeedback[] =
			normalized.perQuestionFeedback.map((entry) => {
				const evaluation = input.evaluations.find(
					(item) => item.questionId === entry.questionId,
				)
				const jdMatch = input.jdMatchAnalyses.find(
					(item) => item.questionId === entry.questionId,
				)

				return {
					questionId: entry.questionId,
					questionText: entry.questionText,
					answerSummary: entry.answerSummary,
					missingPoints: entry.missingPoints,
					idealAnswerGuidance: entry.idealAnswerGuidance,
					scores: evaluation?.scores ?? {
						technicalRelevance: 0,
						completeness: 0,
						clarity: 0,
						communicationQuality: 0,
						confidence: 0,
						jdAlignment: 0,
					},
					jdMatchAnalysis: jdMatch ?? {
						questionId: entry.questionId,
						addressedKeywords: [],
						missedKeywords: [],
					},
				}
			})

		const improvementPlan: ImprovementPlanData = {
			recommendations: normalized.recommendations,
		}

		return {
			overallScore: normalized.overallScore,
			communicationScore: normalized.communicationScore,
			technicalRelevanceScore: normalized.technicalRelevanceScore,
			confidenceClarityScore: normalized.confidenceClarityScore,
			perQuestionFeedback,
			aggregateJDMatch,
			improvementPlan,
		}
	}

	private normalizeReportResponse(raw: RawReportResponse): {
		overallScore: number
		communicationScore: number
		technicalRelevanceScore: number
		confidenceClarityScore: number
		perQuestionFeedback: NonNullable<RawReportResponse["perQuestionFeedback"]>
		recommendations: NonNullable<RawReportResponse["recommendations"]>
	} {
		const rawObject =
			raw && typeof raw === "object"
				? (raw as unknown as Record<string, unknown>)
				: {}

		return {
			overallScore: this.normalizeReportScore(rawObject, [
				"overallScore",
				"overall",
				"overall_rating",
				"finalScore",
			]),
			communicationScore: this.normalizeReportScore(rawObject, [
				"communicationScore",
				"communication",
				"communication_rating",
			]),
			technicalRelevanceScore: this.normalizeReportScore(rawObject, [
				"technicalRelevanceScore",
				"technicalScore",
				"technical",
				"technical_relevance",
			]),
			confidenceClarityScore: this.normalizeReportScore(rawObject, [
				"confidenceClarityScore",
				"confidenceScore",
				"clarityScore",
				"confidence_clarity",
			]),
			perQuestionFeedback: Array.isArray(raw.perQuestionFeedback)
				? raw.perQuestionFeedback
				: [],
			recommendations: Array.isArray(raw.recommendations)
				? raw.recommendations
				: [],
		}
	}

	private normalizeReportScore(
		source: Record<string, unknown>,
		candidates: string[],
	): number {
		for (const key of candidates) {
			const value = source[key]
			if (typeof value === "number" && Number.isFinite(value)) {
				return Math.max(0, Math.min(100, Math.round(value)))
			}
			if (typeof value === "string" && value.trim()) {
				const parsed = Number(value)
				if (Number.isFinite(parsed)) {
					return Math.max(0, Math.min(100, Math.round(parsed)))
				}
				const embeddedNumber = value.match(/\b([1-9]\d?|100)\b/)
				if (embeddedNumber) {
					return Number(embeddedNumber[1])
				}
			}
		}

		return -1
	}

	private computeAggregateJDMatch(
		jdMatchAnalyses: JDMatchAnalysis[],
		jdProfile: JDProfile,
	): AggregateJDMatchAnalysis {
		const totalKeywords = jdProfile.requiredSkills.map((skill) => skill.name)
		const coveredSet = new Set<string>()

		for (const analysis of jdMatchAnalyses) {
			for (const keyword of analysis.addressedKeywords) {
				coveredSet.add(keyword)
			}
		}

		const coveredKeywords = totalKeywords.filter((keyword) =>
			coveredSet.has(keyword),
		)
		const uncoveredKeywords = totalKeywords.filter(
			(keyword) => !coveredSet.has(keyword),
		)
		const coveragePercentage =
			totalKeywords.length > 0
				? (coveredKeywords.length / totalKeywords.length) * 100
				: 0

		return {
			totalKeywords,
			coveredKeywords,
			uncoveredKeywords,
			coveragePercentage,
		}
	}

	private validateReportScores(raw: RawReportResponse): void {
		const errors: string[] = []

		for (const field of REPORT_SCORE_FIELDS) {
			const value = raw[field]
			if (value === undefined || value === null) {
				errors.push(`Missing report score field: ${field}`)
			} else if (typeof value !== "number" || value < 0 || value > 100) {
				errors.push(
					`Invalid score for ${field}: ${value} (must be number 0-100)`,
				)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `Feedback Coach produced invalid report scores: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}
	}

	private validatePerQuestionFeedback(
		feedback: RawReportResponse["perQuestionFeedback"],
	): void {
		if (!feedback || feedback.length === 0) {
			throw new HttpException(
				{ error: "Feedback Coach produced empty perQuestionFeedback" },
				HttpStatus.BAD_GATEWAY,
			)
		}

		for (const entry of feedback) {
			if (!entry.answerSummary || entry.answerSummary.trim().length === 0) {
				throw new HttpException(
					{
						error: `Feedback Coach produced empty answerSummary for question ${entry.questionId}`,
					},
					HttpStatus.BAD_GATEWAY,
				)
			}
			if (
				!entry.idealAnswerGuidance ||
				entry.idealAnswerGuidance.trim().length === 0
			) {
				throw new HttpException(
					{
						error: `Feedback Coach produced empty idealAnswerGuidance for question ${entry.questionId}`,
					},
					HttpStatus.BAD_GATEWAY,
				)
			}
		}
	}

	private validateRecommendations(
		recommendations: RawReportResponse["recommendations"],
	): void {
		if (!recommendations || recommendations.length === 0) {
			throw new HttpException(
				{ error: "Feedback Coach produced empty improvement recommendations" },
				HttpStatus.BAD_GATEWAY,
			)
		}

		for (const recommendation of recommendations) {
			if (!recommendation.area || recommendation.area.trim().length === 0) {
				throw new HttpException(
					{ error: "Feedback Coach produced a recommendation with empty area" },
					HttpStatus.BAD_GATEWAY,
				)
			}
			if (
				!recommendation.practiceActions ||
				recommendation.practiceActions.length === 0
			) {
				throw new HttpException(
					{
						error: `Feedback Coach produced a recommendation for "${recommendation.area}" with no practice actions`,
					},
					HttpStatus.BAD_GATEWAY,
				)
			}
		}
	}
}
