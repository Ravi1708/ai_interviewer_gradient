"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import LoadingSpinner from "@/components/LoadingSpinner"
import ErrorAlert from "@/components/ErrorAlert"
import DimensionScores from "@/components/DimensionScores"
import JDMatchDisplay from "@/components/JDMatchDisplay"
import ImprovementPlan from "@/components/ImprovementPlan"
import type { SessionRecord, EnhancedEvaluationScores } from "@/types/interview"

const scoreCriteria: { key: keyof EnhancedEvaluationScores; label: string }[] =
	[
		{ key: "technicalRelevance", label: "Technical Relevance" },
		{ key: "completeness", label: "Completeness" },
		{ key: "clarity", label: "Clarity" },
		{ key: "communicationQuality", label: "Communication" },
		{ key: "confidence", label: "Confidence" },
		{ key: "jdAlignment", label: "JD Alignment" },
	]

export default function SessionDetailPage() {
	const params = useParams()
	const router = useRouter()
	const sessionId = params.sessionId as string

	const [session, setSession] = useState<SessionRecord | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		async function fetchSession() {
			setLoading(true)
			setError(null)
			try {
				const res = await fetch(`/api/sessions/${sessionId}`)
				if (!res.ok) {
					const data = await res.json().catch(() => ({}))
					const msg = data.error || "Failed to load session."
					setError(msg)
					toast.error(msg)
					return
				}
				const data = (await res.json()) as SessionRecord
				setSession(data)
			} catch {
				const msg = "Failed to load session. Please check your connection."
				setError(msg)
				toast.error(msg)
			} finally {
				setLoading(false)
			}
		}
		if (sessionId) fetchSession()
	}, [sessionId])

	if (loading) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<LoadingSpinner message="Loading session…" />
			</div>
		)
	}

	if (error || !session) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert
						message={error || "Session not found."}
						onRetry={() => router.push("/history")}
					/>
				</div>
			</div>
		)
	}

	const { report } = session
	const { aggregateJDMatch } = report

	const overallColor =
		report.overallScore >= 70
			? "text-green-600 dark:text-green-400"
			: report.overallScore >= 40
				? "text-yellow-600 dark:text-yellow-400"
				: "text-red-600 dark:text-red-400"

	const sessionDate = new Date(session.createdAt).toLocaleDateString(
		undefined,
		{ year: "numeric", month: "long", day: "numeric" },
	)

	return (
		<div className="flex min-h-screen justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
			<div className="w-full max-w-3xl space-y-8">
				{/* Header */}
				<div className="flex items-start justify-between">
					<div>
						<button
							onClick={() => router.push("/history")}
							className="mb-2 text-sm text-blue-600 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
						>
							← Back to History
						</button>
						<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
							{session.roleTitle}
						</h1>
						<p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
							{sessionDate} ·{" "}
							{session.interviewMode === "text" ? "⌨️ Text" : "🎤 Voice"}{" "}
							Interview
						</p>
					</div>
				</div>

				{/* Overall Score */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-900">
					<p className="text-sm font-medium text-gray-500 dark:text-gray-400">
						Overall Score
					</p>
					<p className={`mt-1 text-5xl font-bold ${overallColor}`}>
						{report.overallScore}
						<span className="text-2xl font-normal text-gray-400">/100</span>
					</p>
				</section>

				{/* Dimension Scores */}
				<section className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
					<h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
						Score Breakdown
					</h2>
					<DimensionScores report={report} />
				</section>

				{/* Aggregate JD Match */}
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
				{report.perQuestionFeedback.length > 0 && (
					<section className="space-y-4">
						<h2 className="text-lg font-semibold text-gray-900 dark:text-white">
							Per-Question Feedback
						</h2>
						{report.perQuestionFeedback.map((pq, i) => (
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

								<div className="mb-3">
									<h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
										Your Answer Summary
									</h4>
									<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
										{pq.answerSummary}
									</p>
								</div>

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
														style={{ width: `${pct}%` }}
													/>
												</div>
												<span className="w-8 text-right text-sm font-medium text-gray-900 dark:text-white">
													{value}
												</span>
											</div>
										)
									})}
								</div>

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

								<div className="mb-3">
									<h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400">
										Ideal Answer Guidance
									</h4>
									<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
										{pq.idealAnswerGuidance}
									</p>
								</div>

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
					<ImprovementPlan plan={report.improvementPlan} />
				</section>

				{/* Navigation */}
				<div className="flex justify-center gap-4">
					<button
						onClick={() => router.push("/history")}
						className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
					>
						Back to History
					</button>
					<button
						onClick={() => router.push("/input")}
						className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
					>
						Start New Interview
					</button>
				</div>
			</div>
		</div>
	)
}
