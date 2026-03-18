"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useInterview } from "@/context/InterviewContext"
import ErrorAlert from "@/components/ErrorAlert"
import LoadingSpinner from "@/components/LoadingSpinner"
import DimensionScores from "@/components/DimensionScores"
import JDMatchDisplay from "@/components/JDMatchDisplay"
import ImprovementPlan from "@/components/ImprovementPlan"
import type {
	EnhancedGenerateReportResponse,
	EnhancedEvaluationScores,
} from "@/types/interview"

const scoreCriteria: { key: keyof EnhancedEvaluationScores; label: string }[] =
	[
		{ key: "technicalRelevance", label: "Technical Relevance" },
		{ key: "completeness", label: "Completeness" },
		{ key: "clarity", label: "Clarity" },
		{ key: "communicationQuality", label: "Communication" },
		{ key: "confidence", label: "Confidence" },
		{ key: "jdAlignment", label: "JD Alignment" },
	]

export default function ReportPage() {
	const router = useRouter()
	const { state, setState, anonymousUserId } = useInterview()
	const {
		enhancedReport,
		questions,
		answers,
		enhancedEvaluations,
		candidateName,
		enhancedSkillProfile,
		jdProfile,
		jdMatchAnalyses,
		sessionId,
		interviewMode,
		resumeInput,
		jdInput,
	} = state
	const displayName = candidateName?.trim() || "Candidate"

	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const generationAttemptedRef = useRef(false)

	const generateReport = useCallback(
		async function generateReport() {
			setLoading(true)
			setError(null)
			try {
				const questionsPayload = answers.map((a) => {
					const q = questions.find((q) => q.id === a.questionId)
					return { question: q?.text ?? "", answer: a.answerText }
				})
				const res = await fetch("/api/generate-report", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						sessionId: sessionId ?? "",
						anonymousUserId,
						interviewMode: interviewMode ?? "text",
						questions: questionsPayload,
						evaluations: enhancedEvaluations,
						skillProfile: enhancedSkillProfile,
						jdProfile,
						jdMatchAnalyses,
						questionPlan: {
							questions: questions.map((q, i) => ({
								id: q.id,
								text: q.text,
								category:
									q.category === "behavioral"
										? "situational_behavioral"
										: q.category,
								orderIndex: i,
							})),
							hrCount: questions.filter((q) => q.category === "hr").length,
							technicalCount: questions.filter(
								(q) => q.category === "technical",
							).length,
							situationalBehavioralCount: questions.filter(
								(q) => q.category === "behavioral",
							).length,
						},
						answers,
						resumeText: resumeInput,
						jdText: jdInput,
					}),
				})
				if (!res.ok) {
					const data = await res.json().catch(() => ({}))
					const msg = data.error || "Failed to generate report."
					setError(msg)
					toast.error(msg)
					return
				}
				const data = (await res.json()) as EnhancedGenerateReportResponse
				setState({ enhancedReport: data.report })
			} catch {
				const msg = "Failed to generate report. Please check your connection."
				setError(msg)
				toast.error(msg)
			} finally {
				setLoading(false)
			}
		},
		[
			answers,
			questions,
			sessionId,
			anonymousUserId,
			interviewMode,
			enhancedEvaluations,
			enhancedSkillProfile,
			jdProfile,
			jdMatchAnalyses,
			resumeInput,
			jdInput,
			setState,
		],
	)

	// Auto-trigger report generation on mount (especially for voice mode)
	useEffect(() => {
		if (
			!enhancedReport &&
			!loading &&
			!error &&
			answers.length > 0 &&
			enhancedEvaluations.length > 0 &&
			!generationAttemptedRef.current
		) {
			generationAttemptedRef.current = true
			generateReport()
		}
	}, [
		enhancedReport,
		loading,
		error,
		answers.length,
		enhancedEvaluations.length,
		generateReport,
	])

	if (loading) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<LoadingSpinner message="Generating your interview report…" />
			</div>
		)
	}

	if (!enhancedReport) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert
						message={
							error ||
							"No report available. Please complete an interview first."
						}
						onRetry={
							answers.length > 0 ? generateReport : () => router.push("/input")
						}
					/>
				</div>
			</div>
		)
	}

	const overallColor =
		enhancedReport.overallScore >= 70
			? "text-green-600 dark:text-green-400"
			: enhancedReport.overallScore >= 40
				? "text-yellow-600 dark:text-yellow-400"
				: "text-red-600 dark:text-red-400"

	const { aggregateJDMatch } = enhancedReport

	return (
		<div className="flex min-h-screen justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
			<div className="w-full max-w-3xl space-y-8">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
						Interview Report for {displayName}
					</h1>
					<p className="mt-1 text-gray-500 dark:text-gray-400">
						Here&apos;s how you performed in this interview
					</p>
				</div>

				{error && <ErrorAlert message={error} onRetry={generateReport} />}

				{/* Overall Score */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-900">
					<p className="text-sm font-medium text-gray-500 dark:text-gray-400">
						Overall Score
					</p>
					<p className={`mt-1 text-5xl font-bold ${overallColor}`}>
						{enhancedReport.overallScore}
						<span className="text-2xl font-normal text-gray-400">/100</span>
					</p>
				</section>

				{/* Dimension Scores */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
					<h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
						Score Breakdown
					</h2>
					<DimensionScores report={enhancedReport} />
				</section>

				{/* Aggregate JD Match Analysis */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
					<h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
						JD Keyword Coverage
					</h2>
					<div className="mb-4">
						<div className="mb-1 flex items-center justify-between">
							<span className="text-sm text-gray-600 dark:text-gray-400">
								{aggregateJDMatch.coveredKeywords.length} of{" "}
								{aggregateJDMatch.totalKeywords.length} keywords covered
							</span>
							<span className="text-sm font-semibold text-gray-900 dark:text-white">
								{Math.round(aggregateJDMatch.coveragePercentage)}%
							</span>
						</div>
						<div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
							<div
								className="h-full rounded-full bg-blue-600 transition-all"
								style={{
									width: `${Math.min(aggregateJDMatch.coveragePercentage, 100)}%`,
								}}
								role="progressbar"
								aria-valuenow={Math.round(aggregateJDMatch.coveragePercentage)}
								aria-valuemin={0}
								aria-valuemax={100}
								aria-label={`JD keyword coverage: ${Math.round(aggregateJDMatch.coveragePercentage)} percent`}
							/>
						</div>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						<div>
							<h4 className="mb-2 text-sm font-semibold text-green-700 dark:text-green-400">
								Covered ({aggregateJDMatch.coveredKeywords.length})
							</h4>
							{aggregateJDMatch.coveredKeywords.length === 0 ? (
								<p className="text-sm text-gray-500">None covered</p>
							) : (
								<ul className="flex flex-wrap gap-2">
									{aggregateJDMatch.coveredKeywords.map((kw) => (
										<li
											key={kw}
											className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300"
										>
											{kw}
										</li>
									))}
								</ul>
							)}
						</div>
						<div>
							<h4 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">
								Uncovered ({aggregateJDMatch.uncoveredKeywords.length})
							</h4>
							{aggregateJDMatch.uncoveredKeywords.length === 0 ? (
								<p className="text-sm text-gray-500">All keywords covered</p>
							) : (
								<ul className="flex flex-wrap gap-2">
									{aggregateJDMatch.uncoveredKeywords.map((kw) => (
										<li
											key={kw}
											className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-300"
										>
											{kw}
										</li>
									))}
								</ul>
							)}
						</div>
					</div>
				</section>

				{/* Per-Question Feedback */}
				{enhancedReport.perQuestionFeedback.length > 0 && (
					<section className="space-y-4">
						<h2 className="text-lg font-semibold text-gray-900 dark:text-white">
							Per-Question Feedback
						</h2>
						{enhancedReport.perQuestionFeedback.map((pq, i) => (
							<div
								key={pq.questionId}
								className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
							>
								<p className="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">
									Question {i + 1}
								</p>
								<p className="mb-3 font-medium text-gray-900 dark:text-white">
									{pq.questionText}
								</p>

								{/* Answer Summary */}
								<div className="mb-3">
									<h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
										Your Answer Summary
									</h4>
									<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
										{pq.answerSummary}
									</p>
								</div>

								{/* 6-Criteria Scores */}
								<div className="mb-3 space-y-2">
									{scoreCriteria.map(({ key, label }) => {
										const value = pq.scores[key]
										const pct = (value / 10) * 100
										return (
											<div key={key} className="flex items-center gap-3">
												<span className="w-36 shrink-0 text-sm text-gray-600 dark:text-gray-400">
													{label}
												</span>
												<div className="h-2.5 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
													<div
														className="h-2.5 rounded-full bg-blue-600"
														style={{
															width: `${pct}%`,
														}}
													/>
												</div>
												<span className="w-8 text-right text-sm font-medium text-gray-900 dark:text-white">
													{value}
												</span>
											</div>
										)
									})}
								</div>

								{/* Missing Points */}
								{pq.missingPoints.length > 0 && (
									<div className="mb-3">
										<h4 className="text-sm font-semibold text-red-700 dark:text-red-400">
											Missing Points
										</h4>
										<ul className="mt-1 list-inside list-disc space-y-1 text-sm text-gray-700 dark:text-gray-300">
											{pq.missingPoints.map((point, j) => (
												<li key={j}>{point}</li>
											))}
										</ul>
									</div>
								)}

								{/* Ideal Answer Guidance */}
								<div className="mb-3">
									<h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
										Ideal Answer Guidance
									</h4>
									<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
										{pq.idealAnswerGuidance}
									</p>
								</div>

								{/* Per-Answer JD Match */}
								<div>
									<h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
										JD Keyword Match
									</h4>
									<JDMatchDisplay analysis={pq.jdMatchAnalysis} />
								</div>
							</div>
						))}
					</section>
				)}

				{/* Improvement Plan */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
					<h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
						Improvement Plan
					</h2>
					<ImprovementPlan plan={enhancedReport.improvementPlan} />
				</section>

				{/* Start Over */}
				<div className="text-center">
					<button
						onClick={() => router.push("/")}
						className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
					>
						Start New Interview
					</button>
				</div>
			</div>
		</div>
	)
}
